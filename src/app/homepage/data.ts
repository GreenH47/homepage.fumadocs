import type { ExperienceDetails, ProjectDetails, TechDetails, TestimonialDetails } from './types';

// Skill logos. References: https://www.svgrepo.com/vectors/bash/ and https://worldvectorlogo.com/
import activeDirectoryLogo from '@/assets/skills-logo/logo-active-directory.svg';
import awsLogo from '@/assets/skills-logo/logo-aws.svg';
import bashLogo from '@/assets/skills-logo/logo-bash.svg';
import dockerLogo from '@/assets/skills-logo/logo-docker.svg';
import documentationLogo from '@/assets/skills-logo/logo-documentation.svg';
import entraLogo from '@/assets/skills-logo/logo-entra.svg';
import exchangeLogo from '@/assets/skills-logo/logo-exchange.svg';
import kubernetesLogo from '@/assets/skills-logo/logo-kubernetes.svg';
import linuxLogo from '@/assets/skills-logo/logo-linux.svg';
import m365Logo from '@/assets/skills-logo/logo-m365.svg';
import n8nLogo from '@/assets/skills-logo/logo-n8n.svg';
import networkingLogo from '@/assets/skills-logo/logo-networking.svg';
import nextjsLogo from '@/assets/logos/icon-nextjs.svg';
import pcRepairLogo from '@/assets/skills-logo/logo-pc-repair.png';
import postgresqlLogo from '@/assets/logos/icon-postgresql.svg';
import proxmoxLogo from '@/assets/skills-logo/logo-proxmox.svg';
import pythonLogo from '@/assets/skills-logo/logo-python.svg';
import rmmLogo from '@/assets/skills-logo/logo-rmm.svg';
import shopifyLogo from '@/assets/skills-logo/logo-shopify.svg';
import ticketingLogo from '@/assets/skills-logo/logo-ticketing.svg';
import windowsLogo from '@/assets/skills-logo/logo-windows.svg';
import windowsServerLogo from '@/assets/skills-logo/logo-winserver.svg';
import wordpressLogo from '@/assets/skills-logo/logo-wordpress.svg';

// Employer logos
import kingdomTechnologyLogo from '@/assets/work-logo/KingdomTechnology.png';
import ozworldLogo from '@/assets/work-logo/ozworld.jpg';
import ransLogo from '@/assets/work-logo/rans.png';
import swazzyLogo from '@/assets/work-logo/swazzy.png';

// Project and recommendation images
import danielAvatar from '@/assets/reference-logo/daniel-miao.jpg';
import homelabPreview from '@/assets/project/project-proxmox.png';
import jingshengAvatar from '@/assets/reference-logo/jingsheng-chang.jpg';
import rajAvatar from '@/assets/reference-logo/raj-sachdev.jpg';

// Shared site URLs
export const SITE_URL = 'https://greenhuang.com';
export const FAVICON_URL = 'https://s3.greenhuang.com/favicon.ico';
export const OPEN_GRAPH_IMAGE_URL = 'https://s3.greenhuang.com/green-opengraph.png';
export const RESUME_URL = 'https://s3.greenhuang.com/GreenHuang-IT-Support.pdf';
export const GITHUB_URL = 'https://github.com/GreenH47';
export const DOCS_SOURCE_URL = `${GITHUB_URL}/homepage.fumadocs/tree/master/content/docs`;
export const FUMADOCS_URL = 'https://github.com/fuma-nama/fumadocs';

export const HOME_LINKS = [
  { text: 'Blog', url: '/docs', active: 'nested-url' as const },
  { text: 'Resume', url: RESUME_URL },
  { text: 'About', url: '#about' },
  { text: 'Employment', url: '#employment' },
  { text: 'Recommendations', url: '#recommendations' },
];

export const CONTACT_EMAIL = 'inbox@greenhuang.com';
export const EMAIL_URL = `mailto:${CONTACT_EMAIL}`;

// Fumadocs adds GitHub separately through its githubUrl option.
export const CONTACT_LINKS = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/greenhuang/' },
  { label: 'Email', url: EMAIL_URL },
  { label: 'WeChat', url: 'https://s3.greenhuang.com/wechat-card.png' },
] as const;

export const SOCIAL_LINKS = [{ label: 'GitHub', url: GITHUB_URL }, ...CONTACT_LINKS] as const;

export const TECHNOLOGIES: TechDetails[] = [
  // Core Microsoft / IT Support
  {
    label: 'Windows',
    logo: windowsLogo,
    url: 'https://learn.microsoft.com/en-us/windows/',
  },
  {
    label: 'Windows Server',
    logo: windowsServerLogo,
    url: 'https://learn.microsoft.com/en-us/windows-server/',
  },
  {
    label: 'Active Directory',
    logo: activeDirectoryLogo,
    url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',
  },
  {
    label: 'Entra ID',
    logo: entraLogo,
    url: 'https://learn.microsoft.com/en-us/entra/identity/',
  },
  {
    label: 'Microsoft 365',
    logo: m365Logo,
    url: 'https://learn.microsoft.com/en-us/microsoft-365/?view=o365-worldwide',
  },
  {
    label: 'Exchange Online',
    logo: exchangeLogo,
    url: 'https://learn.microsoft.com/en-us/exchange/exchange-online',
  },

  // ITSM / MSP tooling
  {
    label: 'Ticketing',
    logo: ticketingLogo,
    url: 'https://www.atlassian.com/software/jira/service-management/ticketing-software',
  },
  {
    label: 'RMM',
    logo: rmmLogo,
    url: 'https://en.wikipedia.org/wiki/Remote_monitoring_and_management',
  },
  {
    label: 'Documentation',
    logo: documentationLogo,
    url: 'https://www.atlassian.com/software/confluence',
  },
  {
    label: 'n8n',
    logo: n8nLogo,
    url: 'https://docs.n8n.io/',
  },

  // Infrastructure / Cloud
  {
    label: 'Networking',
    logo: networkingLogo,
    url: 'https://learn.microsoft.com/en-us/training/modules/network-fundamentals/',
  },
  {
    label: 'Linux',
    logo: linuxLogo,
    url: 'https://www.linuxfoundation.org/',
  },
  {
    label: 'Proxmox',
    logo: proxmoxLogo,
    url: 'https://www.proxmox.com/en/',
  },
  {
    label: 'Docker',
    logo: dockerLogo,
    url: 'https://docs.docker.com/',
  },
  {
    label: 'Kubernetes',
    logo: kubernetesLogo,
    url: 'https://kubernetes.io/docs/home/',
  },
  {
    label: 'PostgreSQL',
    logo: postgresqlLogo,
    url: 'https://www.postgresql.org/docs/',
  },
  {
    label: 'AWS',
    logo: awsLogo,
    url: 'https://docs.aws.amazon.com/',
  },

  // Scripting
  {
    label: 'Bash',
    logo: bashLogo,
    url: 'https://www.gnu.org/software/bash/',
  },
  {
    label: 'Python',
    logo: pythonLogo,
    url: 'https://docs.python.org/',
  },

  // Web / Platforms
  {
    label: 'Next.js',
    logo: nextjsLogo,
    url: 'https://nextjs.org/docs',
  },
  {
    label: 'WordPress',
    logo: wordpressLogo,
    url: 'https://developer.wordpress.org/',
  },
  {
    label: 'Shopify',
    logo: shopifyLogo,
    url: 'https://shopify.dev/docs',
  },

  // Hardware
  {
    label: 'PC Repair',
    logo: pcRepairLogo,
    url: 'https://www.comptia.org/en/certifications/a/',
  },
];

export const EXPERIENCES: ExperienceDetails[] = [
  {
    logo: swazzyLogo,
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
    logo: kingdomTechnologyLogo,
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
    logo: ransLogo,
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
    logo: ozworldLogo,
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
    previewImage: homelabPreview,
    technologies: ['Proxmox', 'Kubernetes', 'Prometheus', 'Grafana', 'Hardware', 'Jenkins'],
  },
];

export const TESTIMONIALS: TestimonialDetails[] = [
  {
    personName: 'Jingsheng Chang',
    personAvatar: jingshengAvatar,
    link: 'https://www.linkedin.com/in/jingsheng-chang-2216381b4/',
    title: 'Co-founder – CPU Education',
    testimonial:
      'Job well done! I am really impressed. He is very very good at what he does:) I would recommend Green and will rehire in the future for Frontend development.',
  },
  {
    personName: 'Daniel Miao',
    personAvatar: danielAvatar,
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
    personAvatar: rajAvatar,
    link: 'https://www.linkedin.com/in/raj-sachdev-9997b0120/',
    title: 'Business Development Manager – RANS Australia',
    testimonial:
      'During their internship, Shixin consistently demonstrated strong technical skills in web development, ' +
      'UI/UX optimization, and troubleshooting. Their contributions to maintaining and enhancing our ' +
      'website have been both innovative and reliable, positively impacting our online presence.',
  },
];
