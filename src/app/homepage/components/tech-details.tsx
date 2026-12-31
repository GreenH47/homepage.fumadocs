import { Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { SearchLink } from '@/app/search-preset';
import { topicSearch } from '@/lib/topics';
import type { TechDetails as TechDetailsProps } from '../types';
import { mergeClasses } from '../utils';

export default function TechDetails({
  url,
  logo: Logo,
  label,
  description,
  searchTerm = label,
  invertInDarkMode,
}: TechDetailsProps) {
  const iconClass = mergeClasses(
    'size-9 object-contain transition-transform duration-300 sm:size-11 motion-safe:md:group-hover:scale-110',
    invertInDarkMode && 'dark:hue-rotate-180 dark:invert',
  );

  const skill = (
    <>
      {typeof Logo === 'string' ? (
        <Image src={Logo} alt="" width={44} height={44} className={iconClass} />
      ) : (
        <Logo aria-hidden="true" className={iconClass} strokeWidth={1.5} />
      )}
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold sm:text-base">
        {label}
        {url && <Search aria-hidden="true" className="size-3.5 shrink-0 text-fd-muted-foreground" />}
      </span>
    </>
  );
  const heading = 'flex flex-col items-center gap-1.5';
  const caption = 'max-w-48 text-sm text-balance text-fd-muted-foreground';
  return (
    <div className="flex flex-col items-center gap-1.5 text-center wrap-anywhere">
      {url ? (
        <>
          <SearchLink
            preset={topicSearch(searchTerm)}
            className={`group ${heading} rounded-lg underline-offset-4 hover:underline`}
          >
            {skill}
          </SearchLink>
          <Link
            href={url}
            prefetch={false}
            className={`${caption} min-h-6 rounded-sm underline decoration-fd-muted-foreground/50 underline-offset-4 hover:text-fd-foreground hover:decoration-current`}
          >
            {description}
          </Link>
        </>
      ) : (
        <>
          <span className={heading}>{skill}</span>
          <span className={caption}>{description}</span>
        </>
      )}
    </div>
  );
}
