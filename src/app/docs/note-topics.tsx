import { ArrowRight, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { keywords, noteTags, tags } from '@/lib/topics';
import { KeywordButtons, TagButtons, TopicBrowser } from './topic-buttons';

export function TagDirectory() {
  return <TopicBrowser tags={tags} keywords={keywords} />;
}

export function NoteTopics({ names = [], phrases = [] }: { names?: string[]; phrases?: string[] }) {
  if (!names.length && !phrases.length) return null;
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Note tags">
        <TagButtons tags={noteTags(names)} />
        <Link
          href="/docs/tags"
          prefetch={false}
          className="inline-flex min-h-9 items-center gap-1 px-1 text-sm font-medium hover:underline hover:underline-offset-4"
        >
          All tags <ArrowRight aria-hidden="true" size={15} />
        </Link>
      </div>
      {phrases.length > 0 && (
        <details className="group mt-2">
          <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-fd-muted-foreground hover:text-fd-foreground [&::-webkit-details-marker]:hidden">
            Related searches
            <ChevronDown size={15} aria-hidden="true" className="group-open:rotate-180" />
          </summary>
          <KeywordButtons keywords={phrases} />
        </details>
      )}
    </div>
  );
}
