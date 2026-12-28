import type { Metadata } from 'next';
import type { getNoteDates } from '@/lib/note-dates';
import { OPEN_GRAPH_IMAGE_URL } from './homepage/data';

export function pageMetadata(
  path: string,
  title: string,
  description?: string,
  dates?: ReturnType<typeof getNoteDates>,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(path.startsWith('/docs/')
        ? { type: 'article', publishedTime: dates?.created.at, modifiedTime: dates?.updated.at }
        : { type: 'website' }),
      url: path,
      siteName: 'Green Huang',
      title,
      description,
      images: [
        {
          url: OPEN_GRAPH_IMAGE_URL,
          width: 1224,
          height: 595,
          alt: 'Green Huang’s personal website',
        },
      ],
    },
  };
}
