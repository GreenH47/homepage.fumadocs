import Image from 'next/image';

import { ABOUT_IMAGE } from './data';
import Tag from './components/tag';
import Container from './components/container';

const AboutMeSection = () => (
  <Container id="about">
    <h2 className="self-center">
      <Tag label="About me" />
    </h2>

    <div className="grid items-center justify-around gap-8 md:grid-cols-[auto_minmax(0,36rem)] md:gap-12">
      <Image
        {...ABOUT_IMAGE}
        alt="Green Huang connecting network cables in a server rack"
        sizes="(min-width: 1024px) 384px, 256px"
        className="aspect-4/5 h-auto w-64 justify-self-center rounded-2xl border border-fd-border object-cover object-top lg:w-96"
      />

      <div className="flex min-w-0 flex-col gap-6">
        <h3 className="text-2xl font-bold tracking-[-0.02em] md:text-3xl">
          How I work with clients
        </h3>

        <p className="text-fd-muted-foreground">
          When someone can’t open a shared drive, I help them work out where access is
          breaking down. That can mean checking their VPN connection, their group membership
          in Active Directory or the permissions on a Windows Server file share.
        </p>

        <p className="text-fd-muted-foreground">
          I use Atera and Splashtop to work through problems remotely, explaining each step
          in plain language. When a fix needs someone on site, I coordinate with technicians
          and cablers, keep the client updated and record the fix in the ticket.
        </p>

        <p className="text-fd-muted-foreground">
          I completed a Master of Information Technology at Monash University in 2023.
          I earned my AWS Certified Solutions Architect – Associate certification that year
          and my Certified Kubernetes Administrator (CKA) certification in 2025. At home,
          I use my{' '}
          <a href="#projects" className="underline underline-offset-4">
            Proxmox lab
          </a>{' '}
          to test networking, backups and Kubernetes deployments.
        </p>
      </div>
    </div>
  </Container>
);

export default AboutMeSection;
