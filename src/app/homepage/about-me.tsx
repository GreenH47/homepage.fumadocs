import Image from 'next/image';
import Link from 'next/link';

import { ABOUT, ABOUT_IMAGE } from './data';
import Tag from './components/tag';
import Container from './components/container';

const AboutMeSection = () => (
  <Container id="about" className="py-8 md:py-10 lg:py-12">
    <h2 className="self-center">
      <Tag label={ABOUT.label} />
    </h2>

    <div className="grid items-center justify-around gap-6 md:grid-cols-[auto_minmax(0,36rem)] md:gap-12">
      <Image
        {...ABOUT_IMAGE}
        alt={ABOUT.portraitAlt}
        sizes="(min-width: 1024px) 288px, (min-width: 768px) 256px, 128px"
        className="aspect-4/5 h-auto w-32 justify-self-center rounded-2xl border border-fd-border object-cover object-top max-md:order-last md:w-64 lg:w-72"
      />

      <div className="flex min-w-0 flex-col gap-4">
        <h3 className="text-2xl font-bold tracking-[-0.02em] text-balance md:text-3xl">
          {ABOUT.heading}
        </h3>

        {ABOUT.paragraphs.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-fd-muted-foreground">
            {paragraph}
          </p>
        ))}
        <p className="leading-relaxed text-fd-muted-foreground">
          {ABOUT.lab}
          <Link
            href={ABOUT.resultUrl}
            prefetch={false}
            className="rounded-sm font-medium text-fd-foreground underline underline-offset-4"
          >
            {ABOUT.result}
          </Link>
          {ABOUT.timing}
        </p>
      </div>
    </div>
  </Container>
);

export default AboutMeSection;
