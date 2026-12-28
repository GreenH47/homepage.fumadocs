import { source } from '@/lib/source';
import { notFound } from 'next/navigation';

// Only publish files in the docs collection. Resolve them at build time so
// the standalone server does not need a copy of the source directory.
const pages = new Map(source.getPages().map((page) => [page.path, page]));
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(pages.keys(), (file) => ({ path: file.split('/') }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const page = pages.get(path.join('/'));
  if (!page) notFound();

  return new Response(await page.data.getText('raw'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
