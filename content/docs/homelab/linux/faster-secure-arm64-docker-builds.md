---
title: How I cut my ARM64 Docker pipeline from 11m 29s to 1m 42s
description: I moved my Next.js build from QEMU to a native ARM64 GitHub Actions runner, halved the runtime image and added security checks before publishing to Docker Hub.
---

My commit message was `rewrite title and desc`. GitHub Actions spent **11 minutes and 29 seconds** getting those edits into a Docker image.

I’m quite happy to sit through Green Day’s *Jesus of Suburbia*. I’m less enthusiastic about watching `pnpm run build` for that long.

The clue was buried in the Docker log. Installing packages took 50 seconds. **Webpack alone took over five minutes.** I was building a Linux ARM64 image for my homelab on an x64 runner, so QEMU was translating instructions while Next.js compiled the site.

## Where the time went

I compared two successful pushes to `master` on 26 December 2026. Both jobs built this Next.js and Fumadocs site and pushed an ARM64 image to Docker Hub.

| What I measured | [Before · QEMU](https://github.com/GreenH47/homepage.fumadocs/actions/runs/51891943886) | [After · native ARM64](https://github.com/GreenH47/homepage.fumadocs/actions/runs/51905023015) |
| --- | ---: | ---: |
| pnpm install | 50.5 s | 7.5 s |
| Next.js compilation | 5.2 min | 21.9 s |
| TypeScript checks | 36.5 s | 2.5 s |
| Static page generation | 55 s for 102 pages | 3.9 s for 103 pages |
| **Whole job, including the push** | **11m 29s** | **1m 42s** |

I used the first and last timestamps in each job log, excluding time in the queue. The second job finished **9m 47s sooner**, about 85% less time. It also ran a dependency audit, started the container, tested the site and scanned the image.

That’s one run of each version. I changed the runner, dependencies, Dockerfile and sitemap generation together. I can’t put an exact number on the time each change saved, but the compilation time told me where to start.

## Run the build on the CPU I ship to

My [old workflow](https://github.com/GreenH47/homepage.fumadocs/blob/467e8e6b112365c119de9e5044d07712d3c6e68f/.github/workflows/cicd.yml) used `ubuntu-latest`, registered QEMU and set up a separate Buildx builder. The Dockerfile also forced `linux/arm64` in both `FROM` lines.

I only publish one architecture. [GitHub offers native ARM64 runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners), so I switched the job to `ubuntu-24.04-arm` and removed both setup steps. I kept the target platform in the build command so it’s obvious what I’m publishing.

```yaml
jobs:
  build:
    runs-on: ubuntu-24.04-arm
    timeout-minutes: 30
```

```bash
docker buildx build --load --platform linux/arm64 \
  --label "org.opencontainers.image.revision=$GITHUB_SHA" \
  --tag "$IMAGE:$GITHUB_SHA" .
```

`--load` puts the result in the runner’s local Docker image store. That lets me start it and test it before I log in to Docker Hub.

If you’re adapting this for your own lab, run `uname -m` on the server and on the runner. My target is `aarch64`, which Docker calls `linux/arm64`. If the runner says `x86_64`, check how the build is executing. [Docker’s guide to multi-platform builds](https://docs.docker.com/build/building/multi-platform/) explains why compilation can be particularly slow under emulation.

## Keep a Markdown edit out of the dependency layer

The old Dockerfile already copied the lockfile before the articles. It also copied `source.config.ts` and `next.config.mjs` before installing packages, so changing either config could invalidate the entire install layer.

I split out a `toolchain` stage. It starts with Node.js 24.24.0 on Debian Bookworm Slim, pinned by digest in the [Dockerfile](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/Dockerfile). Corepack reads the pnpm version and integrity hash from `package.json`. Both my Windows machine and the container use pnpm 10.34.10.

Here’s the part that determines when Docker has to install packages again.

```dockerfile
FROM node-base AS toolchain
WORKDIR /app
ENV COREPACK_HOME=/opt/corepack \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1

COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm --version

FROM toolchain AS build
RUN --mount=type=cache,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir=/pnpm/store

COPY next.config.mjs source.config.ts tsconfig.json postcss.config.mjs tailwind.config.js ./
COPY src/ ./src/
COPY content/docs/ ./content/docs/
COPY public/ ./public/
ENV DOCKER_STANDALONE=1
RUN --mount=type=cache,target=/app/.next/cache \
    pnpm run postinstall && pnpm run build
```

I disabled install scripts during dependency installation. This site still needs its own `postinstall` script, `fumadocs-mdx`, to generate the content map. I run it explicitly once the config and articles are available.

There are three different kinds of reuse here.

- **Docker layers.** On a warm builder, editing this article leaves the dependency install layer intact.
- **The pnpm store.** If the lockfile changes, pnpm can reuse downloaded packages. I set `--store-dir` to the exact directory BuildKit mounts.
- **The Next.js cache.** Webpack can reuse work from earlier builds on the same builder. The cache stays out of the production image.

A fresh GitHub-hosted runner starts with a fresh builder. I saw `CACHED` on the toolchain steps because the audit had already built them **in the same job**. This workflow doesn’t export a cache between pushes. If I want to measure that next, I’ll compare two Markdown-only changes using [Docker’s external cache options](https://docs.docker.com/build/cache/optimize/).

I also switched [`.dockerignore`](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/.dockerignore) to an allowlist. Only the manifests, config files, source, docs and public assets go to the builder. I exclude environment files, keys and Obsidian settings inside those directories too. The build context went from 16.70 MB to 16.41 MB. I’d keep the allowlist for the files it keeps out. Saving 0.29 MB hardly explains a ten-minute difference.

## Why I stopped shipping the compiler

After I updated the dependencies, `pnpm audit` came back clean. Then Trivy scanned the container and found high-severity issues in copies of `tar` bundled with npm and pnpm. After I took the package managers out of the runtime, the next scan picked up the Go standard library inside `esbuild`.

I checked why a Markdown site needed a Go binary in production.

```bash
pnpm why --prod esbuild
```

```text
esbuild@0.25.12
└─┬ fumadocs-mdx@11.7.0
  └── greenhuang-homepage-fumadocs@1.0.0 (dependencies)
```

That last word explained why `pnpm prune --prod` had kept it. Fumadocs uses the compiler while building the site. A reader opening my Exchange notes doesn’t need it.

I enabled [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output) inside the existing config in `next.config.mjs`. The Docker build sets the flag. Locally I can still run `pnpm build` followed by `pnpm start`.

```js
output: process.env.DOCKER_STANDALONE === '1' ? 'standalone' : undefined,
```

The runtime stage starts again from the pinned Node base. I remove the bundled package managers there and copy the files Next.js traced for its server. These are the last lines of the stage.

```dockerfile
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Two details are easy to miss.

1. Standalone output leaves `public` and `.next/static` for you to copy. A working homepage with missing CSS or broken images is still a broken site.
2. My [Compose file](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/docker-compose.yml) used to override the image command with `pnpm start`. I removed that line. Otherwise Compose would ask a package manager I’d just deleted to start the server.

The old runtime copied the application with `--chown=node:node`. Now root owns the code and the server runs as `node`. I give it write access to `.next/cache` so the image optimiser can do its job.

On my local ARM64 image builds, the intermediate image with production dependencies weighed **869 MB**. The standalone image came in at **417 MB**, about 52% smaller. Those are local Docker image sizes, not compressed download sizes. The final scan reported zero high or critical findings with an available fix. The build tools still need patching even when they stay out of production.

## Test the image before giving it a public tag

The [workflow](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/.github/workflows/cicd.yml) runs for pull requests targeting `master` and pushes to `master`. It gives the GitHub token `contents: read`, disables persisted checkout credentials and pins the actions to full commit SHAs. A newer push cancels an older run for the same ref.

Here’s the order that matters to me.

1. **Audit the lockfile.** Build just the `toolchain` stage and run `pnpm audit --audit-level high` in a fresh container. I keep the audit outside Docker’s cached layers because a new advisory can appear without a single change to my lockfile.
2. **Build once.** Give the image the full Git commit SHA as its tag and load it into the runner’s Docker daemon.
3. **Start it with restricted privileges.** Drop all Linux capabilities and set `no-new-privileges`. The [smoke test](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/.github/smoke-test.mjs) checks the user ID, homepage, docs, search, sitemap and image optimisation.
4. **Scan the same image.** Save it to a tar file and mount that file read-only in the digest-pinned Trivy container. The scanner gets the image without access to the Docker socket. The job fails on high or critical vulnerabilities with a fix available.
5. **Publish only on a push to `master`.** After the checks pass, log in to Docker Hub, push the commit tag and point `nextjs` at the same image. Pull requests stop before login.

One test earned its place when I moved to [Next.js’s native sitemap](https://github.com/GreenH47/homepage.fumadocs/blob/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf/src/app/sitemap.ts). The XML was valid and contained all 99 URLs. I requested every page and got **98 successes and one 404**. The filename for my SC-300 notes contains spaces. The route had encoded them twice.

I fixed the route to pass decoded slugs to Next.js when generating static paths and look up the encoded slugs in Fumadocs. The smoke test now follows the encoded paths in the sitemap. Checking that `/sitemap.xml` returns 200 would have let that one straight through.

## Reproduce the checks on a Linux ARM64 host

From the root of the repository, with Docker and Buildx installed, I use this to test a local image. It doesn’t publish a port or push anything to Docker Hub.

```bash
(
  set -eu
  image="homepage-fumadocs:local"

  docker buildx build --target toolchain --load -t homepage-toolchain .
  docker run --rm homepage-toolchain pnpm audit --audit-level high

  time docker buildx build --platform linux/arm64 --load --progress=plain -t "$image" .
  docker image inspect --format '{{.Architecture}} {{.Size}} bytes' "$image"

  id=$(docker run -d --cap-drop ALL --security-opt no-new-privileges "$image")
  trap 'docker logs "$id"; docker rm -f "$id" >/dev/null' EXIT
  docker exec -i "$id" node --input-type=module < .github/smoke-test.mjs
)
```

Run it again on the same builder after editing a Markdown file. Look for `CACHED` beside the install step, then compare the time spent in `next build`. If you change the lockfile as well, you’re measuring a different job.

For the final check, I open the two push results in the [successful job log](https://github.com/GreenH47/homepage.fumadocs/actions/runs/51905023015/job/160477026412). The commit tag and `nextjs` both reported the same digest.

If a later release breaks the site, I can pin that tested digest in my existing Compose file.

```yaml
services:
  home_page:
    image: greenh47/homepage-fumadocs@sha256:89c293caf97b097d9dd875d91c70c3a0fb3ad29ea25838b5f983a036dce8e2fb
```

Then I run `docker compose up -d home_page` on the host. That gets the previous image running while I work out what I broke.
