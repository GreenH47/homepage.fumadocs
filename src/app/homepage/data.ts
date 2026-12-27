import type { ExperienceDetails, ProjectDetails, TechDetails, TestimonialDetails } from './types';

const S3_URL = 'https://s3.greenhuang.com';

function imageUrl(path: string) {
  return `${S3_URL}/public/images/${path}`;
}

// Supply dimensions so the browser can reserve space before each image loads.
function sizedImage(path: string, width: number, height: number) {
  return { src: imageUrl(path), width, height };
}

// Fixed square thumbnails let next/image generate just 1x and 2x candidates.
function thumbnail(path: string) {
  return sizedImage(path, 96, 96);
}

// Shared site URLs
export const SITE_URL = 'https://greenhuang.com';
export const FAVICON_URL = `${S3_URL}/favicon.ico`;
export const OPEN_GRAPH_IMAGE_URL = `${S3_URL}/green-opengraph.png`;
export const RESUME_URL = `${S3_URL}/GreenHuang-IT-Support.pdf`;
export const GITHUB_URL = 'https://github.com/GreenH47';
export const DOCS_SOURCE_URL = `${GITHUB_URL}/homepage.fumadocs/tree/master/content/docs`;
export const FUMADOCS_URL = 'https://github.com/fuma-nama/fumadocs';

// These files replaced older images at the same CDN paths.
export const HERO_IMAGE = sizedImage('green-full-pose.jpg?v=20261227', 1024, 1536);
export const ABOUT_IMAGE = sizedImage('green-pose.jpg?v=20261227', 1024, 1536);
export const WECHAT_ICON_URL = imageUrl('logos/wechat.svg?v=20261227');

export const HOME_LINKS = [
  { text: 'Blog', url: '/docs', active: 'nested-url' as const },
  { text: 'Resume', url: RESUME_URL },
  { text: 'About', url: '#about' },
  { text: 'Employment', url: '#employment' },
  { text: 'Recommendations', url: '#recommendations' },
];

export const CONTACT_EMAIL = 'inbox@greenhuang.com';
export const EMAIL_URL = `mailto:${CONTACT_EMAIL}`;

// The docs layout adds GitHub separately through its githubUrl option.
export const CONTACT_LINKS = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/greenhuang/' },
  { label: 'Email', url: EMAIL_URL },
  { label: 'WeChat', url: `${S3_URL}/wechat-card.png` },
] as const;

export const SOCIAL_LINKS = [{ label: 'GitHub', url: GITHUB_URL }, ...CONTACT_LINKS] as const;

// Skill logos. References: https://www.svgrepo.com/vectors/bash/ and https://worldvectorlogo.com/
export const TECHNOLOGIES: TechDetails[] = [
  // Core Microsoft / IT Support
  {
    label: 'Windows',
    logo: imageUrl('skills-logo/logo-windows.svg'),
    url: 'https://learn.microsoft.com/en-us/windows/',
  },
  {
    label: 'Windows Server',
    logo: imageUrl('skills-logo/logo-winserver.svg'),
    url: 'https://learn.microsoft.com/en-us/windows-server/',
  },
  {
    label: 'Active Directory',
    logo: imageUrl('skills-logo/logo-active-directory.svg'),
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',
  },
  {
    label: 'Entra ID',
    logo: imageUrl('skills-logo/logo-entra.svg'),
    url: 'https://learn.microsoft.com/en-us/entra/identity/',
  },
  {
    label: 'Microsoft 365',
    logo: imageUrl('skills-logo/logo-m365.svg'),
    url: 'https://learn.microsoft.com/en-us/microsoft-365/?view=o365-worldwide',
  },
  {
    label: 'Exchange Online',
    logo: imageUrl('skills-logo/logo-exchange.svg'),
    url: 'https://learn.microsoft.com/en-us/exchange/exchange-online',
  },

  // ITSM / MSP tooling
  {
    label: 'Ticketing',
    logo: imageUrl('skills-logo/logo-ticketing.svg'),
    url: 'https://www.atlassian.com/software/jira/service-management/ticketing-software',
  },
  {
    label: 'RMM',
    logo: imageUrl('skills-logo/logo-rmm.svg'),
    url: 'https://en.wikipedia.org/wiki/Remote_monitoring_and_management',
  },
  {
    label: 'Documentation',
    logo: imageUrl('skills-logo/logo-documentation.svg'),
    url: 'https://www.atlassian.com/software/confluence',
  },
  {
    label: 'n8n',
    logo: imageUrl('skills-logo/logo-n8n.svg'),
    url: 'https://docs.n8n.io/',
  },

  // Infrastructure / Cloud
  {
    label: 'Networking',
    logo: imageUrl('skills-logo/logo-networking.svg'),
    url: 'https://learn.microsoft.com/en-us/training/modules/network-fundamentals/',
  },
  {
    label: 'Linux',
    logo: imageUrl('skills-logo/logo-linux.svg'),
    url: 'https://www.linuxfoundation.org/',
  },
  {
    label: 'Proxmox',
    logo: imageUrl('skills-logo/logo-proxmox.svg?v=20261227'),
    invertInDarkMode: true,
    url: 'https://www.proxmox.com/en/',
  },
  {
    label: 'Docker',
    logo: imageUrl('skills-logo/logo-docker.svg'),
    url: 'https://docs.docker.com/',
  },
  {
    label: 'Kubernetes',
    logo: imageUrl('skills-logo/logo-kubernetes.svg'),
    url: 'https://kubernetes.io/docs/home/',
  },
  {
    label: 'PostgreSQL',
    logo: imageUrl('logos/icon-postgresql.svg'),
    url: 'https://www.postgresql.org/docs/',
  },
  {
    label: 'AWS',
    logo: imageUrl('skills-logo/logo-aws.svg'),
    invertInDarkMode: true,
    url: 'https://docs.aws.amazon.com/',
  },

  // Scripting
  {
    label: 'Bash',
    logo: imageUrl('skills-logo/logo-bash.svg'),
    url: 'https://www.gnu.org/software/bash/',
  },
  {
    label: 'Python',
    logo: imageUrl('skills-logo/logo-python.svg'),
    url: 'https://docs.python.org/',
  },

  // Web / Platforms
  {
    label: 'Next.js',
    logo: imageUrl('logos/icon-nextjs.svg'),
    url: 'https://nextjs.org/docs',
  },
  {
    label: 'WordPress',
    logo: imageUrl('skills-logo/logo-wordpress.svg'),
    url: 'https://developer.wordpress.org/',
  },
  {
    label: 'Shopify',
    logo: imageUrl('skills-logo/logo-shopify.svg'),
    url: 'https://shopify.dev/docs',
  },

  // Hardware
  {
    label: 'PC Repair',
    logo: imageUrl('skills-logo/logo-pc-repair.png'),
    url: 'https://www.comptia.org/en/certifications/a/',
  },
];

export const EXPERIENCES: ExperienceDetails[] = [
  {
    logo: thumbnail('work-logo/swazzy.png'),
    logoAlt: 'Swazzy Synergy logo',
    position: 'Swazzy Synergy – IT Support Engineer',
    companyUrl: 'https://swazzy.support/',
    startDate: new Date(2025, 7, 14),
    currentlyWorkHere: true,
    summary: [
      'Provide onsite and remote L1/L2 support across client sites. Track SLAs, document fixes and escalate incidents in ServiceNow and Jira.',
      'Manage onboarding, permissions and group policies in Active Directory and Entra ID. Resolve sign-in, email and sync issues across Microsoft 365.',
      'Image and troubleshoot Windows 10 and 11 devices, update drivers and firmware, and support Windows Server and Dell hardware.',
      'Install UniFi equipment, patch network cabinets and troubleshoot Wi-Fi, DNS, DHCP, VPN and NBN connections.',
      'Configure VoIP desk phones and resolve call issues.',
    ],
  },

  {
    logo: thumbnail('work-logo/KingdomTechnology.png'),
    logoAlt: 'Kingdom Technology logo',
    position: 'Kingdom Technology – Front-End Developer Intern',
    companyUrl: 'https://kingdomtechnology.framer.website/',
    startDate: new Date(2025, 4),
    endDate: new Date(2025, 7),
    summary: [
      'Helped startups build MVPs with Next.js and Tailwind CSS, using Strapi to manage content.',
      'Built forms with React Hook Form and validated inputs with Zod.',
      'Integrated third-party services through APIs and webhooks.',
      'Used Supabase for backend services and real-time data updates.',
    ],
  },

  {
    logo: thumbnail('work-logo/rans.png'),
    logoAlt: 'RANS Australia logo',
    position: 'RANS Australia – Website Development and Maintenance Intern',
    companyUrl: 'https://rans.com.au',
    startDate: new Date(2025, 1),
    endDate: new Date(2025, 4),
    summary: [
      'Assisted with Microsoft 365 mailbox migrations, configured Outlook and resolved issues after cutover.',
      'Set up Entra ID accounts, managed access, registered devices and migrated files to OneDrive and SharePoint.',
      'Reimaged Windows 11 devices, installed drivers and updates, and verified each deployment.',
      'Provided onsite and remote support to office and warehouse staff and documented fixes for Windows, Microsoft 365 and network issues.',
    ],
  },

  {
    logo: thumbnail('work-logo/ozworld.jpg'),
    logoAlt: 'Ozworld logo',
    position: 'Ozworld Timber Flooring – Warehouse Assistant',
    companyUrl: 'https://ozworld.com.au',
    startDate: new Date(2024, 3),
    endDate: new Date(2025, 1),
    summary: [
      'Answered customer enquiries about products and resolved issues.',
      'Prepared invoices and weekly budget reports with no discrepancies for a year.',
      'Maintained the company website and monitored daily records.',
      'Managed daily stock movements with forklifts and improved stock accuracy.',
      'Fixed the security camera recorder, repositioned Wi-Fi access points and updated PoE switch firmware to eliminate weekly camera dropouts.',
    ],
  },
];

export const PROJECTS: ProjectDetails[] = [
  {
    name: 'Dell PowerEdge Homelab',
    description:
      'Deployed Proxmox VE on a Dell R740 with a three-node K3s cluster for Jenkins pipelines and monitoring with Prometheus and Grafana. ' +
      'Automated nightly backups to Backblaze B2 with restic and achieved a recovery time objective of under 30 minutes. ' +
      'Configured WireGuard on the router and set up role-based access for remote management.',
    url: 'https://www.linkedin.com/posts/greenhuang_homelab-proxmox-activedirectory-activity-7328042741685202944-O529',
    previewImage: sizedImage('project/project-proxmox.png', 2544, 1401),
    technologies: ['Proxmox', 'Kubernetes', 'Prometheus', 'Grafana', 'Hardware', 'Jenkins'],
  },
];

export const TESTIMONIALS: TestimonialDetails[] = [
  {
    personName: 'Jingsheng Chang',
    personAvatar: thumbnail('reference-logo/jingsheng-chang.jpg'),
    link: 'https://www.linkedin.com/in/jingsheng-chang-2216381b4/',
    title: 'Co-founder – CPU Education',
    testimonial:
      'Job well done! I am really impressed. He is very very good at what he does:) I would recommend Green and will rehire in the future for Frontend development.',
  },
  {
    personName: 'Daniel Miao',
    personAvatar: thumbnail('reference-logo/daniel-miao.jpg'),
    link: 'https://www.linkedin.com/in/daniel-miao-4aa82515a/',
    title: 'Managing Director – Ozworld Timber Flooring',
    testimonial:
      'During this time, Shixin demonstrated excellent organizational skills, ' +
      'a strong work ethic, and an unwavering commitment to safety. ' +
      'They managed customer inquiries efficiently and provided clear product information, ' +
      'contributing significantly to positive customer experiences. ' +
      'Shixin also played a vital role in administrative tasks, ' +
      'including invoicing and budget reporting, and maintained our official website, ' +
      'ensuring that daily records were accurate and up-to-date.',
  },

  {
    personName: 'Raj Sachdev',
    personAvatar: thumbnail('reference-logo/raj-sachdev.jpg'),
    link: 'https://www.linkedin.com/in/raj-sachdev-9997b0120/',
    title: 'Business Development Manager – RANS Australia',
    testimonial:
      'During their internship, Shixin consistently demonstrated strong technical skills in web development, ' +
      'UI/UX optimization, and troubleshooting. Their contributions to maintaining and enhancing our ' +
      'website have been both innovative and reliable, positively impacting our online presence.',
  },
];
