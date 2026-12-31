import type { LucideIcon } from 'lucide-react';

type SizedImage = {
  src: string;
  width: number;
  height: number;
};

export type TechDetails = {
  logo: string | LucideIcon;
  label: string;
  description: string;
  url?: string;
  searchTerm?: string;
  invertInDarkMode?: boolean;
};

export type ExperienceDetails = {
  logo: SizedImage;
  logoAlt: string;
  position: string;
  companyUrl: string;
  currentlyWorkHere?: boolean;
  startDate: Date;
  endDate?: Date;
  summary: string[];
};

export type ProjectDetails = {
  name: string;
  description: string;
  url: string;
  previewImage: SizedImage;
  technologies: string[];
};

export type TestimonialDetails = {
  personName: string;
  personAvatar: SizedImage;
  link: string;
  testimonial: string;
  title: string;
};
