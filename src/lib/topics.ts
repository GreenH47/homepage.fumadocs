import { getPublishedPages } from './source';
import { tagKey } from './search-terms';

// Derive the dialog options, directory and counts from the same public notes.
const byName = new Map<string, { name: string; count: number }>();
const phrases = new Map<string, string>();

// The search API treats aliases such as M365 and Microsoft 365 as one tag.
function uniqueTags(names: string[] = []) {
  return new Map(names.map((name) => [tagKey(name), name]));
}

for (const { data } of getPublishedPages()) {
  for (const [key, name] of uniqueTags(data.tags)) {
    const tag = byName.get(key);
    if (tag) tag.count++;
    else byName.set(key, { name, count: 1 });
  }
  for (const phrase of data.keywords ?? []) {
    phrases.set(phrase.toLowerCase(), phrase);
  }
}

export const tags = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'));
export const keywords = [...phrases.values()].sort((a, b) => a.localeCompare(b, 'en'));

export function noteTags(names: string[]) {
  return Array.from(uniqueTags(names).keys(), (key) => byName.get(key)!);
}

export function topicSearch(term: string): { tag: string } | { query: string } {
  const tag = byName.get(tagKey(term));
  return tag ? { tag: tag.name } : { query: term };
}
