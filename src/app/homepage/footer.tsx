import { Copyright } from 'lucide-react';
import { FOOTER_LINKS } from './data';

export default function Footer() {
  return (
    <footer className="w-full py-6">
      <p className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 text-center text-fd-muted-foreground">
        <span className="flex items-center whitespace-nowrap">
          <Copyright aria-label="Copyright" className="mr-1 inline-block size-4" />
          {new Date().getFullYear()}
        </span>
        <span aria-hidden="true">|</span>
        <span className="whitespace-nowrap">
          Forked from{' '}
          <a
            href={FOOTER_LINKS.sagarShah}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-fd-foreground"
          >
            sagarshah.dev
          </a>
        </span>
        <span className="whitespace-nowrap">Redesign by Green Huang</span>
        <span className="whitespace-nowrap">
          Blog powered by{' '}
          <a
            href={FOOTER_LINKS.fumadocs}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-fd-foreground"
          >
            Fumadocs
          </a>
        </span>
      </p>
    </footer>
  );
}
