import { rehypeCodeDefaultOptions } from 'fumadocs-core/mdx-plugins/rehype-code';
import { defineConfig } from 'fumadocs-mdx/config';

// The page title supplies H1. Keep each note's nesting and anchor IDs even
// when its Markdown starts at H1 or skips a level.
function noteHeadings() {
  return (tree: { children: { type: string; depth?: number }[] }) => {
    const levels: number[] = [];
    for (const node of tree.children) {
      if (node.type !== 'heading' || !node.depth) continue;
      while (levels.length && levels[levels.length - 1] >= node.depth) levels.pop();
      levels.push(node.depth);
      node.depth = Math.min(6, levels.length + 1);
    }
  };
}

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [noteHeadings],
    rehypeCodeOptions: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      transformers: [
        ...(rehypeCodeDefaultOptions.transformers ?? []),
        {
          // Only opt-in fences are collapsible. Plain Markdown drops raw HTML.
          root(root) {
            const label = /\bfold="([^"]+)"/.exec(this.options.meta?.__raw ?? '')?.[1];
            if (!label) return;
            root.children = [{
              type: 'element',
              tagName: 'details',
              properties: {},
              children: [
                {
                  type: 'element',
                  tagName: 'summary',
                  properties: { className: ['cursor-pointer', 'font-medium'] },
                  children: [{ type: 'text', value: label }],
                },
                ...root.children.filter((node) => node.type !== 'doctype'),
              ],
            }];
          },
          // Plain tokens already inherit both colours from the line. Keep
          // spans with syntax colours, highlighting or other attributes.
          line(line) {
            const base = this.pre.properties.style;
            if (typeof base !== 'string') return;
            line.children = line.children.flatMap((token) => {
              if (token.type !== 'element' || token.tagName !== 'span') return [token];
              const { style } = token.properties;
              return typeof style === 'string' &&
                Object.keys(token.properties).length === 1 &&
                base.startsWith(`${style};`)
                ? token.children
                : [token];
            });
          },
        },
      ],
    },
    // Import local screenshots. NoteImage uses saved dimensions for remote ones.
    remarkImageOptions: { external: false },
  },
});
