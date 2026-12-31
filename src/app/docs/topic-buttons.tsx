'use client';

import { Search, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useOpenSearch } from '@/app/search-preset';

type Tag = { name: string; count: number };

export function TagButtons({ tags, directory = false }: { tags: Tag[]; directory?: boolean }) {
  const openSearch = useOpenSearch();
  return tags.map(({ name, count }) => (
    <button
      key={name}
      type="button"
      aria-haspopup="dialog"
      onClick={() => openSearch({ tag: name })}
      className={`inline-flex cursor-pointer items-center justify-between gap-2 border text-left text-sm font-medium transition-colors hover:border-fd-muted-foreground hover:bg-fd-accent ${
        directory ? 'min-h-12 rounded-lg px-2.5 sm:px-3' : 'min-h-9 rounded-full py-1 ps-3 pe-1.5'
      }`}
    >
      {name}
      <span className="min-w-6 rounded-full bg-fd-secondary px-1.5 py-1 text-center text-xs leading-4 text-fd-muted-foreground tabular-nums">
        {count}<span className="sr-only">{count === 1 ? ' note' : ' notes'}</span>
      </span>
    </button>
  ));
}

export function KeywordButtons({ keywords }: { keywords: string[] }) {
  const openSearch = useOpenSearch();
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword) => (
        <button
          key={keyword}
          type="button"
          aria-haspopup="dialog"
          onClick={() => openSearch({ query: keyword })}
          className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg bg-fd-secondary/60 px-3 py-1.5 text-left text-sm hover:bg-fd-accent hover:underline hover:underline-offset-4"
        >
          <Search size={14} aria-hidden="true" className="shrink-0 text-fd-muted-foreground" />
          {keyword}
        </button>
      ))}
    </div>
  );
}

function LinkedSearch({ tags }: { tags: Tag[] }) {
  const params = useSearchParams();
  const openSearch = useOpenSearch();
  const tag = params.get('tag');
  const query = params.get('query')?.trim();
  useEffect(() => {
    if (tag && tags.some(({ name }) => name === tag)) openSearch({ tag });
    else if (query) openSearch({ query });
  }, [openSearch, tag, query, tags]);
  return null;
}

export function TopicBrowser({ tags, keywords }: { tags: Tag[]; keywords: string[] }) {
  const [filter, setFilter] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const query = filter.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(query);
  const topics = tags.filter(({ name }) => matches(name));
  const phrases = keywords.filter(matches);

  return (
    <div className="not-prose space-y-7">
      <Suspense fallback={null}>
        <LinkedSearch tags={tags} />
      </Suspense>
      <div className="flex items-center gap-3 rounded-lg border px-3 focus-within:ring-2 focus-within:ring-fd-foreground">
        <Search size={18} aria-hidden="true" className="text-fd-muted-foreground" />
        <input
          ref={input}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter tags and keywords"
          aria-label="Filter tags and keywords"
          className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        {filter && (
          <button
            type="button"
            aria-label="Clear filter"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full hover:bg-fd-accent"
            onClick={() => {
              setFilter('');
              input.current?.focus();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p role="status" className={topics.length || phrases.length ? 'sr-only' : 'text-sm'}>
        {topics.length || phrases.length
          ? `${topics.length} ${topics.length === 1 ? 'tag' : 'tags'} and ${phrases.length} ${phrases.length === 1 ? 'keyword' : 'keywords'}`
          : 'No matching tags or keywords. Try a shorter phrase.'}
      </p>
      {topics.length > 0 && (
        <section aria-labelledby="tag-list">
          <h2 id="tag-list" className="mb-3 text-lg font-semibold">
            Tags <span className="ms-1 text-sm font-normal text-fd-muted-foreground">{topics.length}</span>
          </h2>
          <div className="grid gap-2 min-[380px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <TagButtons tags={topics} directory />
          </div>
        </section>
      )}
      {phrases.length > 0 && (
        <section aria-labelledby="keyword-list">
          <h2 id="keyword-list" className="mb-3 text-lg font-semibold">
            Keywords <span className="ms-1 text-sm font-normal text-fd-muted-foreground">{phrases.length}</span>
          </h2>
          <KeywordButtons keywords={phrases} />
        </section>
      )}
    </div>
  );
}
