import Image from 'next/image';

import { ABOUT_IMAGE } from './data';
import Tag from './components/tag';
import Container from './components/container';

const AboutMeSection = () => (
  <Container id="about" className="py-8 md:py-10 lg:py-12">
    <h2 className="self-center">
      <Tag label="About me" />
    </h2>

    <div className="grid items-center justify-around gap-6 md:grid-cols-[auto_minmax(0,36rem)] md:gap-12">
      <Image
        {...ABOUT_IMAGE}
        alt="Green Huang connecting network cables in a server rack"
        sizes="(min-width: 1024px) 288px, (min-width: 768px) 256px, 128px"
        className="aspect-4/5 h-auto w-32 justify-self-center rounded-2xl border border-fd-border object-cover object-top max-md:order-last md:w-64 lg:w-72"
      />

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-2xl font-bold tracking-[-0.02em] md:text-3xl">
          How I troubleshoot
        </h3>

        <p className="text-fd-muted-foreground">
          When someone can’t open a shared drive, I check their VPN connection, Active
          Directory group membership and file permissions. I explain what I’m checking,
          keep them updated and document the fix.
        </p>

        <p className="text-fd-muted-foreground">
          I’ve used Atera and Splashtop for remote support and worked with technicians
          and cablers on site.
        </p>

        <div>
          <h3 className="font-semibold">Education and certifications</h3>
          <ul className="mt-2 space-y-1 text-fd-muted-foreground">
            <li>Master of Information Technology, Monash University (2023)</li>
            <li>AWS Certified Solutions Architect – Associate (2023)</li>
            <li>Certified Kubernetes Administrator (2025)</li>
          </ul>
        </div>
      </div>
    </div>
  </Container>
);

export default AboutMeSection;
