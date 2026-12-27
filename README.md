# Green Huang’s homepage and technical notes

[My homepage](https://greenhuang.com/) and [blog](https://greenhuang.com/docs) run on Next.js and Fumadocs.

## Quick start

Use [Node.js 24.24.0](.nvmrc) and [pnpm 10.34.10](package.json). Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000) or [localhost:3000/docs](http://localhost:3000/docs).

After adding screenshots to a note, run `pnpm sync:images` and include the updated
`src/lib/note-image-sizes.json` with the note. Only new image URLs are fetched.
If you replace a screenshot at the same URL, remove its entry before syncing.

- [Setup, production builds and Docker](content/docs/about/about_site_building.md)
- [Homepage changelog](content/docs/about/about_changelog.md)
