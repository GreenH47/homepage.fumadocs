---
title: How this site uses Fumadocs and Next.js
description: Follow a page from its Markdown source to the Next.js app and see where the site keeps components, routes and static assets.
---

I use Next.js for [my homepage](/) and Fumadocs for [my technical notes](/docs). The two share a layout, a theme and contact links. The homepage is a collection of React components, while each note starts as a Markdown or MDX file.

## How a note becomes a page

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

`src/app/layout.config.tsx` pairs the social links with their icons. The homepage and docs display the WeChat icon with `next/image` using `public/images/logos/wechat.svg`. Selecting the icon opens my WeChat contact card.

## Search and sitemap

The search endpoint in `src/app/api/search/route.ts` queries the same collection that powers the sidebar. When I run `pnpm build`, Next.js generates the document pages and uses `src/app/sitemap.ts` to include the homepage and every note in the [sitemap](/sitemap.xml).
