---
title: Homepage changelog
description: Dated changes to Green Huang’s homepage and blog, from MkDocs on GitHub Pages to Next.js and Fumadocs.
---

## v4.5 · 2026-12-28 · Fumadocs 17

- Upgraded Fumadocs Core and UI to 17.0.7, Fumadocs MDX to 16.1.7 and Tailwind CSS to 4.3.5.
- Moved the notes collection to `src/lib/source.ts`. Each page now loads its content and table of contents on demand. Removed the separate collection generation step from local installs and Docker builds.
- Updated the mobile navigation and image viewer for the new layout. Screenshots still load at a size suited to the screen, with the full original fetched when you zoom in.
- Verified that all 100 pages kept their URLs and existing section links. Checked search, dark mode and mobile layouts in Chrome.

## v4.4 · 2026-12-28 · Mobile blog and faster notes

- Added a Blog link beside my name in the mobile header. Tap my name to return to the homepage from any note.
- Made long links and inline code wrap on narrow screens. Wide tables and code blocks scroll within the article.
- Added image dimensions so the browser can reserve space for screenshots as the page loads. Screenshots load at a size suited to the screen and open at full resolution when tapped.
- Deferred rendering of offscreen code blocks and tables. The sidebar now waits until you select a note before loading it.
- Checked all 100 pages at four screen widths. At 320px, the number of pages that scrolled sideways fell from 19 to zero.
- In a local mobile Lighthouse test, the [FIT5046 notes](../Uni-course-notes/fit5046.md) transferred 638 KiB on first load, down from 1,094 KiB.

## v4.3 · 2026-12-27 · Dark mode and mobile optimisation

- Set the site to follow the device theme by default. The homepage now lets visitors choose Light, Dark or System and remembers their choice.
- Improved text contrast and added borders between sections and around cards in both themes. Kept the skills icons transparent and brightened the dark parts of the AWS and Proxmox logos in dark mode.
- Moved the portrait beside the introduction on phones to bring the résumé button higher up the page. Adjusted the skills grid, cards and contact details to fit narrow screens.
- Added smaller image sizes for portraits, logos and avatars. In a local test at 390px wide with a 2× display, the homepage hero image dropped from 108 KB to 17 KB.
- Updated the introduction and About me section to reflect my Level 1 and 2 IT support work in Melbourne. Added my Monash degree, AWS and Kubernetes certifications, and a link to my Proxmox lab.
- Grouped the skills by where I use them, from client support and networking to homelab projects, automation and web development.
- Added VoIP and a short explanation for each of the 24 skills. Select an icon, name or description to open a guide to that technology.

## v4.2 · 2026-12-27 · S3 images

- Moved 34 homepage images to S3 and centralised their URLs in `src/app/homepage/data.ts`. Added versioned URLs for both portraits and the WeChat and Proxmox icons to bypass older cached copies.
- Updated 12 image links across the LeetCode and SC-300 notes to use 11 files under `s3.greenhuang.com/docs/others/`. Removed the three previous image sources from the Next.js configuration.
- Removed the last local logo and the Docker steps that copied `public/`. The smoke test now checks image optimisation using an image from the homepage.

## v4.1 · 2026-12-27 · Link fixes, cleanup and SEO

- Fixed 79 broken section links and three broken page links in the Markdown notes.
- Removed the duplicate [Git guide](../computer-science-note/Git.md) and updated links to the [SC-300 notes](../certification/Microsoft/sc-300/sc-300.md). Both retired URLs now return 404.
- Sorted jobs by most recent role, shortened the descriptions and corrected the names shown on recommendations.
- Removed 34 unused images and moved 33 imported images to `src/assets/` to avoid packaging them twice in Docker.
- Retired the legacy Tailwind configuration and example Dockerfile. Migrated ESLint to flat config and added `pnpm lint`.
- Updated the homepage title and description, added image alt text and enabled canonical URLs and social previews across the site.
- Expanded the Docker smoke test to check every sitemap URL, its canonical link and its Open Graph image.

## v4.0 · 2026-12-26 · AI-assisted refactor

- [Refactored the homepage](https://github.com/GreenH47/homepage.fumadocs/commit/5c6775e67b1f5b8da76258efbd2034d0ae871145) to render sections on the server. Only the email copy button in those sections needs client-side JavaScript.
- Replaced the employment toggle with native HTML `<details>` and `<summary>` elements.
- Grouped homepage components under `src/app/homepage/` and centralised the resume, favicon and social links in `data.ts`. Both resume links now open the same PDF.
- Switched the WeChat SVG to `next/image` and removed six direct dependencies, including `react-inlinesvg`, Radix Dialog and the Tailwind CLI.
- Replaced static sitemap files with a [Next.js sitemap generated from the homepage and blog pages](https://github.com/GreenH47/homepage.fumadocs/commit/120d68e97e80d5b9d52eb3c6cd9b1fd2bed013cf).
- Moved Docker builds to a native ARM64 runner, [cutting the GitHub Actions job from 11m 29s to 1m 42s](../homelab/linux/faster-secure-arm64-docker-builds.md).

## v3.4 · 2026-12-26 · Blog navigation

- [Reorganised the blog index](https://github.com/GreenH47/homepage.fumadocs/commit/f0082fd9c690cadc2de41113cbe977968254d23a) by topic.
- [Rewrote page titles and descriptions](https://github.com/GreenH47/homepage.fumadocs/commit/467e8e6b112365c119de9e5044d07712d3c6e68f) to make search results easier to scan.

## v3.3 · 2026-11-30 · Homelab guides

- Added guides for [backing up Proxmox VMs](../homelab/proxmox/proxmox-backup-server-setup.md), [deploying PostgreSQL](../homelab/postgresql/pigsty-dbaas.md) and [joining a Linux VM to Active Directory](../homelab/linux/linux-join-domain.md).

## v3.2 · 2025-08-05 · S3 and pnpm

- [Moved blog images to S3](https://github.com/GreenH47/homepage.fumadocs/commit/6941ae64f5b534d8e63088a30e020919ad748b18).
- [Switched the Docker build to pnpm](https://github.com/GreenH47/homepage.fumadocs/commit/ecef092e9c4c2586a72eaf5d4ada767f50b3378f).

## v3.1 · 2025-07-01 · Markdown migration

- [Migrated university and homelab notes](https://github.com/GreenH47/homepage.fumadocs/commit/f278e4406698301b75ac55f57dc99d80a1d567f3) from [the original MkDocs site](https://github.com/GreenH47/mynote/commit/4d14d9307f9ef9141bd2082ae73a84d4d20106b1) to `content/docs/`, including the [GLPI setup guide](../homelab/linux/install-and-setup-GLPI.md).

## v3.0 · 2025-06-18 · Homepage and blog

- [Combined the Next.js portfolio and Fumadocs blog](https://github.com/GreenH47/homepage.fumadocs/commit/777ba1b4b316a6380e9f217fe4794a07058bff0d) in [GreenH47/homepage.fumadocs](https://github.com/GreenH47/homepage.fumadocs).
- Kept the [homepage](/) at `/` and added a [searchable blog](/docs) at `/docs` for Markdown and MDX files.
- [Fixed dark mode](https://github.com/GreenH47/homepage.fumadocs/commit/0ad7c8abfd01ed9e6d3b60e05aa3c8911196c6a8) across the homepage sections.

## v2.2 · 2025-05-01 · CV and projects

- [Updated the CV and recommendations](https://github.com/GreenH47/Green.homepage/commit/11011b05e809a0246348c0cae42beaca52a7b65e) and [added the Dell PowerEdge homelab project](https://github.com/GreenH47/Green.homepage/commit/ca6e0a89455ca20e9db49b0903ac5166c365882e) to the portfolio.
- Published the [Exchange Server setup guide](https://github.com/GreenH47/mynote/commit/624a28d02061e43ed63d1b717f07026ae4fe14b4) on the separate MkDocs site.

## v2.1 · 2024-05-29 · Automated deployment

- [Configured GitHub Actions](https://github.com/GreenH47/Green.homepage/commit/f4e1d6d7815ef73d2abf3ae28095bf1c6fec39aa) to build an ARM64 Docker image, push it to Docker Hub and deploy the portfolio with Docker Compose.

## v2.0 · 2024-03-05 · Next.js portfolio

- Forked [Sagar Shah’s portfolio at commit `b3187a2`](https://github.com/shahsagarm/sagarshah.dev/commit/b3187a2b1fcf09b4a56b952e02e9e2bdfddc2df0) to create [GreenH47/Green.homepage](https://github.com/GreenH47/Green.homepage) as a standalone Next.js and Tailwind CSS homepage. Technical notes stayed in `mynote`.
- [Replaced the original portfolio content with Green Huang’s photos, CV and contact details](https://github.com/GreenH47/Green.homepage/commit/5d5b57ae1e082ec0e2a46e51ff2dbac876e2963f) and packaged the homepage with Docker.

## v1.2 · 2023-06-15 · Exam revision

- [Added diagrams and practice material](https://github.com/GreenH47/mynote/commit/6b3e18613e92dc17a7661853b3e6a285e3526bb1) to the [FIT5171 software testing notes](../Uni-course-notes/fit5171.md).

## v1.1 · 2022-11-30 · Custom landing page

- [Published the FIT5032 notes](https://github.com/GreenH47/mynote/commit/227d54d8a0b0ff67ac8dcd595dfeb1a4e3b0e45c).
- [Built a landing page](https://github.com/GreenH47/mynote/commit/46870c6dce8776e61af5d65e841484e537490521) with separate sections for university, programming and career notes.

## v1.0 · 2022-10-31 · MkDocs on GitHub Pages

- Added [university notes](../Uni-course-notes/fit5032.md) written in Obsidian to [GreenH47/mynote](https://github.com/GreenH47/mynote) as Markdown files.
- Configured MkDocs with the Material theme to generate static HTML.
- [Automated GitHub Pages publishing](https://github.com/GreenH47/mynote/commit/20e30513b1bf620438c8162a9409dd4fa2679103) with GitHub Actions and `mkdocs gh-deploy` on each push.
