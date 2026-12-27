import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { pageMetadata } from './metadata';
import { homeLinks } from './layout.config';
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
  'Green Huang | IT Support & Network Engineer in Melbourne',
  'Explore Green Huang’s IT support experience in Melbourne, Microsoft 365 and networking projects, Proxmox homelab guides and technical notes.',
);

export default function HomePage() {
  return (
    <HomeLayout
      nav={{ title: 'Green Huang' }}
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
