import { source } from '@/lib/source';
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
} from 'fumadocs-ui/page';
import { notFound } from 'next/navigation';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getMDXComponents } from '@/mdx-components';

// Fumadocs 15 stores encoded slugs. Next can pass decoded segments to metadata.
function getDoc(slug?: string[]) {
  const page = source.getPage(slug) ?? source.getPage(slug?.map(encodeURI));
  if (!page) notFound();
  return page;
}

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = getDoc(params.slug);

  const MDXContent = page.data.body;


  return (
    <DocsPage
        toc={page.data.toc}
        full={page.data.full}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <a
            href={`https://github.com/GreenH47/homepage.fumadocs/tree/master/content/docs/${page.path}`}
            rel="noreferrer noopener"
            target="_blank"
            className="w-fit border rounded-xl p-2 font-medium text-sm text-fd-secondary-foreground bg-fd-secondary transition-colors hover:text-fd-accent-foreground hover:bg-fd-accent"
        >
          Edit on GitHub
        </a>
        <MDXContent
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams().map(({ slug }) => ({ slug: slug.map(decodeURI) }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = getDoc(params.slug);

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
