import type { MetadataRoute } from 'next';
import { getPublishedPages } from '@/lib/source';
import { getNoteDates } from '@/lib/note-dates';
import { SITE_URL } from './homepage/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const defaults = { changeFrequency: 'monthly', priority: 0.7 } as const;
  return [
    { url: SITE_URL, ...defaults },
    ...getPublishedPages().map(({ url, path }) => ({
      url: new URL(url, SITE_URL).href,
      lastModified: getNoteDates(path)?.updated.at,
      ...defaults,
    })),
  ];
}
