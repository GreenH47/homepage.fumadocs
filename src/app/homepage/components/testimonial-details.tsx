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
    <Card className="flex min-w-0 flex-col items-center gap-5 p-5 sm:p-8">
      <Image
        {...personAvatar}
        alt={`${personName} avatar`}
        className="aspect-square rounded-full border border-fd-border object-cover"
      />
      <blockquote className="text-fd-muted-foreground">&quot;{testimonial}&quot;</blockquote>
      <div className="mt-auto flex w-full flex-col gap-1 text-center">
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
