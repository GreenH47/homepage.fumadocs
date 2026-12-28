import { GITHUB_URL } from '@/app/homepage/data';
import { getNoteDates } from '@/lib/note-dates';

const timestamp = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function NoteDates({ path }: { path: string }) {
  const dates = getNoteDates(path);
  if (!dates) return null;

  return (
    <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs leading-5 text-fd-muted-foreground">
      {(['created', 'updated'] as const).map((key) => {
        const { sha, at, repository } = dates[key];
        const label = key === 'created' ? 'Created in Git' : 'Updated in Git';
        return (
          <div key={key} className="sm:flex sm:gap-1.5">
            <dt className="font-medium">{label}</dt>
            <dd>
              <a
                href={`${GITHUB_URL}/${repository}/commit/${sha}`}
                title={`Melbourne time · ${repository} · ${sha.slice(0, 7)}`}
                className="underline decoration-dotted underline-offset-4 hover:text-fd-foreground"
              >
                <time dateTime={at}>{timestamp.format(new Date(at))}</time>
                <span className="sr-only"> Melbourne time, view commit on GitHub</span>
              </a>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
