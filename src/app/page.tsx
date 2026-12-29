import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { pageMetadata } from './metadata';
import { ProfileSchema } from './structured-data';
import { homeLinks, MobileBlogLink } from './layout.config';
import HeroSection from './homepage/hero';
import AboutMeSection from './homepage/about-me';
import ExperienceSection from './homepage/experiences';
import WorkSection from './homepage/work';
import SkillsSection from './homepage/skills';
import TestimonialsSection from './homepage/testimonials';
import ContactSection from './homepage/contact';
import Footer from './homepage/footer';

export const metadata = pageMetadata(
  '/',
  'Green Huang | IT Support Engineer in Melbourne',
  'Green Huang provides Level 1 and 2 IT support in Melbourne. Explore his work history, Microsoft 365 and networking experience, and personal homelab projects.',
);

export default function HomePage() {
  return (
    <HomeLayout
      nav={{ title: 'Green Huang', children: <MobileBlogLink className="sm:hidden" /> }}
      links={homeLinks}
      themeSwitch={{ mode: 'light-dark-system' }}
    >
      <ProfileSchema />
      <HeroSection />
      <AboutMeSection />
      <ExperienceSection />
      <WorkSection />
      <SkillsSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </HomeLayout>
  );
}
