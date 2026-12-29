import Image from 'next/image';
import { ArrowDown, Download, MapPin } from 'lucide-react';

import { RESUME_URL } from '@/lib/portfolio';
import { HERO_IMAGE } from './data';
import SocialIcons from './social-icons';
import Container from './components/container';

const HeroSection = () => (
  <Container id="hero" tabIndex={-1} aria-labelledby="intro-title" className="max-md:py-8 lg:py-14">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 md:gap-x-12 md:gap-y-6">
      <div className="flex flex-col gap-2 md:self-end md:gap-3">
        <p className="text-sm font-semibold text-emerald-700 md:text-base dark:text-emerald-400">
          IT Support Engineer
        </p>
        <h1
          id="intro-title"
          className="text-[clamp(1.6rem,8vw,2.5rem)] leading-tight font-bold tracking-tight text-balance md:text-[clamp(2rem,4.4vw,2.5rem)] lg:text-5xl xl:text-6xl"
        >
          Hi, I’m Green Huang <span aria-hidden="true">👋</span>
        </h1>
      </div>
      <Image
        {...HERO_IMAGE}
        alt="Green Huang at his computer with a cat beside him"
        sizes="(min-width: 1024px) 320px, (min-width: 768px) 256px, (min-width: 640px) 128px, 96px"
        preload
        className="aspect-4/5 h-auto w-24 rounded-2xl border border-fd-border object-cover object-[50%_25%] sm:w-32 md:row-span-2 md:w-64 lg:w-80"
      />

      <div className="col-span-full flex min-w-0 flex-col gap-6 md:col-span-1 md:self-start">
        <p className="max-w-2xl leading-relaxed text-pretty text-fd-muted-foreground lg:text-lg">
          I provide Level 1 and 2 IT support on site and remotely. I set up Windows
          devices and Microsoft 365 accounts, manage access in Active Directory and
          troubleshoot Wi-Fi and VPN connections.
        </p>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-fd-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPin className="size-4" aria-hidden="true" />
            Melbourne, Australia
          </p>
          <p className="flex items-center gap-2">
            <span className="mx-1 size-2 rounded-full bg-emerald-500" />
            Available for new projects
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 sm:gap-x-3">
          <a
            href="#employment"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-fd-primary px-3 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90 sm:px-4"
          >
            Work history
            <ArrowDown className="size-4" aria-hidden="true" />
          </a>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-fd-border px-3 text-sm font-medium transition-colors hover:bg-fd-accent sm:px-4"
          >
            <span>
              <span className="max-[375px]:sr-only">Download </span>Resume
            </span>
            <Download className="size-4" aria-hidden="true" />
          </a>
          <SocialIcons />
        </div>
      </div>
    </div>
  </Container>
);

export default HeroSection;
