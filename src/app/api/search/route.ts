import { getPublishedPages, source } from '@/lib/source';
import { PORTFOLIO_LINKS } from '@/lib/portfolio';
import type { SortedResult } from 'fumadocs-core/search';
import { createFromSource } from 'fumadocs-core/search/server';

const defaultLimit = 60;
const maxSections = 3;

// Keep author-supplied phrases separate from snippets. They can find a note
// even when none of the reader's words appear in the rendered Markdown.
const notes = getPublishedPages().map(({ url, data }) => {
  const page: SortedResult = { type: 'page', id: url, url, content: data.title };
  const tags = (data.tags ?? []).map(tagKey);
  const topics = tags.map((tag) => words(tag).join(' '));
  const keywords = (data.keywords ?? []).map((text) => words(expandQuery(text)));
  const title = words(expandQuery(data.title)).join(' ');
  const labels = new Set([title, ...topics].join(' ').split(' '));
  const phrases = keywords.map((tokens) => tokens.join(' '));
  return { page, tags, topics, keywords, phrases, title, labels };
});

function tagKey(tag: string) {
  return expandQuery(tag).toLowerCase();
}

// Compare the original query before the support-question rewrites. Exact
// title, keyword and tag matches outrank even the strongest partial title.
function metadataScore(note: (typeof notes)[number], phrase: string, terms: string[]) {
  if (note.title === phrase) return 8;
  if (note.phrases.includes(phrase)) return 7;
  if (note.topics.includes(phrase)) return 6;
  if (!note.topics.length && !note.keywords.length) return 0;

  // A query like "Docker vault rec" can combine a tag with a partial phrase.
  // Keep the remaining terms together in a single keyword.
  if (terms.length === 1 && phrase.length < 4) return 0;
  const missing = terms.filter((term) => !note.labels.has(term));
  if (!missing.length) return 2.25;
  const last = terms.at(-1)!;
  const allowPrefix = terms.length > 1 && last.length >= 3;
  const matches = note.keywords.some((tokens) =>
    missing.every(
      (term) =>
        tokens.includes(term) ||
        (allowPrefix && term === last && tokens.some((token) => token.startsWith(term))),
    ),
  );
  return matches ? 2.25 : 0;
}

// Fumadocs returns only the best few snippets per note. Keep the headings
// and description available even when repeated mentions fill those slots.
const summaries = new Map<
  string,
  {
    title: string[];
    description: string[];
    headings: { id: string; content: string; tokens: string[] }[];
  }
>();

const engine = createFromSource({ ...source, getPages: getPublishedPages }, {
  search: { groupBy: { properties: ['page_id'], maxResult: maxSections } },
  async buildIndex({ url, data }) {
    const structuredData = await data.structuredData();
    summaries.set(url, {
      title: words(data.title),
      description: words(data.description ?? ''),
      headings: structuredData.headings.map((h) => ({ ...h, tokens: words(h.content) })),
    });
    return {
      id: url,
      url,
      title: data.title,
      description: data.description,
      structuredData,
      tag: data.tags?.map(tagKey),
    };
  },
});

// Translate complete support questions into terms from the guides. Keep extra
// qualifiers intact so searches like "CCNA networking" still use the full index.
function supportQuery(query: string) {
  const phrase = query
    .toLowerCase()
    .replace(/\b(?:wi-fi|internet)\b/g, 'network')
    .replace(/\b(?:pc|computer|laptop)\b/g, 'workstation')
    .replace(/\b(?:restart|reboot)(?:s|ing)?\b/g, 'restart')
    .replace(/\be-?mails?\b/g, 'mail')
    .replace(/\b(?:(?:isn|aren|doesn|don|haven|hasn|can)['’]t|cannot)\b/g, 'not')
    .replace(/\b(?:why|is|are|am|does|do|i|my|the|a|an|have|has|but|keeps?)\b/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

  if (phrase === 'networking') return 'network';
  if (
    /^(?:network connected )?no network(?: connection| access)?$/.test(phrase) ||
    /^(?:fix )?network (?:down|offline|not working|outage|troubleshooting|issues?|problems?)$/.test(phrase) ||
    /^(?:fix network|not connect to network|not network working)$/.test(phrase)
  ) {
    return 'network outage';
  }

  if (
    /^(?:workstation repair|repair workstation)$/.test(phrase) ||
    /^workstation restart(?: randomly| by itself)?$/.test(phrase) ||
    /^(?:workstation )?random(?:ly)? restart$/.test(phrase)
  ) {
    return 'workstation restarts';
  }

  const mail = phrase.replace(/^(?:outlook|microsoft 365|exchange online) /, '');
  if (
    /^mail (?:not (?:arriving|received|delivered|coming through)|missing|delivery)$/.test(mail) ||
    /^(?:missing|not receiv(?:e|ed|ing)|not getting) mail$/.test(mail)
  ) {
    return 'missing Outlook mail';
  }

  return query;
}

function expandQuery(query: string) {
  return query
    .trim()
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .replace(/[‐‑‒–—]/g, '-')
    .replace(/^how (?:to|do i|can i) (?=\S)/i, '')
    .replace(/\bcloud[\s-]?init\b/gi, 'cloud-init')
    .replace(/\bbit[\s-]?warden\b/gi, 'Bitwarden')
    .replace(/\bpower[\s-]?shell\b/gi, 'PowerShell')
    .replace(/\bpostgres\b/gi, 'PostgreSQL')
    .replace(/\bexo\b/gi, 'Exchange Online')
    .replace(/\bazure ad\b/gi, 'Entra ID')
    .replace(/\bvirtual machines?\b/gi, 'VM')
    .replace(/\bwin(?:dows)?\s*(10|11)\b/gi, 'Windows $1')
    .replace(/\bWindows (10|11) (?:to (?:a )?)?domain\b/gi, 'Windows $1 Active Directory')
    .replace(/\bwi[\s-]?fi\b/gi, 'Wi-Fi')
    .replace(/\b(?:oof|ooo)\b/gi, 'out of office')
    .replace(/\b(?:ms?|microsoft|office|o)\s?365\b/gi, 'Microsoft 365')
    .replace(/\bad\b/gi, 'Active Directory')
    .replace(/\bk8s\b/gi, 'Kubernetes')
    .replace(/\bpve\b/gi, 'Proxmox VE')
    .replace(/\bpbs\b/gi, 'Proxmox Backup Server')
    .replace(/\bsc\s?300\b/gi, 'SC-300');
}

function words(text: string): string[] {
  const normalised = text
    .toLowerCase()
    .replace(/\bset[\s-]+up\b/g, 'setup')
    .replace(/\bback[\s-]+up\b/g, 'backup')
    .replace(/\bvirtual machines?\b/g, 'vm')
    .replace(/\bautomating\b/g, 'automate')
    .replace(/\bskipping\b/g, 'skip')
    .replace(/\bwi[\s-]?fi\b/g, 'wifi')
    .replace(/\b(mailbox)es\b/g, '$1')
    .replace(/\breplies\b/g, 'reply')
    .replace(
      /\b(archive|backup|group|key|label|printer|restart|rule|skip|template|upload|vm)s\b/g,
      '$1',
    );
  return normalised.match(/[\p{L}\p{N}]+/gu) ?? [];
}

function rankPages(results: SortedResult[], terms: string[], original: string[], tags: string[]) {
  const phrase = terms.join(' ');

  function rank(group: SortedResult[]) {
    const [page, ...matches] = group;
    const summary = summaries.get(page.url);
    const title = summary?.title ?? words(page.content);
    const text = title.join(' ');
    if (text === phrase) return { group, score: 5 };
    const missing = terms.filter((term) => !title.includes(term));
    if (!missing.length) {
      if (page.url.startsWith('/docs/Uni-course-notes/')) return { group, score: 2 };
      const category = page.breadcrumbs?.some((label) => label.toLowerCase() === phrase);
      const topic = text.replace(/^setup (?:an? )?/, '');
      const position = ` ${topic} `.startsWith(` ${phrase} `)
        ? 0
        : ` ${text} `.indexOf(` ${phrase} `);
      const titleScore = position < 0 ? 2.5 : 3 + 1 / (position + 2);
      return { group, score: titleScore + (category ? 1 : 0) };
    }
    // These pages list many guide titles verbatim.
    if (page.url === '/docs' || page.url === '/docs/about/about_changelog')
      return { group, score: -1 };

    const covers = (tokens: string[]) => missing.every((term) => tokens.includes(term));
    const heading =
      summary?.headings.find(({ tokens }) => terms.every((term) => tokens.includes(term))) ??
      summary?.headings.find(({ tokens }) => covers(tokens));
    if (heading) {
      const url = page.url + '#' + heading.id;
      const link: SortedResult = { type: 'heading', id: url, url, content: heading.content };
      return { group: [page, link, ...matches], score: 2 };
    }
    if (summary && covers(summary.description)) return { group, score: 1.5 };
    return { group, score: matches.some((match) => covers(words(match.content))) ? 1 : 0 };
  }

  // Keep page links first and preserve full-text order within each tier.
  const pages = Map.groupBy(results, (result) => result.url.split('#', 1)[0]);
  const exact = original.join(' ');
  const scores = new Map<string, number>();
  for (const note of notes) {
    if (!tags.every((tag) => note.tags.includes(tag))) continue;
    const score = metadataScore(note, exact, original);
    if (!score) continue;
    const { page } = note;
    scores.set(page.url, score);
    if (!pages.has(page.url)) pages.set(page.url, [page]);
  }
  const ranked = [...pages.values()]
    .map(rank)
    .map(({ group, score }) => ({
      group,
      score: Math.max(score, scores.get(group[0].url) ?? score),
      textScore: score,
    }))
    .sort((a, b) => b.score - a.score || b.textScore - a.textScore);
  const complete = ranked.filter((entry) => entry.score > 0);
  const selected = terms.length > 1 && complete.length ? complete : ranked;

  return selected.flatMap(({ group: [page, ...matches] }) => {
    // Avoid sending several excerpts that all jump to the same paragraph
    // or heading. Prefer the section label when it is itself a hit.
    const sections = new Map<string, SortedResult>();
    for (const match of matches) {
      if (!sections.has(match.url) || match.type === 'heading') sections.set(match.url, match);
    }
    return [page, ...Array.from(sections.values()).slice(0, maxSections)];
  });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const input = expandQuery(params.get('query') ?? '');
  const tags = params
    .getAll('tag')
    .flatMap((value) => value.split(','))
    .map(tagKey)
    .filter(Boolean);
  const query = supportQuery(input);
  const requested = Number(params.get('limit') ?? defaultLimit);
  const limit = Number.isInteger(requested) ? requested : defaultLimit;
  const terms = words(query);
  if (limit <= 0) return Response.json([]);
  if (!input && tags.length) {
    const matches = notes
      .filter((note) => tags.every((tag) => note.tags.includes(tag)))
      .map((note) => note.page)
      .sort((a, b) => a.content.localeCompare(b.content, 'en'));
    return Response.json(matches.slice(0, limit));
  }
  if (!terms.length) return Response.json([]);

  const phrase = query.toLowerCase();
  const shortcut =
    !params.has('tag') &&
    !params.has('locale') &&
    PORTFOLIO_LINKS.find(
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
    // Keep relevant notes below the employment and homelab shortcuts.
    if (limit === 1 || (phrase !== 'it support' && phrase !== 'homelab'))
      return Response.json(portfolio);
  }

  const results = await engine.search(query, {
    // Consider a wider set of pages even when the caller wants just the top hit.
    limit: Math.max(defaultLimit * 2, limit),
    locale: params.get('locale'),
    tag: tags,
    mode: params.get('mode') === 'vector' ? 'vector' : 'full',
  });
  return Response.json([...portfolio, ...rankPages(results, terms, words(input), tags)].slice(0, limit), {
    headers: { 'Cache-Control': 'private, max-age=300' },
  });
}
