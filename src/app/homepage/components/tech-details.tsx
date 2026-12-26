import Image from 'next/image';
import type { TechDetails as TechDetailsProps } from '../types';

export default function TechDetails({ url, logo, label }: TechDetailsProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Image
          src={logo}
          alt={label}
          width={65}
          height={65}
          className="size-[65px] object-contain transition-transform duration-300 md:hover:scale-110"
        />
      </a>
      <p className="text-fd-muted-foreground">{label}</p>
    </div>
  );
}
