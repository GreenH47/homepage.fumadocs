import { isWorkNote, source } from '@/lib/source';
import { NoteActions } from '@/app/docs/note-actions';
import { NoteDates } from '@/app/docs/note-dates';
import { NoteTopics } from '@/app/docs/note-topics';
import Footer from '@/app/homepage/footer';
import { getNoteDates } from '@/lib/note-dates';
import { pageMetadata } from '@/app/metadata';
import { NoteSchema } from '@/app/structured-data';
import { DocsPage, DocsBody, DocsDescription, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getMDXComponents } from '@/mdx-components';
import { ArrowUp } from 'lucide-react';

// Every local and published note has a static route. Send unknown slugs to
// the same pre-rendered 404 as other missing URLs, even without JavaScript.
export const dynamicParams = false;

function getDoc(slug?: string[]) {
  const page = source.getPage(slug);
  if (!page) notFound();
  return page;
}

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params;
  const page = getDoc(params.slug);
  const local = isWorkNote(page.path);

  const { body: MDXContent, toc } = await page.data.load();

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      tabIndex={-1}
      className="scroll-mt-28"
      footer={{ children: <Footer /> }}
    >
      {!local && (
        <NoteSchema
          path={page.url}
          title={page.data.title}
          description={page.data.description}
          dates={getNoteDates(page.path)}
        />
      )}
      <header className="border-b pb-5 md:pb-6">
        <DocsTitle className="text-[1.625rem] leading-tight tracking-tight text-balance md:text-3xl">
          {page.data.title}
        </DocsTitle>
        <DocsDescription className="mt-3 mb-0 text-base leading-relaxed text-pretty md:text-lg">
          {page.data.description}
        </DocsDescription>
        {page.url !== '/docs/tags' && (
          <div className="mt-3 flex items-center gap-3">
            <NoteDates path={page.path} />
            <NoteActions path={page.path} url={page.url} />
          </div>
        )}
        {!local && <NoteTopics names={page.data.tags} phrases={page.data.keywords} />}
      </header>
      <DocsBody>
        <MDXContent
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
      <div className="mt-4 flex justify-end border-t pt-2 text-sm font-medium text-fd-muted-foreground">
        <a href="#nd-page" className="inline-flex min-h-11 items-center gap-2 hover:text-fd-foreground">
          Back to top
          <ArrowUp aria-hidden="true" size={16} />
        </a>
      </div>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  // Next.js encodes path segments when generating the static routes.
  return source.generateParams().map(({ slug }) => ({ slug: slug.map(decodeURI) }));
}

export async function generateMetadata(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params;
  const page = getDoc(params.slug);
  if (isWorkNote(page.path)) {
    return { title: page.data.title, robots: { index: false, follow: false } };
  }

  const dates = getNoteDates(page.path);
  return pageMetadata(page.url, page.data.title, page.data.description, dates);
}
