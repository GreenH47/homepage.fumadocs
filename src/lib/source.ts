import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';
import { noteSchema } from './note-schema.mjs';

// Local builds include incoming work notes and the separate review copy.
const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    files: ['**/*.{mdx,md}', '!worknotes/review.draft.md', '!test/review.draft.md'],
    schema: noteSchema,
  },
});

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
});

export function isWorkNote(path: string) {
  return path.startsWith('worknotes/') || path.startsWith('test/');
}

// Keep local copies in the sidebar and out of public listings and search results.
export function getPublishedPages(language?: string) {
  return source.getPages(language).filter((page) => !isWorkNote(page.path));
}
