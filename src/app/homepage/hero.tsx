import Image from 'next/image';
import { MapPin } from 'lucide-react';

import GreenFullPose from '@/public/images/green-full-pose.jpg';
import { RESUME_URL } from './data';
import SocialIcons from './social-icons';
import Container from './components/container';

const HeroSection = () => (
  <Container id="hero">
    <div className="flex flex-col gap-12 md:flex-row">
      {/* Image block */}
      <div className="flex items-center justify-center md:order-last md:flex-grow md:justify-end">
        <div className="relative h-[300px] w-[280px] md:h-[360px] md:w-[320px]">
          <Image
            src={GreenFullPose}
            alt="Headshot of Green Huang"
            sizes="(min-width: 768px) 280px, 240px"
            preload
            className="absolute z-10 h-[280px] w-[240px] border-8 border-gray-200 max-md:left-5 md:left-0 md:top-0 md:h-[320px] md:w-[280px]"
            style={{ objectFit: 'cover' }}
          />
          <div className="absolute h-[280px] w-[280px] border-8 border-transparent bg-gray-100 max-md:top-5 md:bottom-0 md:right-0 md:h-[320px] md:w-[280px]" />
        </div>
      </div>

      {/* Content block */}
      <div className="flex max-w-3xl flex-grow flex-col justify-center gap-8 md:order-first 2xl:gap-12">
        <div className="flex flex-col gap-2">
          <h1 className="mb-4 text-4xl font-bold">
            Hi, I&apos;m Green Huang <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-fd-muted-foreground">
            IT Support Engineer with hands-on L1–L2 experience supporting multi-site environments
            across Windows endpoints, Microsoft 365, Entra ID, and on-prem Active Directory. Strong
            generalist across common MSP technologies including networking, endpoint management,
            hardware support, and remote tools. Experienced delivering both onsite and remote
            support with a focus on customer service, clear communication, and SLA-driven ticket
            resolution.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <MapPin className="stroke-gray-700" />
            <p className="text-fd-muted-foreground">Melbourne, Australia</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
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
            className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-4 py-1.5 font-medium text-gray-50 transition-colors duration-200 hover:bg-gray-700 active:bg-gray-800"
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
