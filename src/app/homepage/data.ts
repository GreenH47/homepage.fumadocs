import { BookOpen, House, Mail, Monitor, PhoneCall, Tags, WifiOff } from 'lucide-react';
import type { ExperienceDetails, ProjectDetails, TechDetails, TestimonialDetails } from './types';
import { RESUME_URL, S3_URL } from '@/lib/portfolio';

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

// Shared site labels and URLs
export const SITE_NAME = 'Green Huang';
export const SKIP_TO_CONTENT = 'Skip to content';
export const SITE_URL = 'https://greenhuang.com';
export const FAVICON_URL = `${S3_URL}/favicon.ico`;
export const OPEN_GRAPH_IMAGE_URL = `${S3_URL}/green-opengraph.png`;
export const GITHUB_URL = 'https://github.com/GreenH47';
export const REPOSITORY_URL = `${GITHUB_URL}/homepage.fumadocs`;
export const DOCS_SOURCE_URL = `${REPOSITORY_URL}/blob/master/content/docs`;
export const FUMADOCS_URL = 'https://github.com/fuma-nama/fumadocs';

// These files replaced older images at the same CDN paths.
export const HERO_IMAGE = sizedImage('green-full-pose.jpg?v=20261227', 1024, 1536);
export const ABOUT_IMAGE = sizedImage('green-pose.jpg?v=20261227', 1024, 1536);
export const WECHAT_ICON_URL = imageUrl('logos/wechat.svg?v=20261227');

export const BLOG_LINK = { text: 'Blog', url: '/docs', active: 'nested-url', on: 'nav' } as const;
export const HOME_LINKS = [
  BLOG_LINK,
  { text: 'About', url: '#about' },
  { text: 'Employment', url: '#employment' },
  { text: 'Projects', url: '#projects' },
  { text: 'Resume', url: RESUME_URL },
  { text: 'Contact', url: '#contact' },
];

export const FOOTER_TEXT = {
  credit: 'Blog powered by',
  framework: 'Fumadocs',
  built: 'Built',
  version: 'Version',
  commit: 'Commit',
  localChanges: '+ local changes',
  commitTitle: (sha: string) => `View commit ${sha} on GitHub`,
};

// The 404 shortcuts and the homepage skills open the same guides.
const networkNote = '/docs/homelab/networking/office-network-outages-and-wifi';
const restartNote = '/docs/homelab/hardware/workstation-memory-restarts';
const tagDirectory = '/docs/tags';

// 404 page. The order of links and tags here is their display order.
export const NOT_FOUND_PAGE = {
  title: `404 · Page not found | ${SITE_NAME}`,
  status: 'HTTP 404',
  heading: 'Page not found',
  description:
    'The cat swears that cable was already unplugged. Try searching my lab notes for a topic or symptom.',
  image: {
    ...sizedImage('server-cat.svg', 500, 370),
    alt: 'A ginger cat napping on a homelab server beside an unplugged network cable',
  },
  search: {
    action: tagDirectory,
    prompt: 'Search lab notes',
    submitLabel: 'Search',
  },
  navigationLabel: 'Find another page',
  links: [
    { href: '/', label: 'Home', icon: House },
    { href: BLOG_LINK.url, label: 'Lab notes', icon: BookOpen },
    { href: tagDirectory, label: 'Browse tags', icon: Tags },
  ],
  tagsHeading: 'IT fixes for 2 am',
  tags: [
    { label: 'No internet or Wi-Fi', href: networkNote, icon: WifiOff },
    {
      label: 'Missing Outlook email',
      href: '/docs/M365/exchange-mail-delivery-and-replies',
      icon: Mail,
    },
    { label: 'PC keeps restarting', href: restartNote, icon: Monitor },
  ],
};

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
    description: 'Domain sign-in on Windows\u00a011 PCs',
    logo: imageUrl('skills-logo/logo-windows.svg'),
    url: '/docs/homelab/windows-server/windows_lab#join-win-11-to-ad',
  },
  {
    label: 'Microsoft 365',
    description: 'Account access and email security',
    logo: imageUrl('skills-logo/logo-m365.svg'),
    url: '/docs/M365/m365-tenant-security',
  },
  {
    label: 'Active Directory',
    description: 'Reliable sign-in with two domain controllers',
    logo: imageUrl('skills-logo/logo-active-directory.svg'),
    url: '/docs/homelab/windows-server/join-second-dc',
  },
  {
    label: 'Networking',
    description: 'Troubleshooting wired and Wi-Fi outages',
    logo: imageUrl('skills-logo/logo-networking.svg'),
    url: networkNote,
  },
  {
    label: 'Windows Server',
    searchTerm: 'file server',
    description: 'Shared folders and file permissions',
    logo: imageUrl('skills-logo/logo-winserver.svg'),
    url: '/docs/homelab/windows-server/setup-fileserver',
  },
  {
    label: 'Microsoft Entra ID',
    description: 'Single sign-on for Cloudflare Access',
    logo: imageUrl('skills-logo/logo-entra.svg'),
    url: '/docs/homelab/self-hosted/entraid-cloudflare-access',
  },
  {
    label: 'Exchange Online',
    description: 'Mailboxes and delegated access',
    logo: imageUrl('skills-logo/logo-exchange.svg'),
    url: '/docs/M365/setup-m365-tenant#use-powershell-to-create-mailbox-and-grant-access',
  },
  {
    label: 'IT ticketing',
    searchTerm: 'ticketing system',
    description: 'Assigning and closing GLPI support tickets',
    logo: imageUrl('skills-logo/logo-ticketing.svg'),
    url: '/docs/homelab/linux/install-and-setup-GLPI#ticketing-system',
  },
];

export const MORE_SKILLS: TechDetails[] = [
  {
    label: 'RMM',
    searchTerm: 'remote support',
    description: 'Remote support with Atera and Splashtop',
    logo: imageUrl('skills-logo/logo-rmm.svg'),
    url: '/docs/homelab/linux/install-and-setup-GLPI#remote-support-with-atera-and-splashtop',
  },
  {
    label: 'IT documentation',
    searchTerm: 'Fumadocs',
    description: 'Step-by-step fixes and lab guides',
    logo: imageUrl('skills-logo/logo-documentation.svg'),
    url: '/docs',
  },
  {
    label: 'VoIP',
    description: 'Diagnosing missed calls and one-way audio',
    logo: PhoneCall,
    url: '/docs/homelab/networking/teams-and-voip-troubleshooting#the-phone-can-call-out-but-incoming-calls-do-not-ring',
  },
  {
    label: 'PC repair',
    searchTerm: 'Hardware',
    description: 'Testing RAM after random restarts',
    logo: imageUrl('skills-logo/logo-pc-repair.png'),
    url: restartNote,
  },
  {
    label: 'Linux',
    description: 'Remote access with SSH keys',
    logo: imageUrl('skills-logo/logo-linux.svg'),
    url: '/docs/homelab/linux/setup-ssh',
  },
  {
    label: 'Proxmox VE',
    description: 'Automated Ubuntu VM setup with cloud-init',
    logo: imageUrl('skills-logo/logo-proxmox.svg?v=20261227'),
    invertInDarkMode: true,
    url: '/docs/homelab/proxmox/cloud-init',
  },
  {
    label: 'Docker',
    description: 'Self-hosted password storage with Bitwarden Lite',
    logo: imageUrl('skills-logo/logo-docker.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite',
  },
  {
    label: 'Kubernetes',
    description: 'Managing applications across a cluster',
    logo: imageUrl('skills-logo/logo-kubernetes.svg'),
    url: '/docs/certification/K8s/CKA_learning_note',
  },
  {
    label: 'PostgreSQL',
    description: 'Database hosting with Pigsty',
    logo: imageUrl('logos/icon-postgresql.svg'),
    url: '/docs/homelab/postgresql/pigsty-dbaas',
  },
  {
    label: 'AWS',
    description: 'Cloud architecture for the SAA exam',
    logo: imageUrl('skills-logo/logo-aws.svg'),
    invertInDarkMode: true,
    url: '/docs/certification/aws/saa_c03',
  },
  {
    label: 'n8n',
    description: 'Automated Bitwarden backups',
    logo: imageUrl('skills-logo/logo-n8n.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite#n8n-workflow',
  },
  {
    label: 'Bash',
    searchTerm: 'Ubuntu',
    description: 'Ubuntu package and kernel updates',
    logo: imageUrl('skills-logo/logo-bash.svg'),
    url: '/docs/homelab/linux/update-ubuntu',
  },
  {
    label: 'Python',
    searchTerm: 'backup scripts',
    description: 'Database and file backup scripts',
    logo: imageUrl('skills-logo/logo-python.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite#backup-flows',
  },
  {
    label: 'Next.js',
    description: 'Publishing documentation with Fumadocs',
    logo: imageUrl('logos/icon-nextjs.svg'),
    url: '/docs/about/about_site_building',
  },
  {
    label: 'WordPress',
    description: 'Diagnosing failed media uploads',
    logo: imageUrl('skills-logo/logo-wordpress.svg'),
    url: '/docs/homelab/self-hosted/wordpress-upload-temp-storage',
  },
  {
    label: 'Shopify',
    description: 'Online store management',
    logo: imageUrl('skills-logo/logo-shopify.svg'),
  },
];

export const EXPERIENCES: ExperienceDetails[] = [
  {
    logo: thumbnail('work-logo/swazzy.png'),
    logoAlt: 'Swazzy Pty Ltd logo',
    position: 'Swazzy Pty Ltd – IT Support Engineer',
    companyUrl: 'https://swazzy.support/',
    startDate: new Date(2025, 7, 14),
    currentlyWorkHere: true,
    summary: [
      'Provide Level 1 and 2 support across client sites. Track SLAs, document fixes and escalate incidents in ServiceNow and Jira.',
      'Manage Active Directory group policies and Entra ID access. Resolve Microsoft 365 sign-in, mail and sync issues.',
      'Deploy Windows 10 and 11 devices and support Windows Server and Dell hardware.',
      'Install UniFi equipment and troubleshoot Wi-Fi, DNS, DHCP, VPN, NBN and VoIP issues.',
    ],
  },

  {
    logo: thumbnail('work-logo/KingdomTechnology.png'),
    logoAlt: 'Kingdom Technology logo',
    position: 'Kingdom Technology – Front-End Developer Intern',
    companyUrl: 'https://kingdomtechnology.framer.website/',
    startDate: new Date(2025, 4),
    endDate: new Date(2025, 6),
    summary: [
      'Helped startups build MVPs with Next.js, Tailwind CSS and Strapi.',
      'Created forms with React Hook Form and validated inputs with Zod.',
      'Integrated APIs and webhooks and used Supabase for real-time updates.',
    ],
  },

  {
    logo: thumbnail('work-logo/rans.png'),
    logoAlt: 'RANS Australia logo',
    position: 'RANS Australia – IT Support Intern',
    companyUrl: 'https://rans.com.au',
    startDate: new Date(2025, 1),
    endDate: new Date(2025, 4),
    summary: [
      'Helped migrate Microsoft 365 mailboxes and resolved Outlook issues after cutover.',
      'Set up Entra ID accounts, registered devices and moved files to OneDrive and SharePoint.',
      'Reimaged Windows 11 devices and verified drivers and updates.',
      'Supported office and warehouse staff on site and remotely, documenting fixes for Windows, Microsoft 365 and network issues.',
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
    name: 'My Dell PowerEdge R740 homelab',
    description:
      'I built a three-node K3s cluster on Proxmox VE to run Jenkins pipelines and monitor services with Prometheus and Grafana. ' +
      'I manage the lab remotely over WireGuard. Each night, restic backs up the lab to Backblaze B2 with a recovery target of under 30 minutes.',
    url: 'https://www.linkedin.com/posts/greenhuang_homelab-proxmox-activedirectory-activity-7328042741685202944-O529',
    previewImage: sizedImage('project/project-proxmox.png', 2544, 1401),
    technologies: ['Proxmox VE', 'Kubernetes', 'Jenkins', 'WireGuard'],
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
