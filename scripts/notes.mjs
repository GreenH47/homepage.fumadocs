import { readFile, readdir } from 'node:fs/promises';
import { sep } from 'node:path';
import { frontmatter } from 'fumadocs-core/content/md/frontmatter';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { remarkHeading } from 'fumadocs-core/mdx-plugins/remark-heading';
import { remark } from 'remark';
import remarkMdx from 'remark-mdx';
import { visit } from 'unist-util-visit';

const markdown = remark().use(remarkGfm).use(remarkHeading);
const mdx = markdown().use(remarkMdx);

export function validSize(size) {
  return Array.isArray(size) && size.length === 2 && size.every((n) => Number.isInteger(n) && n > 0);
}

function parseNote(path, text) {
  const { data, content, matter } = frontmatter(text);
  const offset = matter.split('\n').length - 1;
  const processor = path.endsWith('.mdx') ? mdx : markdown;
  const tree = processor.runSync(processor.parse(content));
  const headings = new Set();
  const links = [];
  const images = new Set();
  const definitions = new Map();
  visit(tree, 'definition', (node) => {
    if (!definitions.has(node.identifier)) definitions.set(node.identifier, node.url);
  });
  visit(tree, (node) => {
    if (node.type === 'heading') headings.add(node.data.hProperties.id);
    if (node.type === 'link' || node.type === 'linkReference') {
      links.push({
        href: node.url ?? definitions.get(node.identifier),
        line: node.position.start.line + offset,
      });
    }
    if (node.type === 'image' || node.type === 'imageReference') {
      const url = node.url ?? definitions.get(node.identifier);
      if (url?.startsWith('https://s3.greenhuang.com/docs/')) images.add(url);
    }
  });
  return { path, data, headings, links, images };
}

export async function readNotes() {
  const notes = [];
  for (const file of await readdir('content/docs', { recursive: true })) {
    if (!/\.mdx?$/.test(file) || file.split(sep).some((part) => part.startsWith('.'))) continue;
    const path = file.split(sep).join('/');
    try {
      notes.push(parseNote(path, await readFile(`content/docs/${path}`, 'utf8')));
    } catch (error) {
      throw new Error(`${path}: ${error.message}`, { cause: error });
    }
  }
  return notes;
}
