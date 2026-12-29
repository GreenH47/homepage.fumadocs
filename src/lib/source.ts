import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';

// Local builds include the work notes for review. Git and Docker exclude drafts.
const docs = defineDocs({
  dir: 'content/docs',
  docs: { files: ['**/*.{mdx,md}', '!worknotes/review.draft.md'] },
});

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
});
