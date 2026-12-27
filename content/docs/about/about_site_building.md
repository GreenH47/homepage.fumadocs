---
title: How this site uses Fumadocs and Next.js
description: Run the site locally, preview a production build or use Docker. See how Next.js and Fumadocs turn Markdown files into searchable pages.
---

I use Next.js for [my homepage](/) and Fumadocs for [my technical notes](/docs). The two share a layout, a theme and contact links. The [homepage changelog](./about_changelog.md) covers the earlier versions and the AI-assisted refactor in v4.0.

## Run locally

Install Git and Node.js 24.24.0, the version in `.nvmrc`. Clone the repository and enter the project directory.

```sh
git clone https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
```

The project pins pnpm 10.34.10 in `package.json`. If you use Corepack, run `corepack enable pnpm` once. Then install the dependencies and start the development server.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the homepage](http://localhost:3000) or [the blog](http://localhost:3000/docs). The install script generates the Fumadocs collection in `.source/`. Edit the original files in `content/docs/` to preview changes.

## Preview a production build

Stop the development server with `Ctrl+C` to free port 3000. The build needs access to Google Fonts to download Inter.

```sh
pnpm build
pnpm start
```

Visit [localhost:3000](http://localhost:3000) to check the built site. Run `pnpm build` again after changing the source.

## Run with Docker

The published image targets Linux ARM64. Use an ARM64 host or enable ARM64 emulation. Run the commands below from the repository root.

### Start the published image

```sh
docker compose up -d
```

Compose pulls `greenh47/homepage-fumadocs:nextjs` and serves it at [127.0.0.1:7000](http://127.0.0.1:7000). Run `docker compose down` to stop it.

### Build an image with local changes

```sh
docker build --platform linux/arm64 -t greenh47/homepage-fumadocs:local .
docker run --rm --platform linux/arm64 -p 127.0.0.1:8000:3000 greenh47/homepage-fumadocs:local
```

Open [127.0.0.1:8000](http://127.0.0.1:8000). The Dockerfile enables Next.js standalone output and runs `node server.js`. Press `Ctrl+C` to stop the container.

On pushes to `master`, [GitHub Actions](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/workflows/cicd.yml) tests and scans the image before publishing it to Docker Hub.

## How a note becomes a page

To publish a note, add a `.md` or `.mdx` file under `content/docs/` with a title and description in its front matter. Link it from `content/docs/index.mdx` to include it on the blog landing page.

This page starts in `content/docs/about/about_site_building.md`. Its folder and filename give it the URL `/docs/about/about_site_building`.

1. `source.config.ts` defines the document collection. Fumadocs MDX reads the files under `content/docs/` and generates the collection in `.source/`.
2. `src/lib/source.ts` loads the collection under `/docs`. The docs layout uses its page tree for the sidebar.
3. `src/app/docs/[[...slug]]/page.tsx` looks up the requested note. It uses the title and description from the front matter for the page heading and metadata.
4. `src/mdx-components.tsx` supplies the components that render the note, including zoomable images.

I can link to [the copyright notes](./about_copyright.md) using a relative Markdown path. Fumadocs resolves that path to the published page.

## How the homepage works

`src/app/page.tsx` defines the metadata and section order for `/`. I keep the sections in `src/app/homepage/` so I can change their layout without changing the public URL.

| File under `src/app/homepage/` | What it does |
| --- | --- |
| `hero.tsx` | Displays the introduction, portrait and **Download Resume** link. |
| `data.ts` | Holds navigation and shared links alongside skills, employment history, projects and recommendations. |
| `experiences.tsx` | Shows the three most recent roles and uses HTML `<details>` and `<summary>` to reveal older ones. |
| `social-icons.tsx` | Renders the same set of links in the introduction and contact section. |
| `contact.tsx` | Displays the email address as a `mailto:` link and includes a copy button. |

The sections render on the server. Only `components/copy-email-button.tsx` needs client-side JavaScript to write to the clipboard and show feedback. Headings, paragraphs and links use standard HTML.

## Shared links and images

The **Resume** link in the navigation and **Download Resume** in the introduction open [the same PDF](https://s3.greenhuang.com/GreenHuang-IT-Support.pdf). Both read `RESUME_URL` from `src/app/homepage/data.ts`. I keep the GitHub, contact and footer links there too.

The root layout uses `FAVICON_URL` from the same file for the browser tab and Apple touch icon. The docs logo uses [that same image on S3](https://s3.greenhuang.com/favicon.ico).

`src/app/homepage/data.ts` builds URLs under `https://s3.greenhuang.com/public/images/` for the portraits, skill icons, employer logos, recommendation photos, project preview and WeChat icon. Next.js resizes the photos and PNGs using their original dimensions. Browsers load the SVGs directly from S3.

`src/app/layout.config.tsx` pairs the social links with their icons. Selecting the WeChat icon on the homepage or in the docs opens the WeChat contact card.

The LeetCode and SC-300 notes reference images under `https://s3.greenhuang.com/docs/others/`. Keep the filename and capitalisation consistent with the uploaded file. When replacing an image at the same URL, clear the CDN cache or add a version query such as `?v=20261227`. Next.js checks the query string against `images.remotePatterns` in `next.config.mjs` before optimising a remote image.

## Search and sitemap

The search endpoint in `src/app/api/search/route.ts` queries the same collection that powers the sidebar. When I run `pnpm build`, Next.js generates the document pages and uses `src/app/sitemap.ts` to include the homepage and every note in the [sitemap](/sitemap.xml).
