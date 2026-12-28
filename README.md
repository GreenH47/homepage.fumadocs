# Green Huang’s homepage and technical notes

[![ARM64 build and smoke tests](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml/badge.svg?branch=master)](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml)

[My homepage](https://greenhuang.com/) and [lab notes](https://greenhuang.com/docs) run on Next.js, Fumadocs and Tailwind CSS. I write about Windows Server, Microsoft 365, networking and the Proxmox lab I use to test fixes.

[How the site works](content/docs/about/about_site_building.md) · [Changelog](content/docs/about/about_changelog.md) · [Release tags](https://github.com/GreenH47/homepage.fumadocs/tags)

## Run locally

Install Git, [Node.js 24.24.0](.nvmrc) or a later 24.x release, and [pnpm 10.34.10](package.json). If you use Corepack, run `corepack enable pnpm` once.

```sh
git clone --depth 1 https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
pnpm install --frozen-lockfile
pnpm dev
```

Open the [homepage](http://localhost:3000) or [notes](http://localhost:3000/docs). Omit `--depth 1` when cloning if you need the full Git history.

## Edit and check a note

Add a Markdown or MDX file under [content/docs](content/docs/) with a title and description in its YAML front matter. Link it from the [notes index](content/docs/index.mdx). After committing a note, [record its revision](content/docs/about/about_site_building.md#creation-and-update-dates) to display dates and GitHub links.

| Command | Purpose |
| --- | --- |
| `pnpm sync:images` | Refresh saved screenshot dimensions after adding or removing images. Commit the updated manifest with the note. |
| `pnpm check:content` | Check metadata, duplicate routes, note links, headings, screenshot dimensions and saved revision references offline. |
| `pnpm lint` | Run ESLint. |
| `pnpm build` | Check content and generate the production site with Turbopack. A clean build downloads Inter from Google Fonts. |
| `pnpm start` | Serve the production build on port 3000. Stop the development server first. |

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
