import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { pageMetadata } from './metadata';
import { homeLinks, MobileBlogLink } from './layout.config';
import HeroSection from './homepage/hero';
import AboutMeSection from './homepage/about-me';
import SkillsSection from './homepage/skills';
import ExperienceSection from './homepage/experiences';
import WorkSection from './homepage/work';
import TestimonialsSection from './homepage/testimonials';
import ContactSection from './homepage/contact';
import Footer from './homepage/footer';

export const metadata = pageMetadata(
  '/',
  'Green Huang | IT Support, Networking and Homelab',
  'Green Huang is based in Melbourne and has experience in Level 1 and 2 IT support, Windows, Microsoft 365 and networking. He writes about Proxmox and Kubernetes in his homelab.',
);

export default function HomePage() {
  return (
    <HomeLayout
      nav={{ title: 'Green Huang', children: <MobileBlogLink className="sm:hidden" /> }}
      links={homeLinks}
      themeSwitch={{ mode: 'light-dark-system' }}
    >
      <HeroSection />
      <AboutMeSection />
      <SkillsSection />
      <ExperienceSection />
      <WorkSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </HomeLayout>
  );
}
