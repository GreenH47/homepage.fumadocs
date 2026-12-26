import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';

const siteUrl = 'https://greenhuang.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source.getPages().map(({ url }) => new URL(url, siteUrl).href);

  return [siteUrl, ...pages].map((url) => ({
    url,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));
}
