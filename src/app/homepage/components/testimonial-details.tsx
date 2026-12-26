import Image from 'next/image';
import type { TestimonialDetails as TestimonialDetailsProps } from '../types';
import Card from './card';

export default function TestimonialDetails({
  personName,
  link,
  personAvatar,
  testimonial,
  title,
}: TestimonialDetailsProps) {
  return (
    <Card className="mx-auto flex flex-col items-center gap-6 p-8 md:w-2/3 md:p-12 lg:w-1/3">
      <Image
        src={personAvatar}
        alt={`${personName} avatar`}
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 55vw, 85vw"
      />
      <blockquote className="text-fd-muted-foreground">&quot;{testimonial}&quot;</blockquote>
      <div className="flex w-full flex-col gap-1 text-center">
        <h3 className="text-lg font-semibold md:text-xl">
          <a href={link} target="_blank" rel="noopener noreferrer">
            {personName}
          </a>
        </h3>
        <p className="text-fd-muted-foreground">{title}</p>
      </div>
    </Card>
  );
}
