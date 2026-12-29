'use client';

import type { Framework } from 'fumadocs-core/framework';
import type { DefaultSearchDialogProps } from 'fumadocs-ui/components/dialog/search-default';
import { RootProvider } from 'fumadocs-ui/provider/next';
import Link from 'next/link';
import { lazy, useState, type ReactNode } from 'react';
import { PORTFOLIO_LINKS } from './homepage/data';

const SearchDialog = lazy(() => import('fumadocs-ui/components/dialog/search-default'));
const links: DefaultSearchDialogProps['links'] = PORTFOLIO_LINKS.map(({ label, url }) => [label, url]);

function DeferredSearch(props: DefaultSearchDialogProps) {
  // Keep the dialog mounted after first use for focus restoration and close animations.
  const [mounted, setMounted] = useState(props.open);
  if (props.open && !mounted) setMounted(true);
  return mounted ? <SearchDialog {...props} links={links} /> : null;
}

// Avoid fetching every visible note on the index or the homepage from the docs header.
const SiteLink: Framework['Link'] = ({ href = '#', prefetch = false, ...props }) => (
  <Link href={href} prefetch={prefetch} {...props} />
);

export function SiteProvider({ children }: { children: ReactNode }) {
  return (
    <RootProvider components={{ Link: SiteLink }} search={{ SearchDialog: DeferredSearch }}>
      {children}
    </RootProvider>
  );
}
