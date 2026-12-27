import { FUMADOCS_URL } from './data';

export default function Footer() {
  return (
    <footer className="w-full py-6">
      <p className="flex flex-col items-center justify-center gap-1 text-fd-muted-foreground sm:flex-row sm:gap-2">
        <span>© {new Date().getFullYear()} Green Huang</span>
        <span aria-hidden="true" className="hidden sm:inline">|</span>
        <span>
          Blog powered by{' '}
          <a
            href={FUMADOCS_URL}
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
