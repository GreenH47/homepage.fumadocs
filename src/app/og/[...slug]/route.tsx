import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';
import { getPublishedPages } from '@/lib/source';
import { previewPath, previewSize } from '@/app/metadata';

// Mirror the published routes, including /docs itself. There is no public
// text parameter, and the standalone server only needs the rendered PNGs.
const cards = new Map(
  getPublishedPages().map((page) => [decodeURI(previewPath(page.url).slice('/og/'.length)), page]),
);

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(cards.keys(), (file) => ({ slug: file.split('/') }));
}

const topics: Record<string, string> = {
  M365: 'Microsoft 365',
  homelab: 'Homelab',
  'Uni-course-notes': 'University',
  'computer-science-note': 'Computer science',
  certification: 'Certifications',
  about: 'About this site',
  interview: 'Interviews',
  opinions: 'Opinions',
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const page = cards.get(slug.join('/'));
  if (!page) notFound();
  const title = page.data.title;
  const topic = topics[slug[1]] ?? 'Lab notes';
  const size = title.length > 62 ? 60 : title.length > 38 ? 70 : 84;

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: '#082921',
        color: '#f2fff8',
        padding: '60px 76px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 34 }}>
        <svg width="60" height="60" viewBox="0 0 60 60">
          <rect width="60" height="60" rx="14" fill="#77efbe" />
          <path d="M14 19l11 11-11 11M31 41h15" fill="none" stroke="#082921" strokeWidth="5" />
        </svg>
        <span style={{ marginLeft: 20 }}>Green Huang</span>
      </div>
      <div
        style={{
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          fontSize: size,
          lineHeight: 1.1,
          letterSpacing: '-0.035em',
          textWrap: 'balance',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: '2px solid #346053',
          paddingTop: 26,
          fontSize: 30,
          color: '#a8c8bc',
        }}
      >
        <span style={{ color: '#77efbe' }}>{topic}</span>
        <span>greenhuang.com</span>
      </div>
    </div>,
    previewSize,
  );
}
