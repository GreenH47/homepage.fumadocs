import Image, { getImageProps } from 'next/image';
import Card from './card';
import { EMPLOYMENT_TEXT } from '../data';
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
  // A phone displays these at half the desktop size. Keep just 1x and 2x
  // candidates for each layout, even on a long list of employers.
  const mobile = getImageProps({ ...logo, alt: logoAlt, width: 48, height: 48 });
  return (
    <Card className="mx-auto grid w-full max-w-4xl grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-5 sm:px-8 sm:py-6 md:items-start md:gap-x-8">
      <picture className="md:row-span-2">
        <source media="(width < 48rem)" srcSet={mobile.props.srcSet} />
        <Image
          {...logo}
          alt={logoAlt}
          className="size-12 rounded-lg object-contain md:size-24 dark:bg-white dark:p-1"
        />
      </picture>
      <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4">
        <h3 className="text-lg font-semibold text-balance md:text-xl">
          <a
            href={companyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            {position}
          </a>
        </h3>
        <p className="shrink-0 text-sm text-fd-muted-foreground md:text-base">
          {monthYear.format(startDate)} –{' '}
          {currentlyWorkHere ? EMPLOYMENT_TEXT.present : endDate ? monthYear.format(endDate) : EMPLOYMENT_TEXT.unknownDate}
        </p>
      </div>
      <ul className="col-span-full flex list-disc flex-col gap-2 ps-5 text-fd-muted-foreground md:col-start-2 md:gap-1">
        {summary.map((sentence) => (
          <li key={sentence}>{sentence}</li>
        ))}
      </ul>
    </Card>
  );
}
