import '@/global.css';
import { RootProvider } from 'fumadocs-ui/provider';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { FAVICON_URL, SITE_URL } from './homepage/data';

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
      <body className="flex min-h-screen flex-col text-gray-600 antialiased dark:text-fd-foreground">
        <RootProvider theme={{ defaultTheme: 'light' }}>{children}</RootProvider>
      </body>
    </html>
  );
}
