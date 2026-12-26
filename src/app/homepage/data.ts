import type { ExperienceDetails, ProjectDetails, TechDetails, TestimonialDetails } from './types';

// Skill logos. References: https://www.svgrepo.com/vectors/bash/ and https://worldvectorlogo.com/
import activeDirectoryLogo from '@/public/images/skills-logo/logo-active-directory.svg';
import awsLogo from '@/public/images/skills-logo/logo-aws.svg';
import bashLogo from '@/public/images/skills-logo/logo-bash.svg';
import dockerLogo from '@/public/images/skills-logo/logo-docker.svg';
import documentationLogo from '@/public/images/skills-logo/logo-documentation.svg';
import entraLogo from '@/public/images/skills-logo/logo-entra.svg';
import exchangeLogo from '@/public/images/skills-logo/logo-exchange.svg';
import kubernetesLogo from '@/public/images/skills-logo/logo-kubernetes.svg';
import linuxLogo from '@/public/images/skills-logo/logo-linux.svg';
import m365Logo from '@/public/images/skills-logo/logo-m365.svg';
import n8nLogo from '@/public/images/skills-logo/logo-n8n.svg';
import networkingLogo from '@/public/images/skills-logo/logo-networking.svg';
import nextjsLogo from '@/public/images/logos/icon-nextjs.svg';
import pcRepairLogo from '@/public/images/skills-logo/logo-pc-repair.png';
import postgresqlLogo from '@/public/images/logos/icon-postgresql.svg';
import proxmoxLogo from '@/public/images/skills-logo/logo-proxmox.svg';
import pythonLogo from '@/public/images/skills-logo/logo-python.svg';
import rmmLogo from '@/public/images/skills-logo/logo-rmm.svg';
import shopifyLogo from '@/public/images/skills-logo/logo-shopify.svg';
import ticketingLogo from '@/public/images/skills-logo/logo-ticketing.svg';
import windowsLogo from '@/public/images/skills-logo/logo-windows.svg';
import windowsServerLogo from '@/public/images/skills-logo/logo-winserver.svg';
import wordpressLogo from '@/public/images/skills-logo/logo-wordpress.svg';

// Employer logos
import kingdomTechnologyLogo from '@/public/images/work-logo/KingdomTechnology.png';
import ozworldLogo from '@/public/images/work-logo/ozworld.jpg';
import ransLogo from '@/public/images/work-logo/rans.png';
import swazzyLogo from '@/public/images/work-logo/swazzy.png';

// Project and recommendation images
import danielAvatar from '@/public/images/reference-logo/daniel-miao.jpg';
import homelabPreview from '@/public/images/project/project-proxmox.png';
import jingshengAvatar from '@/public/images/reference-logo/jingsheng-chang.jpg';
import rajAvatar from '@/public/images/reference-logo/raj-sachdev.jpg';

// Shared site URLs
export const SITE_URL = 'https://greenhuang.com';
export const FAVICON_URL = 'https://s3.greenhuang.com/favicon.ico';
export const OPEN_GRAPH_IMAGE_URL = 'https://s3.greenhuang.com/green-opengraph.png';
export const RESUME_URL = 'https://s3.greenhuang.com/GreenHuang-IT-Support.pdf';
export const GITHUB_URL = 'https://github.com/GreenH47';
export const DOCS_SOURCE_URL = `${GITHUB_URL}/homepage.fumadocs/tree/master/content/docs`;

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

export const FOOTER_LINKS = {
  sagarShah: 'https://github.com/shahsagarm/sagarshah.dev',
  fumadocs: 'https://github.com/fuma-nama/fumadocs',
} as const;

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
    startDate: new Date(2025, 7, 14), // 0-indexed month: 7 = August
    currentlyWorkHere: true,
    summary: [
      'Provide deskside and remote L1/L2 support across multiple client sites, resolving Windows, Microsoft 365, and networking incidents within SLA targets.',
      'Manage user lifecycle in Active Directory and Entra ID: onboarding/offboarding, permissions, group policy updates, and access control.',
      'Support Microsoft 365 services including Outlook, Teams, OneDrive, and SharePoint, troubleshooting mail flow, login, and sync issues.',
      'Deploy and troubleshoot Windows 10/11 endpoints: imaging, driver/firmware updates, hardware diagnostics, and peripheral support.',
      'Install and configure UniFi networking devices; manage patching, structured cabling, and network cabinet organisation.',
      'Investigate and resolve connectivity issues across LAN/Wi-Fi, DNS/DHCP, VPN, routers, and NBN services.',
      'Configure and troubleshoot VoIP desk phones and basic telephony systems.',
      'Assist with server and infrastructure tasks: Windows Server, AD environments, and Dell hardware setup.',
      'Manage tickets using ServiceNow/Jira: prioritisation, documentation, SLA tracking, and escalation.',
      'Communicate with end users and stakeholders to provide clear updates and ensure high-quality customer service.',
    ],
  },

  {
    logo: ransLogo,
    logoAlt: 'Rans logo',
    position: 'RANS Australia - Website Development and Maintenance Intern',
    companyUrl: 'https://rans.com.au',
    startDate: new Date(2025, 1),
    endDate: new Date(2025, 4),
    summary: [
      'Assist in Microsoft 365 migration projects including mailbox cutover, Outlook configuration, and post-migration issue resolution.',
      'Support user onboarding and data migration to OneDrive and SharePoint, ensuring minimal downtime and data integrity.',
      'Reimage and deploy Windows 11 endpoints with driver installation, updates, and post-deployment validation.',
      'Perform basic administration in Entra ID including user account setup, access management, and device registration.',
      'Troubleshoot common end-user issues across Windows OS, Microsoft 365 applications, and network connectivity.',
      'Provide onsite and remote support to office and warehouse users, ensuring timely issue resolution.',
      'Document support activities and solutions in internal systems to improve knowledge sharing and consistency.',
    ],
  },

  {
    logo: kingdomTechnologyLogo,
    logoAlt: 'Kingdom Technology logo',
    position: 'Kingdom Technology - Front-End Developer Intern',
    companyUrl: 'https://kingdomtechnology.framer.website/',
    startDate: new Date(2025, 4),
    endDate: new Date(2025, 7),
    summary: [
      'Collaborating on building MVPs for startups using Next.js, Tailwind CSS Integrating Strapi CMS for dynamic content management.',
      'Implementing complex forms with React Hook Form and Zod for robust validation.\n',
      'Working with webhooks and API integrations to enhance application functionality.\n',
      'Utilising Supabase for backend services and real-time data handling\n',
    ],
  },

  {
    logo: ozworldLogo,
    logoAlt: 'Ozworld logo',
    position: 'Ozworld Timber Flooring - Warehouse Assistant',
    companyUrl: 'https://ozworld.com.au',
    startDate: new Date(2024, 3),
    endDate: new Date(2025, 1),
    summary: [
      'Managed customer inquiries, providing information on products and resolving issues',
      'Prepared invoices and weekly budget reports, ensuring zero discrepancies across one year. ',
      'Maintained and updated the official website (ozworld.com.au) and monitored daily records.',
      'Managed daily stock movements with forklifts; improved stock accuracy' +
        'Fixed security-camera DVR and stabilised warehouse Wi-Fi by repositioning APs and upgrading POE switch firmware—eliminating weekly camera dropouts.',
    ],
  },
];

export const PROJECTS: ProjectDetails[] = [
  {
    name: 'Dell PowerEdge Homelab',
    description:
      'Deployed Proxmox VE on a Dell R740 hosting a three-node k3s Kubernetes cluster ' +
      'for continuous-integration pipelines (Jenkins) and full-stack monitoring ' +
      '(Prometheus + Grafana). Automated nightly backups to backblaze B2 with Restic; ' +
      'achieved <30 min RTO. Implemented WireGuard VPN in router and role-based access ' +
      'for secure remote management.\n',
    url: 'https://www.linkedin.com/posts/greenhuang_homelab-proxmox-activedirectory-activity-7328042741685202944-O529',
    previewImage: homelabPreview,
    technologies: ['Proxmox', 'Kubernetes', 'Prometheus', 'Grafana', 'Hardware', 'Jenkins'],
  },
];

export const TESTIMONIALS: TestimonialDetails[] = [
  {
    personName: 'jingsheng-chang',
    personAvatar: jingshengAvatar,
    link: 'https://www.linkedin.com/in/jingsheng-chang-2216381b4/',
    title: 'CoFounder - cpu-education',
    testimonial:
      'Job well done! I am really impressed. He is very very good at what he does:) I would recommend Green and will rehire in the future for Frontend development.',
  },
  {
    personName: 'Daniel Miao',
    personAvatar: danielAvatar,
    link: 'https://www.linkedin.com/in/daniel-miao-4aa82515a/',
    title: 'Managing Director - Ozworld Timber Flooring',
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
    personName: 'raj-sachdev',
    personAvatar: rajAvatar,
    link: 'https://www.linkedin.com/in/raj-sachdev-9997b0120/',
    title: 'Business Development Manager - RANS Australia',
    testimonial:
      'During their internship, Shixin consistently demonstrated strong technical skills in web development, ' +
      'UI/UX optimization, and troubleshooting. Their contributions to maintaining and enhancing our ' +
      'website have been both innovative and reliable, positively impacting our online presence.',
  },
];
