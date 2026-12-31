'use client';

import { PORTFOLIO_LINKS } from '@/lib/portfolio';
import { useFetchSearch } from 'fumadocs-core/search/client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';
import type { DefaultSearchDialogProps } from 'fumadocs-ui/components/dialog/search-default';
import { useLayoutEffect, useState } from 'react';
import { usePendingSearch } from './search-preset';

const shortcuts = PORTFOLIO_LINKS.map(({ label, url }) => ({
  type: 'page' as const,
  id: url,
  content: label,
  url,
}));

export default function NoteSearch({
  open,
  onOpenChange,
  dialogHandle,
  tags,
}: DefaultSearchDialogProps) {
  const [tag, setTag] = useState('');
  const pending = usePendingSearch();
  const search = useFetchSearch({ tag, allowEmpty: Boolean(tag) });
  const { onSearchChange } = search;

  // Ctrl+K can close the provider directly, bypassing the dialog's close event.
  useLayoutEffect(() => {
    if (!open) {
      setTag('');
      onSearchChange('');
    } else if (pending.current) {
      const preset = pending.current;
      pending.current = null;
      setTag('tag' in preset ? preset.tag : '');
      onSearchChange('query' in preset ? preset.query : '');
    }
  }, [open, onSearchChange, pending]);

  return (
    <SearchDialog
      {...search}
      open={open}
      dialogHandle={dialogHandle}
      onOpenChange={onOpenChange}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader
          className="grid grid-cols-[auto_1fr_auto] sm:flex"
          onKeyDownCapture={(event) => {
            // Fumadocs listens on the whole dialog. Keep native control keys
            // local and prevent Enter from opening a previous query's result.
            if (!['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) return;
            if (search.isLoading || !(event.target instanceof HTMLInputElement)) {
              event.stopPropagation();
            }
          }}
        >
          <SearchDialogIcon />
          <SearchDialogInput className="min-w-0 max-sm:w-full" />
          <label className="col-span-3 flex items-center justify-between gap-2 text-sm">
            <span className="text-fd-muted-foreground sm:sr-only">Filter by tag</span>
            <select
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              className="min-h-9 max-w-44 field-sizing-content rounded-md border bg-fd-background px-2 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <option value="">All tags</option>
              {tags?.map(({ name, value }) => (
                <option key={value} value={value}>{name}</option>
              ))}
            </select>
          </label>
          <SearchDialogClose className="col-start-3 row-start-1" />
        </SearchDialogHeader>
        <SearchDialogList
          aria-busy={search.isLoading}
          inert={search.isLoading}
          defaultItems={tag || search.search ? null : shortcuts}
          className="aria-busy:opacity-60 [&>#fd-search-list]:max-h-[min(460px,calc(100dvh-9rem))]"
        />
      </SearchDialogContent>
    </SearchDialog>
  );
}
