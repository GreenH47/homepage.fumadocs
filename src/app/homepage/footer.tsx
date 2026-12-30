import { FUMADOCS_URL, REPOSITORY_URL } from './data';

const builtAt = new Date(process.env.SITE_BUILT_AT!);
const [commit, dirty] = (process.env.SITE_REVISION ?? '').split('-');
const version = process.env.SITE_VERSION;
const timeZone = 'Australia/Melbourne';
const buildDate = new Intl.DateTimeFormat('en-AU', {
  timeZone,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'short',
});

export default function Footer() {
  return (
    <footer className="w-full px-4 py-6 text-center text-fd-muted-foreground">
      <p className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
        <span>© {builtAt.toLocaleDateString('en-AU', { timeZone, year: 'numeric' })} Green Huang</span>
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
      <p className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
        <span>
          Built <time dateTime={builtAt.toISOString()}>{buildDate.format(builtAt)}</time>
        </span>
        {commit ? (
          <span>
            {version ? 'Version' : 'Commit'}{' '}
            <a
              href={`${REPOSITORY_URL}/commit/${commit}`}
              title={`View commit ${commit} on GitHub`}
              className="font-mono underline underline-offset-4 hover:text-fd-foreground"
            >
              {version || commit.slice(0, 7)}
            </a>
            {dirty && ' + local changes'}
          </span>
        ) : (
          version && <span>Version {version}</span>
        )}
      </p>
    </footer>
  );
}
