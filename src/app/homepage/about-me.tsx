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
          Curious about me? Here you have it:
        </h3>

        <p className="text-fd-muted-foreground">
          I&apos;m a curious and dedicated IT support engineer with a background in full-stack
          development. After starting my career building web applications, I discovered that my true
          passion lies in IT infrastructure and support. I find great satisfaction in resolving
          technical issues—whether I&apos;m imaging a fleet of new Windows 11 laptops or
          troubleshooting a tricky network outage—and helping people stay productive.
        </p>

        <p className="text-fd-muted-foreground">
          In my work I emphasize clear communication and documentation, writing knowledge base
          articles and keeping tickets up to date so solutions are shared with the whole team. I
          also enjoy the challenge of learning new technologies and refining processes to make IT
          support more efficient. At home, I experiment with new tools in my lab, setting up
          switches and VLANs or even running a Kubernetes cluster to broaden my skills beyond the
          helpdesk.
        </p>

        <p className="text-fd-muted-foreground">
          As an aspiring network engineer, I&apos;m continuously building on my IT support
          foundation to take on larger network projects. I thrive on hands-on problem solving and
          never stop learning—whether it&apos;s earning new certifications or exploring the latest
          cloud services.
        </p>
      </div>
    </div>
  </Container>
);

export default AboutMeSection;
