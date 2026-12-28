import { GITHUB_URL } from '@/app/homepage/data';
import { getNoteDates } from '@/lib/note-dates';

const timeZone = 'Australia/Melbourne';
const date = new Intl.DateTimeFormat('en-AU', { timeZone, dateStyle: 'medium' });
const time = new Intl.DateTimeFormat('en-AU', { timeZone, timeStyle: 'short', hourCycle: 'h23' });

export function NoteDates({ path }: { path: string }) {
  const dates = getNoteDates(path);
  if (!dates) return null;

  return (
    <dl className="flex min-w-0 flex-wrap gap-x-5 gap-y-1 text-xs leading-5 text-fd-muted-foreground">
      {(['created', 'updated'] as const).map((key) => {
        const { sha, at, repository } = dates[key];
        const label = key === 'created' ? 'Create in:' : 'Last update:';
        const timestamp = new Date(at);
        const localTime = `${time.format(timestamp)} Melbourne time`;
        return (
          <div key={key} className="flex flex-wrap gap-x-1.5">
            <dt className="font-medium">{label}</dt>
            <dd>
              <a
                href={`${GITHUB_URL}/${repository}/commit/${sha}`}
                title={`${localTime} · ${repository} · ${sha.slice(0, 7)}`}
                className="underline decoration-dotted underline-offset-4 hover:text-fd-foreground"
              >
                <time dateTime={at}>{date.format(timestamp)}</time>
                <span className="sr-only"> {localTime}, view commit on GitHub</span>
              </a>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
