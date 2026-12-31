# Homepage maintenance

Prioritise the homepage, shared components and actively maintained notes when reviewing or optimising the site.

Preserve my work. Edit or reorder existing material instead of deleting it. Keep my original examples, scripts, screenshots and lab output. When an example needs a correction, explain it alongside the original. Only remove material if I explicitly ask you to.

## Documentation and site content

- Record every change, including minor fixes, in `content/docs/about/about_changelog.md` as part of the same update. Keep private details out of the public changelog.
- For significant feature additions or changes, also update `content/docs/about/about_site_building.md`. Explain how the feature works, where to configure it and how to verify it.
- For every page outside the docs, keep all user-facing text and image URLs in `src/app/homepage/data.ts`. This includes headings, labels, tags, accessibility text and image alt text. Read these values from the shared data file in components. Docs pages are exempt.

## New notes

Check the YAML front matter of every new Markdown or MDX note, including notes I add or import. Add or improve `tags` and `keywords` yourself if either list is missing, empty or poorly matched to the content. Keep useful existing entries. Reuse relevant topic tags from other notes and choose keywords that reflect the tasks, symptoms, error messages or abbreviations readers would search for. Avoid duplicates and commas inside a tag.

## New images

Keep new image files in the appropriate local folder until I upload them manually. Create the folder if it is missing. Both folders must stay excluded from Git and Docker to keep the repository and container image small.

| Image use | Local folder | Upload destination |
| --- | --- | --- |
| Docs and screenshots | `content/docs/img/` | `https://s3.greenhuang.com/docs/` |
| All other pages | `content/site/img/` | `https://s3.greenhuang.com/public/images/` |

- Preserve filenames and relative subfolders when mapping files to S3. Avoid overwriting different images with the same name.
- Tell me which files need manual upload. Give each local path and its exact destination URL. Do not upload images on my behalf or commit the image files.
- Reference the hosted URL in the note or use the image helpers in `src/app/homepage/data.ts` for other pages. After upload, verify that each image loads and run `pnpm sync:images` for changed docs screenshots.

## Checks

This is a personal website. Skip ESLint entirely. Do not run it locally, add it to CI or spend time on lint warnings. Use the build, content checks and relevant browser tests to catch problems readers would notice.

## Commits

When I ask you to commit, include all pending changes in this repository, whether I made them or an agent did. Only narrow the scope if I explicitly ask you to.

Run `git status --short`, then `git add -A` from the repository root to include staged and unstaged edits, new files and deletions. Review the staged diff before committing. Leave ignored files alone and check `git status --short` afterwards to confirm nothing was missed.

## Routine maintenance only

- All files under `content/docs/Uni-course-notes/`.
- Other notes under `content/docs/` created more than two years ago that rarely receive substantive updates.

Use the original creation date in `src/lib/note-history.json` when available. Formatting, link fixes and site-wide updates count as routine maintenance. Avoid spending time reconstructing a note’s history.

Keep these notes in site-wide improvements and standard checks. Run `pnpm check:content` for note changes and `pnpm build` for production verification. Run `pnpm sync:images` when screenshot references change.

Fix failed checks and reader-facing regressions with the smallest practical change. Preserve the original content, URLs and section anchors. Skip per-note audits, rewrites, page splitting and bulk screenshot description edits unless the user specifically requests them.
