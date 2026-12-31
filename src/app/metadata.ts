import type { Metadata } from 'next';
import type { getNoteDates } from '@/lib/note-dates';
import { OPEN_GRAPH_IMAGE_URL, SITE_URL } from './homepage/data';

export const previewSize = { width: 1200, height: 630 };

export function isCollection(path: string) {
  return path === '/docs' || path === '/docs/tags';
}

export function previewPath(path: string) {
  return `/og${path}.png`;
}

export function pageMetadata(
  path: string,
  title: string,
  description?: string,
  dates?: ReturnType<typeof getNoteDates>,
): Metadata {
  const image =
    path === '/'
      ? {
          url: OPEN_GRAPH_IMAGE_URL,
          width: 1224,
          height: 595,
          alt: 'Green Huang’s personal website',
        }
      : { url: new URL(previewPath(path), SITE_URL).href, ...previewSize, alt: title };
  return {
    title,
    description,
    authors: [{ name: 'Green Huang', url: SITE_URL }],
    alternates: { canonical: path },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    openGraph: {
      ...(path.startsWith('/docs/') && !isCollection(path)
        ? {
            type: 'article',
            authors: [SITE_URL],
            publishedTime: dates?.created.at,
            modifiedTime: dates?.updated.at,
          }
        : { type: 'website' }),
      url: path,
      locale: 'en_AU',
      siteName: 'Green Huang',
      title,
      description,
      images: [image],
    },
  };
}
