import { PhoneCall } from 'lucide-react';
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
  { text: 'Blog', url: '/docs', active: 'nested-url' as const, on: 'nav' as const },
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
export const SUPPORT_SKILLS: TechDetails[] = [
  {
    label: 'Windows',
    description: 'Operating system for desktop PCs and laptops',
    logo: imageUrl('skills-logo/logo-windows.svg'),
    url: 'https://www.learnfree.org/series/windows-basics',
  },
  {
    label: 'Windows Server',
    description: 'Hosts shared files, printers and network services',
    logo: imageUrl('skills-logo/logo-winserver.svg'),
    url: 'https://learn.microsoft.com/en-us/windows-server/get-started/overview',
  },
  {
    label: 'Active Directory',
    description: 'Manages users and computers on a company network',
    logo: imageUrl('skills-logo/logo-active-directory.svg'),
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',
  },
  {
    label: 'Microsoft Entra ID',
    description: 'Controls sign-ins and access to cloud apps',
    logo: imageUrl('skills-logo/logo-entra.svg'),
    url: 'https://www.microsoft.com/en-au/security/business/identity-access/microsoft-entra-id',
  },
  {
    label: 'Microsoft 365',
    description: 'Work apps for email, meetings and shared files',
    logo: imageUrl('skills-logo/logo-m365.svg'),
    url: 'https://www.microsoft.com/en-au/microsoft-365/what-is-microsoft-365',
  },
  {
    label: 'Exchange Online',
    description: 'Hosts business mailboxes and shared calendars',
    logo: imageUrl('skills-logo/logo-exchange.svg'),
    url: 'https://learn.microsoft.com/en-us/office365/servicedescriptions/exchange-online-service-description/exchange-online-service-description',
  },
  {
    label: 'IT ticketing',
    description: 'Tracks support requests from report to resolution',
    logo: imageUrl('skills-logo/logo-ticketing.svg'),
    url: 'https://www.atlassian.com/itsm/service-request-management/it-ticketing-system',
  },
  {
    label: 'RMM',
    description: 'Remote monitoring and management of devices',
    logo: imageUrl('skills-logo/logo-rmm.svg'),
    url: 'https://aws.amazon.com/what-is/remote-monitoring-and-management/',
  },
  {
    label: 'IT documentation',
    description: 'Troubleshooting notes and step-by-step guides',
    logo: imageUrl('skills-logo/logo-documentation.svg'),
    url: 'https://www.atlassian.com/itsm/knowledge-management/what-is-a-knowledge-base',
  },
  {
    label: 'Networking',
    description: 'Connects devices over Wi-Fi, cables and VPNs',
    logo: imageUrl('skills-logo/logo-networking.svg'),
    url: 'https://www.cisco.com/site/us/en/learn/topics/networking/what-is-computer-networking.html',
  },
  {
    label: 'VoIP',
    description: 'Voice over Internet Protocol for business phone calls',
    logo: PhoneCall,
    url: 'https://www.microsoft.com/en-us/microsoft-365/business-insights-ideas/resources/what-is-voip',
  },
  {
    label: 'PC repair',
    description: 'Diagnosing faults and replacing computer parts',
    logo: imageUrl('skills-logo/logo-pc-repair.png'),
    url: 'https://www.ifixit.com/Device/PC_Desktop',
  },
];

export const LAB_AND_WEB_SKILLS: TechDetails[] = [
  {
    label: 'Linux',
    description: 'Open-source operating system for servers and PCs',
    logo: imageUrl('skills-logo/logo-linux.svg'),
    url: 'https://www.redhat.com/en/topics/linux/what-is-linux',
  },
  {
    label: 'Proxmox VE',
    description: 'Runs virtual machines and containers on shared hardware',
    logo: imageUrl('skills-logo/logo-proxmox.svg?v=20261227'),
    invertInDarkMode: true,
    url: 'https://www.proxmox.com/en/products/proxmox-virtual-environment/overview',
  },
  {
    label: 'Docker',
    description: 'Packages apps with the software they need to run',
    logo: imageUrl('skills-logo/logo-docker.svg'),
    url: 'https://docs.docker.com/learn/content/what-is-a-container/',
  },
  {
    label: 'Kubernetes',
    description: 'Manages containers across a group of servers',
    logo: imageUrl('skills-logo/logo-kubernetes.svg'),
    url: 'https://kubernetes.io/docs/concepts/overview/',
  },
  {
    label: 'PostgreSQL',
    description: 'Relational database for storing and querying data',
    logo: imageUrl('logos/icon-postgresql.svg'),
    url: 'https://www.postgresql.org/about/',
  },
  {
    label: 'AWS',
    description: 'Amazon Web Services provides cloud servers and storage',
    logo: imageUrl('skills-logo/logo-aws.svg'),
    invertInDarkMode: true,
    url: 'https://aws.amazon.com/what-is-aws/',
  },
  {
    label: 'n8n',
    description: 'Connects apps to automate repetitive tasks',
    logo: imageUrl('skills-logo/logo-n8n.svg'),
    url: 'https://docs.n8n.io/',
  },
  {
    label: 'Bash',
    description: 'Bourne Again Shell for commands and scripts',
    logo: imageUrl('skills-logo/logo-bash.svg'),
    url: 'https://learn.microsoft.com/en-us/shows/bash-for-beginners/',
  },
  {
    label: 'Python',
    description: 'Programming language for scripts and applications',
    logo: imageUrl('skills-logo/logo-python.svg'),
    url: 'https://www.python.org/about/',
  },
  {
    label: 'Next.js',
    description: 'React framework for building websites and web apps',
    logo: imageUrl('logos/icon-nextjs.svg'),
    url: 'https://nextjs.org/docs',
  },
  {
    label: 'WordPress',
    description: 'Publishes and manages website content',
    logo: imageUrl('skills-logo/logo-wordpress.svg'),
    url: 'https://wordpress.org/about/',
  },
  {
    label: 'Shopify',
    description: 'Runs online stores, payments and orders',
    logo: imageUrl('skills-logo/logo-shopify.svg'),
    url: 'https://www.shopify.com/blog/what-is-shopify',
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
