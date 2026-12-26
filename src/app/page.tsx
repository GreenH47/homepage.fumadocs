import type { Metadata } from 'next';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { GITHUB_URL, HOME_LINKS, OPEN_GRAPH_IMAGE_URL, SITE_URL } from './homepage/data';
import HeroSection from './homepage/hero';
import AboutMeSection from './homepage/about-me';
import SkillsSection from './homepage/skills';
import ExperienceSection from './homepage/experiences';
import WorkSection from './homepage/work';
import TestimonialsSection from './homepage/testimonials';
import ContactSection from './homepage/contact';
import Footer from './homepage/footer';

const title = 'Green Huang | IT support & network engineer From Melbourne Australia.';
const description =
  "I'm a curious and dedicated IT support & network engineer with a background in full-stack development.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  keywords: ['IT support engineer', 'Network Engineer', 'Next.js Developer', 'AWS Engineer'],
  creator: 'Green Huang',
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title,
    description,
    siteName: title,
    images: [
      {
        url: OPEN_GRAPH_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
};

export default function HomePage() {
  return (
    <HomeLayout githubUrl={GITHUB_URL} links={HOME_LINKS}>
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
