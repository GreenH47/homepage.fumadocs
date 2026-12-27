import Image from 'next/image';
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
    'size-12 object-contain transition-transform duration-300 sm:size-16 motion-safe:md:group-hover:scale-110',
    invertInDarkMode && 'dark:hue-rotate-180 dark:invert',
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col items-center gap-2 rounded-lg text-center wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {typeof Logo === 'string' ? (
        <Image src={Logo} alt="" width={64} height={64} className={iconClass} />
      ) : (
        <Logo aria-hidden="true" className={iconClass} strokeWidth={1.5} />
      )}
      <span className="text-sm font-semibold underline decoration-fd-muted-foreground/50 underline-offset-4 group-hover:decoration-current sm:text-base">
        {label}
      </span>
      <span className="max-w-48 text-sm text-balance text-fd-muted-foreground">{description}</span>
    </a>
  );
}
