# Green Huang’s homepage and technical notes

[![ARM64 build and smoke tests](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml/badge.svg?branch=master)](https://github.com/GreenH47/homepage.fumadocs/actions/workflows/cicd.yml)

This repository contains [my homepage](https://greenhuang.com/) and [lab notes](https://greenhuang.com/docs) on Windows Server, Microsoft 365, networking and Proxmox.

I use **Next.js** (App Router), **React** and **TypeScript** for the site. **Fumadocs** turns Markdown and MDX files into searchable notes. **Tailwind CSS** handles styling.

## Run locally

Install Git, [Node.js 24.24.0](.nvmrc) or a later 24.x release, and [pnpm 10.34.10](package.json). If you use Corepack, run `corepack enable pnpm` once.

```sh
git clone https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
pnpm install --frozen-lockfile
pnpm dev
```

Open the [homepage](http://localhost:3000) or [notes](http://localhost:3000/docs). Press `Ctrl+C` to stop the server.

## Preview a production build

Stop the development server first. A clean build needs internet access to download Inter from Google Fonts.

```sh
pnpm build
pnpm start
```

Open [localhost:3000](http://localhost:3000). Rebuild after changing the source.

## Project structure

| Path | Contents |
| --- | --- |
| [`content/docs/`](content/docs/) | Markdown and MDX notes |
| [`src/app/page.tsx`](src/app/page.tsx) | Homepage layout and section order |
| [`src/app/homepage/`](src/app/homepage/) | Homepage components and data |
| [`src/app/docs/`](src/app/docs/) | Note pages and shared docs layout |
| [`src/app/api/search/`](src/app/api/search/) | Search and ranking |
| [`src/lib/`](src/lib/) | Fumadocs collection, note metadata and history |
| [`scripts/`](scripts/) and [`tests/`](tests/) | Maintenance scripts and browser tests |

[Build and maintenance guide](content/docs/about/about_site_building.md) · [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) · [Copyright and reuse](content/docs/about/about_copyright.md)
