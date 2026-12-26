import type { StaticImageData } from 'next/image';

export type TechDetails = {
  logo: StaticImageData;
  label: string;
  url: string;
};

export type ExperienceDetails = {
  logo: StaticImageData;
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
  previewImage: StaticImageData;
  technologies: string[];
};

export type TestimonialDetails = {
  personName: string;
  personAvatar: StaticImageData;
  link: string;
  testimonial: string;
  title: string;
};
