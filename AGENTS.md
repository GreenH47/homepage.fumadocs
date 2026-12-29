# Homepage maintenance

Prioritise the homepage, shared components and actively maintained notes when reviewing or optimising the site.

Preserve my work. Edit or reorder existing material instead of deleting it. Keep my original examples, scripts, screenshots and lab output. When an example needs a correction, explain it alongside the original. Only remove material if I explicitly ask you to.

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
