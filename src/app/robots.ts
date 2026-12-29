import type { MetadataRoute } from 'next';
import { SITE_URL } from './homepage/data';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/search' },
    sitemap: new URL('/sitemap.xml', SITE_URL).href,
  };
}
