---
title: How this site uses Fumadocs and Next.js
description: Run the site locally or with Docker and see how Next.js and Fumadocs handle note dates, responsive images and search.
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

Open [the homepage](http://localhost:3000) or [the blog](http://localhost:3000/docs). Edit the original files in `content/docs/` to preview changes.

## Preview a production build

Stop the development server with `Ctrl+C` to free port 3000. `pnpm build` checks the notes before starting Turbopack. A clean build needs access to Google Fonts to download Inter. I use Webpack for the development server.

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

Generate the note dates from a full clone before sending the build context to Docker.

```sh
node scripts/sync-note-history.mjs
docker build --platform linux/arm64 --build-arg BUILD_COMMIT="$(git rev-parse HEAD)" -t greenh47/homepage-fumadocs:local .
docker run --rm --platform linux/arm64 -p 127.0.0.1:8000:3000 greenh47/homepage-fumadocs:local
```

Open [127.0.0.1:8000](http://127.0.0.1:8000). The Dockerfile enables Next.js standalone output and runs `node server.js`. Press `Ctrl+C` to stop the container.

CI sets `HOMEPAGE_IMAGE` to the image it just built and starts the production Compose service with `--pull never`. The smoke test runs after the health check passes, so search and image optimisation run with the same resource limits and cache mount as the deployed site. [GitHub Actions](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/workflows/cicd.yml) scans the tested image and publishes it to Docker Hub on successful pushes to `master`.

Buildx saves reusable layers for the site and browser test runner in separate [GitHub Actions caches](https://docs.docker.com/build/cache/backends/gha/). The Chromium container runs Playwright against the same Compose service at mobile and desktop widths. The published image contains only the site runtime.

The tests use the keyboard to skip navigation and open a skill, then run axe on the expanded homepage and a guide in dark mode. If a browser test fails, the workflow saves its screenshot and trace in the `playwright-results` artifact for seven days.

To run the same browser checks locally, install the browser once with `pnpm exec playwright install --only-shell chromium`. Run `pnpm build` and then `pnpm test:browser`. Playwright starts a temporary server on port 3100.

## How a note becomes a page

To publish a note, add a `.md` or `.mdx` file under `content/docs/` with a title and description in its front matter. Link it from `content/docs/index.mdx` to include it on the blog landing page.

I run `pnpm check:content` to check the notes without building the site. It uses Fumadocs to resolve paths and heading IDs, checks for duplicate URLs and validates the saved screenshot dimensions and history references. The check runs offline, including during Docker builds. A new note can appear before its first commit.

This page starts in `content/docs/about/about_site_building.md`. Its folder and filename give it the URL `/docs/about/about_site_building`.

1. `src/lib/source.ts` defines the collection under `content/docs/` and loads it at `/docs`. The docs layout uses its page tree for the sidebar.
2. `source.config.ts` leaves the top heading for the page title, adjusts the heading levels in the note and selects high-contrast code colours for light and dark mode.
3. `src/app/docs/[[...slug]]/page.tsx` looks up the requested note. It uses the title and description from the front matter for the page heading and metadata.
4. `src/mdx-components.tsx` supplies the components that render the note, including zoomable images.

I can link to [the copyright notes](./about_copyright.md) using a relative Markdown path. Fumadocs resolves that path to the published page.

### Open a note

[`src/app/docs/note-actions.tsx`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/docs/note-actions.tsx) places the **Open** menu beside the dates at the top of each note. **Open in GitHub** links to the source file. **Open in ChatGPT** starts a prompt with the public page URL.

**View as Markdown** opens the [Markdown route](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/markdown/%5B...path%5D/route.ts). At build time, Next.js generates a plain-text copy of each file in the docs collection. You can [read the Markdown for this page](/markdown/about/about_site_building.md) to see how it differs from the rendered page.

### Creation and update dates

Development startup, content checks and builds run `pnpm sync:history`. It reads committed changes under `content/docs/` and writes the first and latest revisions to `src/lib/note-history.generated.json`. Git ignores that file. A new note gets dates after its first commit. To refresh the dates while the development server is running, run the command again.

The [saved history](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/lib/note-history.json) preserves the original creation dates and repositories of notes imported from [FIT_STUDY_NOTE](https://github.com/GreenH47/FIT_STUDY_NOTE) or [mynote](https://github.com/GreenH47/mynote). Git supplies the latest edit and tracks renames.

CI checks out the full history and generates the file before Docker copies the source. A shallow clone or a standalone Docker build without generated dates uses the saved history, which can be older than the latest edit.

The `getNoteDates()` function in [`src/lib/note-dates.ts`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/lib/note-dates.ts) looks up both hashes in `commits`. [`NoteDates`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/docs/note-dates.tsx) shows the dates in Melbourne time. Hover over a date to see the time or select it to view the commit on GitHub. The **Open** menu stays available even if a note has no dates.

### Responsive screenshots

I use standard Markdown image syntax so the notes stay portable. After adding or removing screenshots, I run the following command from the project root.

```sh
pnpm sync:images
```

[`scripts/sync-note-images.mjs`](https://github.com/GreenH47/homepage.fumadocs/blob/master/scripts/sync-note-images.mjs) scans Markdown and MDX files for images under `https://s3.greenhuang.com/docs/`. It fetches dimensions only for URLs missing from `src/lib/note-image-sizes.json` and drops unused entries. If a replacement image has the same URL but different dimensions, remove its entry before running the command. Commit the updated JSON file with the note.

[`NoteImage`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/mdx-components.tsx) uses the saved width and height to reserve space while a screenshot loads. The browser can choose a smaller image on mobile and defer offscreen images. A screenshot without saved dimensions still loads and supports zoom. The build can run without fetching screenshots from S3.

## How the homepage works

`src/app/page.tsx` defines the metadata and section order for `/`. I keep the sections in `src/app/homepage/` so I can change their layout without changing the public URL.

| File under `src/app/homepage/` | What it does |
| --- | --- |
| `hero.tsx` | Displays the introduction, portrait, **Work history** and **Download Resume** links. |
| `work.tsx` | Pairs three lab notes with the problems they cover, followed by my Dell PowerEdge homelab. |
| `data.ts` | Holds navigation and shared links alongside skills, employment history, projects and recommendations. |
| `experiences.tsx` | Shows the three most recent roles after **About me**, links to recommendations and uses HTML `<details>` and `<summary>` to reveal older roles. |
| `skills.tsx` | Shows what each of eight IT support skills is used for and links to the relevant notes. **Show more skills** reveals the remaining skills. |
| `social-icons.tsx` | Renders the same set of links in the introduction and contact section. |
| `contact.tsx` | Displays the email address as a `mailto:` link and includes a copy button. |
| `footer.tsx` | Shows the build time in Melbourne and links the short commit ID to the full revision on GitHub. |

The sections render on the server. Only `components/copy-email-button.tsx` needs client-side JavaScript to write to the clipboard and show feedback. Headings, paragraphs and links use standard HTML.

The footer identifies the build served at `/`. For a local build, `next.config.mjs` reads the current commit from Git and flags changes to tracked files. The Docker build excludes `.git`, so GitHub Actions passes the image’s full commit ID through `BUILD_COMMIT`. Without Git or a supplied revision, the footer shows just the build time.

## Shared links and images

The **Resume** link in the navigation and **Download Resume** in the introduction open [the same PDF](https://s3.greenhuang.com/GreenHuang-IT-Support.pdf). Both read `RESUME_URL` from `src/lib/portfolio.ts`. The search dialog imports its shortcuts from that small file, so the browser can load them without the homepage image definitions. I keep the GitHub, contact and footer links in `src/app/homepage/data.ts`.

The root layout uses `FAVICON_URL` from the same file for the browser tab and Apple touch icon. The docs logo uses [that same image on S3](https://s3.greenhuang.com/favicon.ico).

`src/app/homepage/data.ts` builds URLs under `https://s3.greenhuang.com/public/images/` for the portraits, skill icons, employer logos, recommendation photos, project preview and WeChat icon. Next.js resizes the photos and PNGs using their original dimensions. Browsers load the SVGs directly from S3.

`src/app/layout.config.tsx` pairs the social links with their icons. Selecting the WeChat icon on the homepage or in the docs opens the WeChat contact card.

The LeetCode and SC-300 notes reference images under `https://s3.greenhuang.com/docs/others/`. Keep the filename and capitalisation consistent with the uploaded file. When replacing an image at the same URL, clear the CDN cache or add a version query such as `?v=20261227`. Next.js checks the query string against `images.remotePatterns` in `next.config.mjs` before optimising a remote image.

## Search and sitemap

[`src/app/site-provider.tsx`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/site-provider.tsx) wraps the site in the Fumadocs provider. Its `SiteLink` turns off prefetching by default so opening the blog index doesn’t trigger a request for every visible note.

When you first open search, `DeferredSearch` loads the search dialog. It stays mounted after closing so it can finish its animation and return focus to the page. On the server, [`src/app/api/search/route.ts`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/api/search/route.ts) uses Fumadocs to search the same collection as the sidebar.

Opening the dialog shows shortcuts to employment, my resume, projects, skills, recommendations and contact information. The search route expands abbreviations such as `M365`, `Win11`, `EXO` and `K8s`. A search for `M365 setup` finds the [tenant setup guide](../M365/setup-m365-tenant.md) because the ranking treats “setup” and “set up” alike. Matching titles and section headings take priority over passing mentions. Each result keeps its headings and excerpts together.

Try `no internet`, `email not received` or `computer keeps restarting`. Search translates these phrases into the terms used in the troubleshooting guides. Adding a specific topic still works. For example, `CCNA networking` finds the [certification notes](../certification/cisco/CCNA/CCNA.md).

Fumadocs builds the search index in memory on the first full-text query. The Compose health check requests the homepage headers and one search result, so the index is ready when the container reports healthy.

For a multiword query, the route looks for the words in the title and checks any remaining words against a single heading, description or excerpt. For example, `Bitwarden restore` brings up the guide followed by [Test a restore](../homelab/self-hosted/Bitwarden-Lite.md#test-a-restore). If no note covers all the words, it shows partial matches. The browser can reuse results for five minutes. The [smoke test](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/smoke-test.mjs) checks the first result for common queries, the grouping of section links and the homepage links to featured notes.

At build time, `src/app/sitemap.ts` lists the homepage and every note in the [sitemap](/sitemap.xml). Each note’s `lastModified` value comes from the same saved update time shown at the top of the page.

## Social preview images

The homepage keeps its own image. For the notes index and each published note, `src/app/og/[...slug]/route.tsx` uses [Next.js ImageResponse](https://nextjs.org/docs/app/api-reference/functions/image-response) to render a 1200 × 630 PNG at build time. For example, the [cloud-init guide](../homelab/proxmox/cloud-init.md) has its own [preview image](/og/docs/homelab/proxmox/cloud-init.png). Editing the note title updates the card on the next build.

Open Graph and Twitter cards point to the same image. The page also includes structured data for my homepage profile, the notes collection or an individual article. The article dates come from the revision history shown above the note.
