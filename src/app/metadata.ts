import type { Metadata } from 'next';
import { OPEN_GRAPH_IMAGE_URL } from './homepage/data';

export function pageMetadata(path: string, title: string, description?: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: path.startsWith('/docs/') ? 'article' : 'website',
      url: path,
      siteName: 'Green Huang',
      title,
      description,
      images: [
        {
          url: OPEN_GRAPH_IMAGE_URL,
          width: 1224,
          height: 595,
          alt: 'Green Huang, IT Support & Network Engineer specialising in Microsoft 365, Azure and networking',
        },
      ],
    },
  };
}
