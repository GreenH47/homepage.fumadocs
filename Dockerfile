FROM node:24.24.0-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS node-base

FROM node-base AS toolchain
WORKDIR /app
ENV COREPACK_HOME=/opt/corepack \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1

# Corepack verifies the pnpm version and integrity hash in package.json.
COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm --version

FROM toolchain AS dependencies
RUN --mount=type=cache,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir=/pnpm/store

FROM dependencies AS browser-tests
RUN pnpm exec playwright install --with-deps --only-shell chromium
COPY playwright.config.mjs ./
COPY tests/ ./tests/
CMD ["pnpm", "test:browser"]

FROM dependencies AS build
COPY next.config.mjs source.config.ts tsconfig.json postcss.config.mjs ./
COPY scripts/check-content.mjs scripts/notes.mjs scripts/sync-note-history.mjs ./scripts/
COPY src/ ./src/
COPY content/docs/ ./content/docs/
ENV DOCKER_STANDALONE=1
ARG BUILD_COMMIT
ARG BUILD_VERSION
RUN --mount=type=cache,target=/app/.next/cache \
    pnpm run build

FROM node-base AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
# Production runs Node directly and never installs packages.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-v* \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY LICENSE ./
# Keep application code root-owned. Only the Next.js cache needs runtime writes.
RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
