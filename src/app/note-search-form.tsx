'use client';

import { Search } from 'lucide-react';
import { useOpenSearch } from './search-preset';

type SearchFormProps = {
  action: string;
  prompt: string;
  submitLabel: string;
};

export function NoteSearchForm({ action, prompt, submitLabel }: SearchFormProps) {
  const openSearch = useOpenSearch();
  return (
    <form
      role="search"
      action={action}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        openSearch({ query: String(form.get('query') ?? '').trim() });
      }}
      className="mt-6 flex items-center gap-2 rounded-xl border bg-fd-card p-1.5 ps-4 shadow-sm focus-within:ring-2 focus-within:ring-emerald-700 dark:focus-within:ring-emerald-400"
    >
      <Search className="size-5 shrink-0 text-fd-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        name="query"
        aria-label={prompt}
        placeholder={prompt}
        className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-fd-muted-foreground"
      />
      <button
        type="submit"
        aria-haspopup="dialog"
        className="min-h-11 cursor-pointer rounded-lg bg-fd-primary px-4 text-sm font-medium text-fd-primary-foreground hover:bg-fd-primary/90"
      >
        {submitLabel}
      </button>
    </form>
  );
}
