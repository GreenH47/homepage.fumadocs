# Green Huang’s homepage and technical notes

[The homepage](https://greenhuang.com/) and [technical notes](https://greenhuang.com/docs) share a Next.js App Router project. Fumadocs handles the Markdown and MDX pages, navigation and search.

## Run locally

Use the Node.js version in [`.nvmrc`](.nvmrc) and the pnpm version pinned in [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The install script generates the Fumadocs collection in `.source/`. Edit the files in `content/docs/` to change the notes.

To test the production build, stop the development server and run the following commands. The build needs access to Google Fonts for Inter.

```sh
pnpm build
pnpm start
```

## Update the homepage

Edit the shared URLs in [`src/app/homepage/data.ts`](src/app/homepage/data.ts). The **Resume** navigation link and **Download Resume** button both use `RESUME_URL` for [Green Huang’s resume (PDF)](https://s3.greenhuang.com/GreenHuang-IT-Support.pdf). If the PDF moves, also update the direct links in this README and the [site-building notes](content/docs/about/about_site_building.md).

`FAVICON_URL` points to the [S3 favicon](https://s3.greenhuang.com/favicon.ico). The browser tab, Apple touch icon and docs logo all use this image. For previews on `localhost` and `127.0.0.1`, [`next.config.mjs`](next.config.mjs) sets `Referrer-Policy: same-origin` because the image host rejects local referrers.

| To change | Edit |
| --- | --- |
| Homepage metadata and section order | [`src/app/page.tsx`](src/app/page.tsx) |
| Navigation, contact details, social links, resume and favicon URLs | [`src/app/homepage/data.ts`](src/app/homepage/data.ts) |
| Social icons and docs navigation layout | [`src/app/layout.config.tsx`](src/app/layout.config.tsx) |
| Introduction, employment display or contact section | [`src/app/homepage/`](src/app/homepage/) |
| Skills, jobs, projects or recommendations | [`src/app/homepage/data.ts`](src/app/homepage/data.ts) |
| Cards, section containers or the email copy button | [`src/app/homepage/components/`](src/app/homepage/components/) |
| Shared fonts, theme and icon metadata | [`src/app/layout.tsx`](src/app/layout.tsx) |

The route entry stays in `src/app/page.tsx` so the homepage is served at `/`. Its sections render on the server. Employment uses HTML `<details>` and `<summary>` to reveal older roles. The email copy button is the only homepage component marked `'use client'`. Both the homepage and docs use `next/image` for the [local WeChat SVG](public/images/logos/wechat.svg).

## Publish technical notes

Add a `.md` or `.mdx` file under [`content/docs/`](content/docs/) with a title and description in its front matter. The [docs index](content/docs/index.mdx) provides the landing page at `/docs`.

| Route | Implementation |
| --- | --- |
| `/docs` and `/docs/…` | [`src/app/docs/`](src/app/docs/) renders the pages loaded by [`src/lib/source.ts`](src/lib/source.ts). |
| `/api/search` | [`src/app/api/search/route.ts`](src/app/api/search/route.ts) searches the same collection. |
| `/sitemap.xml` | [`src/app/sitemap.ts`](src/app/sitemap.ts) includes the homepage and every document at build time. |

[`source.config.ts`](source.config.ts) defines the collection. [`src/mdx-components.tsx`](src/mdx-components.tsx) configures MDX rendering and image zoom.

## Docker

Build and run the ARM64 production image locally on an ARM64 host or with emulation enabled.

```sh
docker build --platform linux/arm64 -t greenh47/homepage-fumadocs:local .
docker run --rm -p 127.0.0.1:8000:3000 greenh47/homepage-fumadocs:local
```

The [Dockerfile](Dockerfile) enables Next.js standalone output and runs `node server.js`. The [CI workflow](.github/workflows/cicd.yml) runs [smoke tests](.github/smoke-test.mjs) and scans the image before publishing it on pushes to `master`.

To run the published `:nextjs` image with [Docker Compose](docker-compose.yml), use `docker compose up -d`. Compose binds the site to [127.0.0.1:7000](http://127.0.0.1:7000).
