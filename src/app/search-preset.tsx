'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import Link from 'next/link';
import { createContext, useCallback, useContext, useRef, type ReactNode, type RefObject } from 'react';

type Preset = { tag: string } | { query: string };

// A click can precede the first lazy import of the dialog. Keep its starting
// value until the dialog opens, without loading search code on every page.
const PendingSearch = createContext<RefObject<Preset | null> | null>(null);

export function SearchPresetProvider({ children }: { children: ReactNode }) {
  const pending = useRef<Preset | null>(null);
  return <PendingSearch value={pending}>{children}</PendingSearch>;
}

export function usePendingSearch() {
  const pending = useContext(PendingSearch);
  if (!pending) throw new Error('Search presets require SearchPresetProvider');
  return pending;
}

export function useOpenSearch() {
  const pending = usePendingSearch();
  const { setOpenSearch } = useSearchContext();
  return useCallback((preset: Preset) => {
    pending.current = preset;
    setOpenSearch(true);
  }, [pending, setOpenSearch]);
}

// Open in place on the homepage. Copying the link or opening a new tab
// takes readers to the same search in the topic directory.
export function SearchLink({
  preset, children, className,
}: { preset: Preset; children: ReactNode; className?: string }) {
  const openSearch = useOpenSearch();
  return (
    <Link
      href={{ pathname: '/docs/tags', query: preset }}
      prefetch={false}
      className={className}
      aria-haspopup="dialog"
      onNavigate={(event) => {
        event.preventDefault();
        openSearch(preset);
      }}
    >
      {children}
      <span className="sr-only"> related notes</span>
    </Link>
  );
}
