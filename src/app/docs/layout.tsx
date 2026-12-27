import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import { baseOptions, logo, MobileBlogLink } from '@/app/layout.config';
import { source } from '@/lib/source';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      {...baseOptions}
      tree={source.getPageTree()}
      sidebar={{ prefetch: false }}
      nav={{
        title: (
          <>
            {logo}
            <span className="md:font-medium [.uwu_&]:hidden">
              Green Huang<span className="max-md:hidden">&apos;s homepage</span>
            </span>
          </>
        ),
        children: <MobileBlogLink className="md:hidden" />,
        transparentMode: 'top',
      }}
    >
      {children}
    </DocsLayout>
  );
}
