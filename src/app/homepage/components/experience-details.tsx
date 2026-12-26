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
    <Card className="mx-auto flex w-full max-w-4xl flex-col justify-between gap-4 p-8 md:flex-row md:gap-8">
      <div className="max-md:order-1 md:w-1/4">
        <Image src={logo} alt={logoAlt} sizes="120px" className="h-auto max-w-[120px]" />
      </div>
      <div className="flex flex-col gap-4 max-md:order-3 md:w-2/4">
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
        <ul className="flex list-disc flex-col gap-2 text-fd-muted-foreground md:gap-1">
          {summary.map((sentence) => (
            <li key={sentence}>{sentence}</li>
          ))}
        </ul>
      </div>
      <p className="text-fd-muted-foreground max-md:order-2 md:w-1/4 md:text-right">
        {monthYear.format(startDate)} -{' '}
        {currentlyWorkHere ? 'Present' : endDate ? monthYear.format(endDate) : 'NA'}
      </p>
    </Card>
  );
}
