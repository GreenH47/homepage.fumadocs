import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { SITE_URL } from './homepage/data';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source.getPages().map(({ url }) => new URL(url, SITE_URL).href);

  return [SITE_URL, ...pages].map((url) => ({
    url,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));
}
