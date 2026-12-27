import Image from 'next/image';
import { MapPin } from 'lucide-react';

import { HERO_IMAGE, RESUME_URL } from './data';
import SocialIcons from './social-icons';
import Container from './components/container';

const HeroSection = () => (
  <Container id="hero" className="max-md:pt-8">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 md:grid-cols-[minmax(0,48rem)_auto] md:justify-between md:gap-x-12 md:gap-y-6">
      <h1 className="text-[clamp(1.5rem,7.5vw,2.25rem)] leading-tight font-bold text-balance md:self-end">
        Hi, I&apos;m Green Huang <span aria-hidden="true">👋</span>
      </h1>
      <Image
        {...HERO_IMAGE}
        alt="Green Huang at his computer with a cat beside him"
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 256px, (min-width: 640px) 128px, 96px"
        preload
        className="aspect-4/5 h-auto w-24 rounded-2xl border border-fd-border object-cover object-[50%_25%] sm:w-32 md:row-span-2 md:w-64 lg:w-80"
      />

      <div className="col-span-full flex min-w-0 flex-col gap-6 md:col-span-1 md:self-start md:gap-8">
        <p className="text-fd-muted-foreground">
          IT Support Engineer with hands-on L1–L2 experience supporting multi-site environments
          across Windows endpoints, Microsoft 365, Entra ID, and on-prem Active Directory. Strong
          generalist across common MSP technologies including networking, endpoint management,
          hardware support, and remote tools. Experienced delivering both onsite and remote
          support with a focus on customer service, clear communication, and SLA-driven ticket
          resolution.
        </p>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <MapPin className="text-fd-muted-foreground" />
            <p className="text-fd-muted-foreground">Melbourne, Australia</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
              </span>
            </div>
            <p className="text-fd-muted-foreground">Available for new projects</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-fd-primary px-4 font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90 active:bg-fd-primary/80"
          >
            Download Resume
          </a>
          <SocialIcons />
        </div>
      </div>
    </div>
  </Container>
);

export default HeroSection;
