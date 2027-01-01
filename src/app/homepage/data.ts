import {
  BookOpen, Cctv, FolderOpen, House, Mail, MailCheck, Monitor, PhoneCall,
  Printer, Router, Settings2, Shield, ShieldCheck, Store, Tags, Video, WifiOff,
} from 'lucide-react';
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

export const INTRO = {
  role: 'IT Support Engineer',
  greeting: `Hi, I’m ${SITE_NAME}`,
  wave: '👋',
  summary:
    'I review and maintain IT infrastructure for small and medium-sized businesses, from Microsoft 365 and Windows Server to network security. ' +
    'For retailers, I deploy point-of-sale (POS) systems and store networks, then troubleshoot faults remotely to keep checkouts running.',
  portraitAlt: 'Green Huang at his computer with a cat beside him',
  location: 'Melbourne, Australia',
  availability: 'Available for new projects',
  workHistory: 'Work history',
  download: 'Download',
  resume: 'Resume',
  socialLinks: 'Social links',
};

export const HOME_METADATA = {
  title: `${SITE_NAME} | ${INTRO.role} in Melbourne`,
  description:
    'Melbourne IT Support Engineer Green Huang helps small and medium-sized businesses maintain their IT infrastructure and supports retail POS systems and networks.',
};

export const ABOUT = {
  label: 'About me',
  heading: 'From the server room to the checkout',
  portraitAlt: 'Green Huang connecting network cables in a server rack',
  paragraphs: [
    'My IT reviews cover workstations, VoIP phones, CCTV and network security. I also maintain servers, websites and email services, ' +
      'manage access across client sites and support cross-tenant Microsoft 365 mailbox migrations.',
    'I install and configure POS terminals, switches and Wi-Fi access points for retailers. When a PoE switch failed at one store, ' +
      'I helped restore receipt printing with a spare and flagged the faulty switch for replacement.',
    'I troubleshoot remotely with Atera and Splashtop and coordinate on-site work with technicians and cablers. ' +
      'For a missing shared drive, I check the VPN, Active Directory groups, Group Policy and file permissions.',
  ],
  lab: 'In my homelab, I run a three-node Kubernetes cluster on Proxmox and automate deployments with Jenkins. ' +
    'I also rebuilt this site’s Docker pipeline and ',
  result: 'cut build and push time by 85%',
  resultUrl: '/docs/homelab/linux/faster-secure-arm64-docker-builds#where-the-time-went',
  timing: ', from 11m 29s to 1m 42s.',
};

export const EMPLOYMENT_TEXT = {
  heading: 'Employment',
  show: 'Show earlier roles',
  hide: 'Hide earlier roles',
  recommendations: 'Read recommendations',
  present: 'Present',
  unknownDate: 'NA',
};

export const SKILLS_TEXT = {
  heading: 'Skills',
  help: 'Select a name with a search icon to find related notes. Underlined descriptions open guides.',
  show: 'Show more skills',
  hide: 'Show fewer skills',
};

const windowsLab = '/docs/homelab/windows-server/windows_lab';
const callsNote = '/docs/homelab/networking/teams-and-voip-troubleshooting';

// Skill logos. References: https://www.svgrepo.com/vectors/bash/ and https://worldvectorlogo.com/
export const SUPPORT_SKILLS: TechDetails[] = [
  {
    label: 'Windows',
    description: 'Microsoft’s operating system for desktop and laptop PCs',
    logo: imageUrl('skills-logo/logo-windows.svg'),
    url: `${windowsLab}#join-win-11-to-ad`,
  },
  {
    label: 'Microsoft 365',
    description: 'Cloud apps for email, documents and teamwork',
    logo: imageUrl('skills-logo/logo-m365.svg'),
    url: '/docs/M365/m365-tenant-security',
  },
  {
    label: 'Active Directory',
    description: 'Central sign-in and access control for Windows domains',
    logo: imageUrl('skills-logo/logo-active-directory.svg'),
    url: '/docs/homelab/windows-server/join-second-dc',
  },
  {
    label: 'Networking',
    description: 'Connecting devices over Ethernet and Wi-Fi',
    logo: imageUrl('skills-logo/logo-networking.svg'),
    url: networkNote,
  },
  {
    label: 'Windows Server',
    searchTerm: 'file server',
    description: 'An operating system for apps and network services',
    logo: imageUrl('skills-logo/logo-winserver.svg'),
    url: '/docs/homelab/windows-server/setup-fileserver',
  },
  {
    label: 'Microsoft Entra ID',
    description: 'Cloud identity and access management for users and apps',
    logo: imageUrl('skills-logo/logo-entra.svg'),
    url: '/docs/homelab/self-hosted/entraid-cloudflare-access',
  },
  {
    label: 'Exchange Online',
    description: 'Microsoft’s hosted email and calendar service',
    logo: imageUrl('skills-logo/logo-exchange.svg'),
    url: '/docs/M365/setup-m365-tenant#use-powershell-to-create-mailbox-and-grant-access',
  },
  {
    label: 'IT ticketing',
    searchTerm: 'ticketing system',
    description: 'Recording, assigning and tracking support requests',
    logo: imageUrl('skills-logo/logo-ticketing.svg'),
    url: '/docs/homelab/linux/install-and-setup-GLPI#ticketing-system',
  },
];

export const MORE_SKILLS: TechDetails[] = [
  {
    label: 'RMM',
    searchTerm: 'remote support',
    description: 'Remote monitoring and management of IT devices',
    logo: imageUrl('skills-logo/logo-rmm.svg'),
    url: '/docs/homelab/linux/install-and-setup-GLPI#remote-support-with-atera-and-splashtop',
  },
  {
    label: 'IT documentation',
    searchTerm: 'Fumadocs',
    description: 'Keeping records of systems, procedures and fixes',
    logo: imageUrl('skills-logo/logo-documentation.svg'),
    url: '/docs',
  },
  {
    label: 'VoIP',
    description: 'Voice over Internet Protocol for calls over data networks',
    logo: PhoneCall,
    url: `${callsNote}#the-phone-can-call-out-but-incoming-calls-do-not-ring`,
  },
  {
    label: 'PC repair',
    searchTerm: 'Hardware',
    description: 'Finding hardware faults and replacing failed parts',
    logo: imageUrl('skills-logo/logo-pc-repair.png'),
    url: restartNote,
  },
  {
    label: 'Group Policy',
    description: 'Central control of Windows user and computer settings',
    logo: Settings2,
    url: `${windowsLab}#implement-group-policy-objects`,
  },
  {
    label: 'File services',
    searchTerm: 'file share',
    description: 'Shared network storage with permissions for users and groups',
    logo: FolderOpen,
    url: '/docs/homelab/windows-server/windows-file-server-migration',
  },
  {
    label: 'Mailbox migration',
    description: 'Moving email, contacts and calendars between mail systems',
    logo: MailCheck,
    url: '/docs/M365/microsoft-365-mailbox-migration',
  },
  {
    label: 'Microsoft Teams',
    searchTerm: 'Teams',
    description: 'Workplace chat, meetings, calls and screen sharing',
    logo: Video,
    url: `${callsNote}#teams-starts-normally-and-then-sharing-stalls`,
  },
  {
    label: 'VPN',
    description: 'A virtual private network for encrypted remote access',
    logo: ShieldCheck,
    url: '/docs/homelab/self-hosted/WGDashboard#verifying-the-vpn',
  },
  {
    label: 'UniFi',
    description: 'Central management of Wi-Fi and wired networks',
    logo: Router,
    url: `${networkNote}#validate-a-temporary-unifi-mesh-and-the-final-cable`,
  },
  {
    label: 'Network security',
    searchTerm: 'firewall',
    description: 'Protecting networks with firewalls and access controls',
    logo: Shield,
    url: '/docs/homelab/proxmox/OPNsense',
  },
  {
    label: 'POS systems',
    searchTerm: 'POS',
    description: 'Point-of-sale hardware and software for retail checkouts',
    logo: Store,
    url: `${networkNote}#recover-the-wired-devices-first`,
  },
  {
    label: 'Label printers',
    searchTerm: 'label printer',
    description: 'Printing barcodes, stock tags and shipping labels',
    logo: Printer,
    url: '/docs/homelab/hardware/label-printer-skips-labels',
  },
  {
    label: 'CCTV & NVRs',
    description: 'Closed-circuit TV cameras and network video recorders',
    logo: Cctv,
  },
  {
    label: 'Linux',
    description: 'Open-source operating systems for servers and desktops',
    logo: imageUrl('skills-logo/logo-linux.svg'),
    url: '/docs/homelab/linux/setup-ssh',
  },
  {
    label: 'Proxmox VE',
    description: 'A platform for running virtual machines and containers',
    logo: imageUrl('skills-logo/logo-proxmox.svg?v=20261227'),
    invertInDarkMode: true,
    url: '/docs/homelab/proxmox/cloud-init',
  },
  {
    label: 'Docker',
    description: 'Tools for packaging and running apps in containers',
    logo: imageUrl('skills-logo/logo-docker.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite',
  },
  {
    label: 'Kubernetes',
    description: 'Automated deployment and scaling of containerised apps',
    logo: imageUrl('skills-logo/logo-kubernetes.svg'),
    url: '/docs/certification/K8s/CKA_learning_note',
  },
  {
    label: 'PostgreSQL',
    description: 'A relational database for storing and querying structured data',
    logo: imageUrl('logos/icon-postgresql.svg'),
    url: '/docs/homelab/postgresql/pigsty-dbaas',
  },
  {
    label: 'AWS',
    description: 'Amazon Web Services for cloud computing and storage',
    logo: imageUrl('skills-logo/logo-aws.svg'),
    invertInDarkMode: true,
    url: '/docs/certification/aws/saa_c03',
  },
  {
    label: 'n8n',
    description: 'Workflow automation that connects apps and services',
    logo: imageUrl('skills-logo/logo-n8n.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite#n8n-workflow',
  },
  {
    label: 'Bash',
    searchTerm: 'Ubuntu',
    description: 'A command shell for running scripts and automating tasks',
    logo: imageUrl('skills-logo/logo-bash.svg'),
    url: '/docs/homelab/linux/update-ubuntu',
  },
  {
    label: 'Python',
    searchTerm: 'backup scripts',
    description: 'A programming language for automation, data and web apps',
    logo: imageUrl('skills-logo/logo-python.svg'),
    url: '/docs/homelab/self-hosted/Bitwarden-Lite#backup-flows',
  },
  {
    label: 'Next.js',
    description: 'A React framework for building websites and web apps',
    logo: imageUrl('logos/icon-nextjs.svg'),
    url: '/docs/about/about_site_building',
  },
  {
    label: 'WordPress',
    description: 'A content management system for websites and blogs',
    logo: imageUrl('skills-logo/logo-wordpress.svg'),
    url: '/docs/homelab/self-hosted/wordpress-upload-temp-storage',
  },
  {
    label: 'Shopify',
    description: 'An e-commerce platform for online stores and payments',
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
      'Review and maintain IT environments for small and medium-sized businesses, covering endpoints, VoIP, CCTV, servers, websites, email and network security.',
      'Install, configure and test retail POS terminals, receipt printers and UniFi networks. Troubleshoot checkout faults remotely with store staff.',
      'Provide Level 1 and 2 support across client sites. Track SLAs and record fixes and escalations in ServiceNow and Jira.',
      'Onboard and offboard staff in Active Directory and Microsoft Entra ID. Manage shared mailboxes and troubleshoot Microsoft 365 sign-in, mail delivery and Outlook sync.',
      'Check Group Policy and NTFS permissions when mapped drives fail. Help plan file share migrations to Windows Server.',
      'Deploy Windows 10 and 11 PCs and diagnose Dell hardware faults, including random restarts caused by faulty RAM.',
      'Coordinate service recovery during outages and troubleshoot Wi-Fi, DNS, DHCP, VPN and NBN connections.',
      'Investigate Teams screen sharing and incoming VoIP calls. Support Zebra label printers.',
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
      'Prepared Microsoft Entra ID accounts and helped move mailboxes to Microsoft 365. Configured Outlook and resolved access issues after cutover.',
      'Registered devices, moved staff files to OneDrive and SharePoint and helped users access them.',
      'Reimaged Windows 11 PCs, set up user profiles and verified drivers and updates before handover.',
      'Supported office and warehouse staff on site and remotely. Documented fixes for Windows, Microsoft 365 and network issues.',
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
      'Stopped weekly CCTV dropouts by fixing the camera recorder, repositioning Wi-Fi access points and updating PoE switch firmware.',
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
