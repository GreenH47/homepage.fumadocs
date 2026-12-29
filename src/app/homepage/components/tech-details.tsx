import Image from 'next/image';
import Link from 'next/link';
import type { TechDetails as TechDetailsProps } from '../types';
import { mergeClasses } from '../utils';

export default function TechDetails({
  url,
  logo: Logo,
  label,
  description,
  invertInDarkMode,
}: TechDetailsProps) {
  const iconClass = mergeClasses(
    'size-9 object-contain transition-transform duration-300 sm:size-11 motion-safe:md:group-hover:scale-110',
    invertInDarkMode && 'dark:hue-rotate-180 dark:invert',
  );

  const content = (
    <span className="flex flex-col items-center gap-1.5 text-center wrap-anywhere">
      {typeof Logo === 'string' ? (
        <Image src={Logo} alt="" width={64} height={64} className={iconClass} />
      ) : (
        <Logo aria-hidden="true" className={iconClass} strokeWidth={1.5} />
      )}
      <span className="text-sm font-semibold decoration-fd-muted-foreground/50 underline-offset-4 group-hover:decoration-current group-[a]:underline sm:text-base">
        {label}
      </span>
      <span className="max-w-48 text-sm text-balance text-fd-muted-foreground">{description}</span>
    </span>
  );
  if (!url) return content;
  return (
    <Link
      href={url}
      prefetch={false}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {content}
    </Link>
  );
}
