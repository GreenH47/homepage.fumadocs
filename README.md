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

The dates on each note link to its first and latest Git commits. The history in
`src/lib/note-history.json` includes notes migrated from [FIT_STUDY_NOTE](https://github.com/GreenH47/FIT_STUDY_NOTE)
and [mynote](https://github.com/GreenH47/mynote). GitHub Actions refreshes it before building
the Docker image. To refresh the local snapshot after committing notes, run
`pnpm sync:history` in a full checkout and restart the dev server. Uncommitted edits
keep the previous timestamp.

- [Setup, production builds and Docker](content/docs/about/about_site_building.md)
- [Homepage changelog](content/docs/about/about_changelog.md)
