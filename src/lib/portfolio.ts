// The search dialog shares these links with the server. Keep the homepage
// images, icons and work history out of its client bundle.
export const S3_URL = 'https://s3.greenhuang.com';
export const RESUME_URL = `${S3_URL}/GreenHuang-IT-Support.pdf`;

export const PORTFOLIO_LINKS = [
  {
    label: 'Employment',
    url: '/#employment',
    aliases: ['work history', 'work experience', 'experience', 'it support'],
  },
  {
    label: 'Resume (PDF)',
    url: RESUME_URL,
    aliases: ['resume', 'résumé', 'cv', 'download resume'],
  },
  {
    label: 'Homelab projects',
    url: '/#projects',
    aliases: ['projects', 'featured projects', 'portfolio', 'homelab'],
  },
  { label: 'Skills', url: '/#Skills', aliases: ['skill', 'technical skills'] },
  { label: 'Recommendations', url: '/#recommendations', aliases: ['testimonials', 'references'] },
  { label: 'Contact', url: '/#contact', aliases: ['contact me', 'get in touch'] },
];
