import { loader } from 'fumadocs-core/source';
import { noteSchema } from '../src/lib/note-schema.mjs';
import history from '../src/lib/note-history.generated.json' with { type: 'json' };
import dimensions from '../src/lib/note-image-sizes.json' with { type: 'json' };
import { readNotes, validSize } from './notes.mjs';

const notes = await readNotes();
const errors = [];
const paths = new Set(notes.map((note) => note.path));
const screenshots = new Set();

if (!paths.has('index.mdx') && !paths.has('index.md')) errors.push('Missing the docs index');
for (const { path, data, images } of notes) {
  const result = noteSchema.safeParse(data);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push(`${path}: front matter ${issue.path.join('.')}: ${issue.message}`);
    }
  }
  for (const url of images) {
    screenshots.add(url);
    if (!validSize(dimensions[url])) {
      errors.push(`${path}: missing or invalid dimensions for ${url}. Run pnpm sync:images`);
    }
  }
}
for (const url of Object.keys(dimensions)) {
  if (!screenshots.has(url)) errors.push(`Unused screenshot ${url}. Run pnpm sync:images`);
}

// A new note can be previewed before it has a commit. Imported notes may refer
// to another repository, so check the saved revisions without requiring Git.
for (const [path, revisions] of Object.entries(history.notes)) {
  if (!paths.has(path)) errors.push(`note-history.json: unknown note ${path}`);
  for (const field of ['created', 'updated']) {
    const sha = revisions[field];
    const commit = history.commits[sha];
    if (!/^[a-f0-9]{40}$/.test(sha) || !commit?.repository || !Number.isFinite(Date.parse(commit.at))) {
      errors.push(`${path}: invalid ${field} revision ${sha} in note-history.json`);
    }
  }
  const created = history.commits[revisions.created]?.at;
  const updated = history.commits[revisions.updated]?.at;
  if (Date.parse(created) > Date.parse(updated)) {
    errors.push(`${path}: update predates creation`);
  }
}

// Let Fumadocs assign index routes, detect duplicate slugs and resolve file
// links just as it does for the docs pages.
const origin = 'https://greenhuang.com';
function checkLink(source, page, href) {
  const url = new URL(source.resolveHref(href, page), origin + page.url);
  if (url.origin !== origin) return;
  const path = decodeURIComponent(url.pathname);
  if (path === '/' || path === '/sitemap.xml' || path === '/robots.txt') return;
  if (path.startsWith('/og/')) {
    if (!source.getPages().some((note) => path === `/og${decodeURI(note.url)}.png`)) {
      return 'unknown social preview';
    }
    return;
  }
  if (path.startsWith('/markdown/')) {
    if (!paths.has(path.slice('/markdown/'.length))) return 'unknown Markdown file';
    return;
  }
  const target = source.getPageByUrl(path);
  if (!target) return 'unknown page';
  const anchor = decodeURIComponent(url.hash.slice(1));
  if (anchor && anchor !== 'nd-page' && !target.data.headings.has(anchor)) return 'unknown heading';
}

try {
  const files = notes.map((note) => ({ type: 'page', path: note.path, data: note }));
  const source = loader({ baseUrl: '/docs', source: { files } });
  for (const page of source.getPages()) {
    for (const { href, line } of page.data.links) {
      try {
        const problem = checkLink(source, page, href);
        if (problem) errors.push(`${page.path}:${line}: ${problem} in ${href}`);
      } catch (error) {
        errors.push(`${page.path}:${line}: ${error.message} in ${href}`);
      }
    }
  }
} catch (error) {
  errors.push(error.message);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${notes.length} notes and ${screenshots.size} screenshot URLs.`);
}
