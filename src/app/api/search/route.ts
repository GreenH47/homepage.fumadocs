import { source } from '@/lib/source';
import { PORTFOLIO_LINKS } from '@/app/homepage/data';
import type { SortedResult } from 'fumadocs-core/search';
import { createFromSource } from 'fumadocs-core/search/server';

const defaultLimit = 60;
const engine = createFromSource(source, {
  search: { groupBy: { properties: ['page_id'], maxResult: 3 } },
});

function expandQuery(query: string) {
  return query
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\bwin(?:dows)?\s*(10|11)\b/gi, 'Windows $1')
    .replace(/\bwi[\s-]?fi\b/gi, 'Wi-Fi')
    .replace(/\b(?:oof|ooo)\b/gi, 'out of office')
    .replace(/\b(?:ms?|microsoft|office|o)\s?365\b/gi, 'Microsoft 365')
    .replace(/^ad(?=\s|$)/i, 'Active Directory')
    .replace(/\bk8s\b/gi, 'Kubernetes')
    .replace(/\bpve\b/gi, 'Proxmox VE')
    .replace(/\bpbs\b/gi, 'Proxmox Backup Server')
    .replace(/\bsc300\b/gi, 'SC-300');
}

function words(text: string): string[] {
  const normalised = text.toLowerCase()
    .replace(/\bset\s+up\b/g, 'setup')
    .replace(/\bwi[\s-]?fi\b/g, 'wifi')
    .replace(/\b(mailbox)es\b/g, '$1')
    .replace(/\breplies\b/g, 'reply')
    .replace(/\b(archive|backup|group|label|printer|restart|rule|upload)s\b/g, '$1');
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
      if (page.url.startsWith('/docs/Uni-course-notes/')) return 2;
      // A folder match should not make every guide in it equally relevant.
      const category = page.breadcrumbs?.some((label) => label.toLowerCase() === phrase);
      // Treat “Set up a Microsoft 365 tenant” as an introduction to Microsoft 365.
      const topic = text.replace(/^setup (?:an? )?/, '');
      const position = ` ${topic} `.startsWith(` ${phrase} `) ? 0 : ` ${text} `.indexOf(` ${phrase} `);
      // A title containing every word beats a section in a less relevant note.
      const titleScore = position < 0 ? 2.5 : 3 + 1 / (position + 2);
      return titleScore + (category ? 1 : 0);
    }
    // Both lists repeat guide titles verbatim. Keep them available for direct searches.
    if (page.url === '/docs' || page.url === '/docs/about/about_changelog') return -1;
    if (terms.length === 1) return 0;
    // Require one coherent match. Unrelated paragraphs can mention Microsoft and 365 days.
    const missing = terms.filter((term) => !title.includes(term));
    let relevance = 0;
    for (const match of matches) {
      const excerpt = new Set(words(match.content));
      if (!missing.every((term) => excerpt.has(term))) continue;
      // A dedicated section is more useful than a mention in a requirements list.
      if (match.type === 'heading') return 2;
      relevance = 1;
    }
    return relevance;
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

  const phrase = query.toLowerCase();
  const shortcut = !params.has('tag') && !params.has('locale') && PORTFOLIO_LINKS.find(
    ({ label, aliases }) => label.toLowerCase() === phrase || aliases.includes(phrase),
  );
  const portfolio: SortedResult[] = [];
  if (shortcut) {
    portfolio.push({
      type: 'page',
      id: 'portfolio-' + shortcut.label.split(' ')[0],
      content: shortcut.label,
      url: shortcut.url,
      breadcrumbs: ['Green Huang'],
    });
    // Preserve the support notes below the employment shortcut.
    if (limit === 1 || phrase !== 'it support') return Response.json(portfolio);
  }

  const results = await engine.search(query, {
    // Consider a wider set of pages even when the caller wants just the top hit.
    limit: Math.max(defaultLimit * 2, limit),
    locale: params.get('locale'),
    tag: params.get('tag')?.split(','),
    mode: params.get('mode') === 'vector' ? 'vector' : 'full',
  });
  return Response.json([...portfolio, ...rankPages(results, query)].slice(0, limit));
}
