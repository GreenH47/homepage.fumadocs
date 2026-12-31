import '@/global.css';
import { SiteProvider } from './site-provider';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { FAVICON_URL, SITE_URL } from './homepage/data';
import { tags } from '@/lib/topics';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  creator: 'Green Huang',
  icons: { icon: FAVICON_URL, apple: FAVICON_URL },
};

const inter = Inter({
  subsets: ['latin'],
});

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col antialiased">
        <SiteProvider tags={tags.map((tag) => tag.name)}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
