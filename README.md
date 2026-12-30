# Green Huang’s homepage and technical notes

[![ARM64 build and smoke tests](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml/badge.svg?branch=master)](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml)

[My homepage](https://greenhuang.com/) and [lab notes](https://greenhuang.com/docs) run on Next.js, Fumadocs and Tailwind CSS. I write about Windows Server, Microsoft 365, networking and the Proxmox lab I use to test fixes.

[How the site works](content/docs/about/about_site_building.md) · [Changelog](content/docs/about/about_changelog.md) · [Release tags](https://github.com/GreenH47/homepage.fumadocs/tags)

## Run locally

Install Git, [Node.js 24.24.0](.nvmrc) or a later 24.x release, and [pnpm 10.34.10](package.json). If you use Corepack, run `corepack enable pnpm` once.

```sh
git clone https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
pnpm install --frozen-lockfile
pnpm dev
```

Open the [homepage](http://localhost:3000) or [notes](http://localhost:3000/docs). A full clone lets the site calculate note dates and revision links. Shallow clones use the saved dates.

## Edit and check a note

Add a Markdown or MDX file under [content/docs](content/docs/) with a title and description in its YAML front matter. Link it from the [notes index](content/docs/index.mdx). Development, content checks and builds automatically [read committed revisions](content/docs/about/about_site_building.md#creation-and-update-dates). New notes get dates after their first commit.

### Help readers find a note

Use optional `tags` for topics that readers can browse and `keywords` for phrases they might type. For example, a reader who searches for `employee leaving` can find the [offboarding guide](content/docs/M365/m365-user-handover-and-mailbox-storage.md) without knowing its title.

```yaml
---
title: Manage Microsoft 365 offboarding, group ownership and mailbox archives
description: Check group ownership, mailbox storage and delegated access before handover.
tags: [Microsoft 365, Exchange Online]
keywords: ["employee leaving", "mailbox full", "transfer group ownership"]
---
```

Reuse an existing tag where possible. Each list accepts non-empty strings and rejects duplicates. Keep each tag free of commas. The API uses commas to combine filters, so `/api/search?tag=Docker,Backups` lists notes with both tags.

In the search dialog, choose a tag to browse its notes, then type to narrow the results. **All tags** includes notes without tags. Only published notes contribute tags and results.

### Keep work notes local

Use `content/docs/worknotes/` for new notes and `content/docs/test/` for copies under review. Keep each note’s title and description in its front matter. Run `pnpm dev` to preview the folders at `/docs/worknotes` and `/docs/test` when they contain an `index.md`.

Git and Docker ignore both folders. Local builds render their pages and raw Markdown, so keep the local server and its build output private. The site excludes both folders from search, the tag list, the sitemap and social previews.

### Run checks

| Command | Purpose |
| --- | --- |
| `pnpm sync:images` | Refresh saved screenshot dimensions after adding or removing images. Commit the updated manifest with the note. |
| `pnpm check:content` | Check metadata, duplicate routes, note links, headings, screenshot dimensions and saved revision references offline. |
| `pnpm sync:history` | Refresh ignored revision data after committing while the dev server is open, or before a manual Docker build. |
| `pnpm test:history` | Check creation and update links using a temporary Git repository. |
| `pnpm build` | Check content and generate the production site with Turbopack. A clean build downloads Inter from Google Fonts. |
| `pnpm start` | Serve the production build on port 3000. Stop the development server first. |
| `pnpm test:browser` | Test the built site in Chromium at mobile and desktop widths. |

## Browser checks

Install Chromium once after installing dependencies, or again after updating Playwright.

```sh
pnpm exec playwright install --only-shell chromium
pnpm build
pnpm test:browser
```

The tests start and stop a local server on port 3100. Set `PLAYWRIGHT_BASE_URL` to test an existing server. CI uses a separate Chromium container to check the same image that passed the HTTP checks. Buildx stores the application and browser layers in separate [GitHub Actions caches](https://docs.docker.com/build/cache/backends/gha/).

The browser suite includes keyboard navigation and axe accessibility checks. If a test fails in CI, download the `playwright-results` artifact within seven days. It contains screenshots and traces. Extract the artifact and open a trace locally with `pnpm exec playwright show-trace path/to/trace.zip`.

## Run the published image

With Docker Compose on a Linux ARM64 host, run the following from the repository root.

```sh
docker compose up -d
docker compose ps
```

Open [127.0.0.1:7000](http://127.0.0.1:7000) on the host. Run `docker compose down` to stop the service.

[GitHub Actions](.github/workflows/cicd.yml) builds the image on ARM64, runs the [smoke test](.github/smoke-test.mjs) using the production Compose settings, and scans the image with Trivy. Successful pushes to `master` publish the full commit SHA and `nextjs` tags to [Docker Hub](https://hub.docker.com/r/greenh47/homepage-fumadocs). Git release tags identify source revisions. To run a specific published image, set `HOMEPAGE_IMAGE` to `greenh47/homepage-fumadocs:<full-commit-sha>`.

## Licence

Green Huang’s original work is available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). See the [copyright and reuse notes](content/docs/about/about_copyright.md) for attribution and third-party material.
