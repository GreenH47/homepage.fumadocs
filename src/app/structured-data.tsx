import type { getNoteDates } from '@/lib/note-dates';
import { HERO_IMAGE, INTRO, SITE_NAME, SITE_URL, SOCIAL_LINKS } from './homepage/data';
import { isCollection, previewPath } from './metadata';

const author = { '@type': 'Person', name: SITE_NAME, url: SITE_URL };

function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }}
    />
  );
}

export function ProfileSchema() {
  return (
    <JsonLd
      data={{
        '@type': 'ProfilePage',
        url: SITE_URL,
        mainEntity: {
          ...author,
          jobTitle: INTRO.role,
          image: HERO_IMAGE.src,
          sameAs: SOCIAL_LINKS.filter(
            ({ label }) => label === 'LinkedIn' || label === 'GitHub',
          ).map(({ url }) => url),
        },
      }}
    />
  );
}

export function NoteSchema({
  path,
  title,
  description,
  dates,
}: {
  path: string;
  title: string;
  description?: string;
  dates?: ReturnType<typeof getNoteDates>;
}) {
  return (
    <JsonLd
      data={{
        '@type': isCollection(path) ? 'CollectionPage' : 'Article',
        url: new URL(path, SITE_URL).href,
        headline: title,
        description,
        author,
        image: new URL(previewPath(path), SITE_URL).href,
        datePublished: dates?.created.at,
        dateModified: dates?.updated.at,
      }}
    />
  );
}
