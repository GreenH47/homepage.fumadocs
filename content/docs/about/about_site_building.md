---
title: How this site uses Fumadocs and Next.js
description: Run the site locally or with Docker, write and tag a note, and check links, screenshots and search before publishing.
---

I use Next.js for [my homepage](/) and Fumadocs for [my technical notes](/docs). The two share a layout, a theme and contact links. The [homepage changelog](./about_changelog.md) covers the earlier versions and the AI-assisted refactor in v4.0.

## Run locally

Install Git and Node.js 24.24.0, the version in `.nvmrc`. Later 24.x releases also work. Clone the repository and enter the project directory.

```sh
git clone https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
```

The project pins pnpm 10.34.10 in `package.json`. If you use Corepack, run `corepack enable pnpm` once. Then install the dependencies and start the development server.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the homepage](http://localhost:3000) or [the blog](http://localhost:3000/docs). Edit the original files in `content/docs/` to preview changes. A full clone lets the site calculate note dates and revision links. Shallow clones use the saved dates.

## Preview a production build

Stop the development server with `Ctrl+C` to free port 3000. `pnpm build` checks the notes before starting Turbopack. A clean build needs access to Google Fonts to download Inter. I use Webpack for the development server.

```sh
pnpm build
pnpm start
```

Visit [localhost:3000](http://localhost:3000) to check the built site. Run `pnpm build` again after changing the source.

## Edit and check a note

1. Create a `.md` or `.mdx` file under [`content/docs/`](https://github.com/GreenH47/homepage.fumadocs/tree/master/content/docs). Give it a title and description in the YAML front matter at the top of the file.
2. Add a link in `content/docs/index.mdx` so readers can find it on the [notes index](../index.mdx).
3. Run `pnpm dev` and open the note at [localhost:3000/docs](http://localhost:3000/docs). You can preview a new note before its first commit. Its [creation and update dates](#creation-and-update-dates) appear after you commit it.

### Help readers find a note

Give each new note `tags` for topics that readers can browse and `keywords` for phrases they might type. Check both lists when importing a note. Older notes without either field still build. For example, a reader who searches for `employee leaving` can find the [offboarding guide](../M365/m365-user-handover-and-mailbox-storage.md) without knowing its title.

```yaml
---
title: Manage Microsoft 365 offboarding, group ownership and mailbox archives
description: Check group ownership, mailbox storage and delegated access before handover.
tags: [Microsoft 365, Exchange Online]
keywords: ["employee leaving", "mailbox full", "transfer group ownership"]
---
```

Reuse an existing tag where possible. Each list accepts non-empty strings and rejects duplicates. Keep each tag free of commas. The API uses commas to combine filters, so `/api/search?tag=Docker,Backups` lists notes with both tags.

Tags appear below the note description with a count of matching public notes. Select a tag to open the search dialog. Leave the search box empty to browse the tagged notes or type a phrase to narrow the list. Choose **All tags** in the dialog to include notes without tags.

Expand **Related searches** to try a keyword. Each keyword opens a new search across all public notes. The [tag and keyword directory](../tags.mdx) reads the same front matter, so adding a topic to a published note also adds it to the directory.

On the homepage, skill names and project technologies open search in place. Copy a link to share the same search, such as `/docs/tags?tag=Networking` or `/docs/tags?query=cloud-init`. The skill description or featured project title opens the guide directly, including any section anchor.

### Embed a YouTube video

Put a Markdown link such as `[Video title](https://youtu.be/wMtSGAVxQ9o)` in its own paragraph. Leave a blank line on either side, including between two videos. Use a descriptive title so readers can identify the player. Links inside a sentence stay inline.

`src/mdx-components.tsx` renders the player in both Markdown and MDX notes. It uses YouTube’s [privacy-enhanced player](https://support.google.com/youtube/answer/171780) with lazy loading. The caption links to the original video if playback is blocked. The raw Markdown keeps the same link.

Open the [Windows lab](../homelab/windows-server/windows_lab.md) at phone width to check that the players fit the page. For a link with a start time such as `t=775s`, check that the player URL includes `start=775`.

### Keep work notes local

Use `content/docs/worknotes/` for new notes and `content/docs/test/` for copies under review. Keep each note’s title and description in its front matter. Run `pnpm dev` to preview the folders at `/docs/worknotes` and `/docs/test` when they contain an `index.md`.

Git and Docker ignore both folders. Local builds render the pages and their raw Markdown. Keep the local server and its build output private. The site excludes both folders from search, the tag list, the sitemap and social previews.

### Run checks

I run `pnpm check:content` before committing a note. It works offline and uses Fumadocs to resolve links and heading IDs. The same check runs during local production builds and Docker builds.

| Command | Purpose |
| --- | --- |
| `pnpm sync:images` | Refresh saved screenshot dimensions after adding or removing images. Commit the updated manifest with the note. |
| `pnpm check:content` | Check front matter, duplicate routes, links, headings, screenshot dimensions and saved revisions. |
| `pnpm sync:history` | Refresh local revision data after committing while the dev server is open, or before a manual Docker build. |
| `pnpm test:history` | Check creation and update links using a temporary Git repository. |
| `pnpm build` | Check content and generate the production site with Turbopack. A clean build downloads Inter from Google Fonts. |
| `pnpm start` | Serve the production build on port 3000. Stop the development server first. |
| `pnpm test:browser` | Test the built site in Chromium at mobile and desktop widths. |

## Browser checks

Install Chromium once after installing dependencies, or again after updating Playwright. Then build the site and run the tests.

```sh
pnpm exec playwright install --only-shell chromium
pnpm build
pnpm test:browser
```

Playwright starts a temporary server on port 3100 and stops it when the tests finish. Set `PLAYWRIGHT_BASE_URL` to test an existing server.

The tests use the keyboard to skip navigation and open a skill, then run axe on the expanded homepage and a guide in dark mode. They also check that readers can browse a tag, narrow the results and clear the filter.

If a browser test fails in CI, download the `playwright-results` artifact within seven days. It contains screenshots and traces. Extract the artifact and open a trace locally with `pnpm exec playwright show-trace path/to/trace.zip`.

## Run with Docker

The published image targets Linux ARM64. Use an ARM64 host or enable ARM64 emulation. Run the commands below from the repository root.

### Start the published image

```sh
docker compose up -d
docker compose ps
```

Compose pulls `greenh47/homepage-fumadocs:nextjs` and serves it at [127.0.0.1:7000](http://127.0.0.1:7000). Run `docker compose down` to stop it.

To run a specific published image, set `HOMEPAGE_IMAGE` to `greenh47/homepage-fumadocs:<full-commit-sha>` before starting Compose. [Git release tags](https://github.com/GreenH47/homepage.fumadocs/tags) identify the corresponding source revisions.

### Build an image with local changes

Generate the note dates from a full clone before sending the build context to Docker. Pass the commit and version to the image so the footer matches your checkout.

```sh
node scripts/sync-note-history.mjs
docker build --platform linux/arm64 --build-arg BUILD_COMMIT="$(git rev-parse HEAD)" --build-arg BUILD_VERSION="$(node src/lib/site-version.mjs)" -t greenh47/homepage-fumadocs:local .
docker run --rm --platform linux/arm64 -p 127.0.0.1:8000:3000 greenh47/homepage-fumadocs:local
```

Open [127.0.0.1:8000](http://127.0.0.1:8000). The Dockerfile enables Next.js standalone output and runs `node server.js`. Press `Ctrl+C` to stop the container.

### How the image is tested and published

[GitHub Actions](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/workflows/cicd.yml) builds the image on ARM64, sets `HOMEPAGE_IMAGE` to that image and starts the production Compose service with `--pull never`. The [smoke test](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/smoke-test.mjs) runs after the health check passes, so search and image optimisation run with the same resource limits and cache mount as the deployed site.

Buildx saves reusable layers for the site and browser test runner in separate [GitHub Actions caches](https://docs.docker.com/build/cache/backends/gha/). The Chromium container runs the [browser checks](#browser-checks) against the same Compose service at mobile and desktop widths. The published image contains only the site runtime.

Trivy scans the tested image. On successful pushes to `master`, GitHub Actions publishes the image to [Docker Hub](https://hub.docker.com/r/greenh47/homepage-fumadocs) with two tags, the full commit SHA and `nextjs`.

## How a note becomes a page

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

### Prepare images for manual upload

Keep the original files in the local folder for their page type. Create the folder if it is missing after cloning the repository. Git and Docker ignore both folders, so these files stay on your machine.

| Image use | Local folder | S3 URL prefix |
| --- | --- | --- |
| Docs and screenshots | `content/docs/img/` | `https://s3.greenhuang.com/docs/` |
| Homepage, 404 and other pages | `content/site/img/` | `https://s3.greenhuang.com/public/images/` |

Upload each image manually, keeping the filename and any subfolders below the local folder. For example, `content/site/img/server-cat.svg` maps to `https://s3.greenhuang.com/public/images/server-cat.svg`. Open the final URL to verify the upload. Use that URL in the note or pass the relative path to `sizedImage` or `imageUrl` in `src/app/homepage/data.ts` for other pages.

### Responsive screenshots

I use standard Markdown image syntax so the notes stay portable. After adding or removing screenshots, I run the following command from the project root.

```sh
pnpm sync:images
```

[`scripts/sync-note-images.mjs`](https://github.com/GreenH47/homepage.fumadocs/blob/master/scripts/sync-note-images.mjs) scans Markdown and MDX files for images under `https://s3.greenhuang.com/docs/`. It fetches dimensions only for URLs missing from `src/lib/note-image-sizes.json` and drops unused entries. If a replacement image has the same URL but different dimensions, remove its entry before running the command. Commit the updated JSON file with the note.

[`NoteImage`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/mdx-components.tsx) uses the saved width and height to reserve space while a screenshot loads. The browser can choose a smaller image on mobile and defer offscreen images. A screenshot without saved dimensions still loads and supports zoom. The build can run without fetching screenshots from S3.

In `next.config.mjs`, `images.deviceSizes` caps optimised images at 1920px. The 750px and 1200px widths suit high-density phone screens, and 1280px gives browsers another choice before 1920px. Select a screenshot to zoom in on the original file.

To verify a production build, open a note with a PNG screenshot and inspect its `srcset` in the browser. The largest candidate should be `1920w`. In the Network panel, check that the `/_next/image` response has a `Cache-Control` max-age of at least 604800 seconds. That’s the seven-day minimum set by `images.minimumCacheTTL`. The Compose service stores its cache in a 128 MB temporary filesystem that clears when the container restarts.

## How the homepage works

`src/app/page.tsx` defines the metadata and section order for `/`. I keep the sections in `src/app/homepage/` so I can change their layout without changing the public URL.

| File under `src/app/homepage/` | What it does |
| --- | --- |
| `hero.tsx` | Displays the introduction, portrait, **Work history** and **Download Resume** links. |
| `work.tsx` | Pairs three lab notes with the problems they cover, followed by my Dell PowerEdge homelab. |
| `data.ts` | Holds the profile, homepage metadata, navigation, shared links, skills, employment history, projects and recommendations. |
| `experiences.tsx` | Shows the three most recent roles after **About me**, links to recommendations and uses HTML `<details>` and `<summary>` to reveal older roles. |
| `skills.tsx` | Shows what each of eight IT support skills is used for and links to the relevant notes. **Show more skills** reveals the remaining skills. |
| `social-icons.tsx` | Renders the same set of links in the introduction and contact section. |
| `contact.tsx` | Displays the email address as a `mailto:` link and includes a copy button. |
| `footer.tsx` | Shows the Melbourne build time and version on the homepage and below the previous and next links on docs pages. |

Edit `INTRO` and `ABOUT` in `data.ts` to change the introduction and troubleshooting examples. Keep the work history in `EXPERIENCES` and the page title and description in `HOME_METADATA`.

Put the eight main skills in `SUPPORT_SKILLS` and the rest in `MORE_SKILLS`. Each description should briefly explain what the skill does. For example, **RMM** means remote monitoring and management of IT devices. Add a public guide’s `url` to make the description clickable. Leave it out if there’s no matching public guide.

The skill name opens a matching public tag or a text search. Set `searchTerm` when the guide uses different wording. For example, **RMM** searches for `remote support`. To check both links, expand **Show more skills**, select the name, close search and follow the underlined description.

The sections render on the server. Headings, paragraphs and links use standard HTML. In the browser, `SearchLink` opens related notes in the search dialog, and `components/copy-email-button.tsx` copies the email address to the clipboard and shows feedback.

Select the version in the shared footer to open the commit used for that build. [`src/lib/site-version.mjs`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/lib/site-version.mjs) uses a release tag such as `v5.0` when it points to that commit. For an untagged commit, it reads the first version heading in the [changelog](./about_changelog.md).

For a local build, `next.config.mjs` reads the current commit from Git and flags changes to tracked files. Docker excludes `.git`, so GitHub Actions supplies the full commit ID through `BUILD_COMMIT` and the label through `BUILD_VERSION`. If the commit ID is unavailable, the version appears as plain text.

### Edit the 404 page

Missing pages and unknown docs URLs return HTTP 404. `src/app/not-found.tsx` loads the layout from `src/app/missing-page.tsx` only when needed. The server renders the navigation and troubleshooting links so readers can follow them even with JavaScript disabled.

Edit `NOT_FOUND_PAGE` in `src/app/homepage/data.ts` to change the title, message, search labels and server cat illustration. The `image` entry sets the S3 filename, dimensions and alt text. Reorder `links` to change the navigation and `tags` to change the troubleshooting shortcuts. Each shortcut has a label, destination and icon. The shared footer labels live in `FOOTER_TEXT`.

To check the page locally, open `/404` and `/docs/missing-note`. Confirm that both return status 404 and show the same page. Submit a symptom in the search box to open the usual search dialog, then check that each shortcut opens its intended guide.

## Shared links and images

For pages outside the docs, keep user-facing text and image URLs in `src/app/homepage/data.ts`. Docs authors can continue to write the text and image links in the Markdown or MDX file for each note.

The **Resume** link in the navigation and **Download Resume** in the introduction open [the same PDF](https://s3.greenhuang.com/GreenHuang-IT-Support.pdf). Both read `RESUME_URL` from `src/lib/portfolio.ts`. The search dialog imports its shortcuts from that small file, so the browser can load them without the homepage image definitions. I keep the GitHub, contact and footer links in `src/app/homepage/data.ts`.

The root layout uses `FAVICON_URL` from the same file for the browser tab and Apple touch icon. The docs logo uses [that same image on S3](https://s3.greenhuang.com/favicon.ico).

`src/app/homepage/data.ts` builds URLs under `https://s3.greenhuang.com/public/images/` for the portraits, skill icons, employer logos, recommendation photos, project preview and WeChat icon. Next.js resizes the photos and PNGs using their original dimensions. Browsers load the SVGs directly from S3.

`src/app/layout.config.tsx` pairs the social links with their icons. Selecting the WeChat icon on the homepage or in the docs opens the WeChat contact card.

The LeetCode and SC-300 notes reference images under `https://s3.greenhuang.com/docs/others/`. Keep the filename and capitalisation consistent with the uploaded file. Give replacements a new filename so browsers and Next.js can pick them up immediately. Clearing the CDN cache alone can leave a cached copy in Next.js. For homepage images, a version query such as `?v=20261227` also works when `images.remotePatterns` in `next.config.mjs` allows that exact query.

## Search and sitemap

[`src/app/site-provider.tsx`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/site-provider.tsx) wraps the site in the Fumadocs provider. Its `SiteLink` turns off prefetching by default so opening the blog index doesn’t trigger a request for every visible note.

When you first open search, `DeferredSearch` loads the search dialog. It stays mounted after closing so it can finish its animation and return focus to the page. On the server, [`src/app/api/search/route.ts`](https://github.com/GreenH47/homepage.fumadocs/blob/master/src/app/api/search/route.ts) uses Fumadocs to search published notes. The [tags and keywords](#help-readers-find-a-note) in each note’s front matter let readers browse a topic or find a guide by a symptom.

Opening the dialog shows shortcuts to employment, my resume, projects, skills, recommendations and contact information. The search route expands abbreviations such as `M365`, `Win11`, `EXO` and `K8s`. A search for `M365 setup` finds the [tenant setup guide](../M365/setup-m365-tenant.md) because the ranking treats “setup” and “set up” alike. Matching titles and section headings take priority over passing mentions. Each result keeps its headings and excerpts together.

Try `no internet`, `email not received` or `computer keeps restarting`. Search translates these phrases into the terms used in the troubleshooting guides. Adding a specific topic still works. For example, `CCNA networking` finds the [certification notes](../certification/cisco/CCNA/CCNA.md).

Fumadocs builds the search index in memory on the first full-text query. The Compose health check requests the homepage headers and one search result, so the index is ready when the container reports healthy.

For a multiword query, the route looks for the words in the title and checks any remaining words against a single heading, description or excerpt. For example, `Bitwarden restore` brings up the guide followed by [Test a restore](../homelab/self-hosted/Bitwarden-Lite.md#test-a-restore). If no note covers all the words, it shows partial matches. The browser can reuse results for five minutes. The [smoke test](https://github.com/GreenH47/homepage.fumadocs/blob/master/.github/smoke-test.mjs) checks the first result for common queries, the grouping of section links and the homepage links to featured notes.

At build time, `src/app/sitemap.ts` lists the homepage and every published note in the [sitemap](/sitemap.xml). Each note’s `lastModified` value comes from the same saved update time shown at the top of the page.

## Social preview images

The homepage keeps its own image. For the notes index and each published note, `src/app/og/[...slug]/route.tsx` uses [Next.js ImageResponse](https://nextjs.org/docs/app/api-reference/functions/image-response) to render a 1200 × 630 PNG at build time. For example, the [cloud-init guide](../homelab/proxmox/cloud-init.md) has its own [preview image](/og/docs/homelab/proxmox/cloud-init.png). Editing the note title updates the card on the next build.

Open Graph and Twitter cards point to the same image. The page also includes structured data for my homepage profile, the notes collection or an individual article. The article dates come from the revision history shown above the note.
