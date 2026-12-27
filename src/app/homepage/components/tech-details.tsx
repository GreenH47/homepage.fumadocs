import Image from 'next/image';
import type { TechDetails as TechDetailsProps } from '../types';
import { mergeClasses } from '../utils';

export default function TechDetails({ url, logo, label, invertInDarkMode }: TechDetailsProps) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Image
          src={logo}
          alt={label}
          width={64}
          height={64}
          className={mergeClasses(
            'size-12 object-contain transition-transform duration-300 sm:size-16 motion-safe:md:hover:scale-110',
            invertInDarkMode && 'dark:hue-rotate-180 dark:invert',
          )}
        />
      </a>
      <p className="text-sm wrap-anywhere text-fd-muted-foreground sm:text-base">{label}</p>
    </div>
  );
}
