import Image from 'next/image';
import Card from './card';
import type { ExperienceDetails as ExperienceDetailsProps } from '../types';

const monthYear = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
});

export default function ExperienceDetails({
  logo,
  logoAlt,
  position,
  companyUrl,
  currentlyWorkHere,
  startDate,
  endDate,
  summary,
}: ExperienceDetailsProps) {
  return (
    <Card className="mx-auto grid w-full max-w-4xl gap-4 p-5 sm:p-8 md:grid-cols-[6rem_minmax(0,1fr)_auto] md:gap-8">
      <Image
        {...logo}
        alt={logoAlt}
        className="aspect-square rounded-lg object-contain dark:bg-white dark:p-1"
      />
      <div className="flex min-w-0 flex-col gap-4 max-md:order-last">
        <h3 className="text-lg font-semibold md:text-xl">
          <a
            href={companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            {position}
          </a>
        </h3>
        <ul className="flex list-disc flex-col gap-2 ps-5 text-fd-muted-foreground md:gap-1">
          {summary.map((sentence) => (
            <li key={sentence}>{sentence}</li>
          ))}
        </ul>
      </div>
      <p className="text-fd-muted-foreground md:text-right">
        {monthYear.format(startDate)} -{' '}
        {currentlyWorkHere ? 'Present' : endDate ? monthYear.format(endDate) : 'NA'}
      </p>
    </Card>
  );
}
