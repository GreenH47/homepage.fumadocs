import { defineConfig } from 'fumadocs-mdx/config';

export default defineConfig({
  mdxOptions: {
    // NoteImage uses the saved dimensions instead of fetching screenshots at build time.
    remarkImageOptions: false,
  },
});
