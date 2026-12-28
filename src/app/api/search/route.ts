import { source } from '@/lib/source';
import type { SortedResult } from 'fumadocs-core/search';
import { createFromSource } from 'fumadocs-core/search/server';

const defaultLimit = 60;
const engine = createFromSource(source, {
  search: { groupBy: { properties: ['page_id'], maxResult: 3 } },
});

function expandQuery(query: string) {
  return query
    .trim()
    .replace(/\b(?:ms?365|microsoft365)\b/gi, 'Microsoft 365')
    .replace(/^ad(?=\s|$)/i, 'Active Directory')
    .replace(/\bk8s\b/gi, 'Kubernetes')
    .replace(/\bpve\b/gi, 'Proxmox VE')
    .replace(/\bpbs\b/gi, 'Proxmox Backup Server')
    .replace(/\bsc300\b/gi, 'SC-300');
}

function words(text: string): string[] {
  const normalised = text.toLowerCase().replace(/\bset\s+up\b/g, 'setup');
  return normalised.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function rankPages(results: SortedResult[], query: string) {
  const terms = words(query);
  if (!terms.length) return results;
  const phrase = terms.join(' ');

  function score([page, ...matches]: SortedResult[]) {
    const title = words(page.content);
    const text = title.join(' ');
    if (text === phrase) return 5;
    if (terms.every((term) => title.includes(term))) {
      if (page.breadcrumbs?.some((label) => label.toLowerCase() === phrase)) return 4;
      if (page.url.startsWith('/docs/Uni-course-notes/')) return 2;
      return ` ${text} `.includes(` ${phrase} `) ? 3 : 2;
    }
    // Both lists repeat guide titles verbatim. Keep them available for direct searches.
    if (page.url === '/docs' || page.url === '/docs/about/about_changelog') return -1;
    if (terms.length === 1) return 0;
    // Require one coherent match. Unrelated paragraphs can mention Microsoft and 365 days.
    const missing = terms.filter((term) => !title.includes(term));
    const complete = matches.some((match) => {
      const excerpt = new Set(words(match.content));
      return missing.every((term) => excerpt.has(term));
    });
    return complete ? 1 : 0;
  }

  // Fumadocs puts the page first, followed by its matching headings and excerpts.
  // Keep those links together and preserve full-text ranking within each tier.
  const pages = Map.groupBy(results, (result) => result.url.split('#', 1)[0]);
  const ranked = [...pages.values()]
    .map((group) => ({ group, score: score(group) }))
    .sort((a, b) => b.score - a.score);
  // Fall back to partial matches while typing or when no note covers all terms.
  const complete = ranked.filter((entry) => entry.score > 0);
  const selected = terms.length > 1 && complete.length ? complete : ranked;
  return selected.flatMap(({ group }) => group);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = expandQuery(params.get('query') ?? '');
  const requested = Number(params.get('limit') ?? defaultLimit);
  const limit = Number.isInteger(requested) ? requested : defaultLimit;
  if (!query || limit <= 0) return Response.json([]);

  const results = await engine.search(query, {
    // Consider a wider set of pages even when the caller wants just the top hit.
    limit: Math.max(defaultLimit * 2, limit),
    locale: params.get('locale'),
    tag: params.get('tag')?.split(','),
    mode: params.get('mode') === 'vector' ? 'vector' : 'full',
  });
  return Response.json(rankPages(results, query).slice(0, limit));
}
