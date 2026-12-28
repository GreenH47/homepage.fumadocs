import { ArrowRight, GitBranch, HardDrive, Network } from 'lucide-react';
import Link from 'next/link';
import { PROJECTS } from './data';
import ProjectDetails from './components/project-details';
import Container from './components/container';

const featuredNotes = [
  {
    icon: GitBranch,
    topic: 'Docker · GitHub Actions',
    title: 'From 11m 29s to 1m 42s',
    summary:
      'I moved this site’s Docker build to a native ARM64 runner. Next.js standalone output cut the local image from 869 MB to 417 MB.',
    href: '/docs/homelab/linux/faster-secure-arm64-docker-builds',
  },
  {
    icon: HardDrive,
    topic: 'Proxmox · ZFS',
    title: 'Rebuilding a ZFS mirror',
    summary:
      'After a reboot, a drive name pointed to the wrong SSD. I checked the serial numbers before rebuilding the mirror in 26 seconds.',
    href: '/docs/homelab/proxmox/replace-ssd-rebuild-zpool',
  },
  {
    icon: Network,
    topic: 'Windows Server · Active Directory',
    title: 'A second domain controller',
    summary:
      'I promoted a Windows Server 2025 machine in my lab, then checked replication and time synchronisation across both controllers.',
    href: '/docs/homelab/windows-server/join-second-dc',
  },
];

const WorkSection = () => {
  return (
    <Container id="projects" className="bg-fd-secondary/30 pt-8 md:pt-10 lg:pt-12">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <h2 className="text-xl font-bold tracking-tight min-[360px]:text-2xl md:text-3xl">
            Homelab projects
          </h2>
          <Link
            href="/docs"
            prefetch={false}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
          >
            All lab notes
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {featuredNotes.map(({ icon: Icon, topic, title, summary, href }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className="group rounded-xl border border-fd-border bg-fd-card p-5 shadow-sm transition-colors hover:border-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-4 md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0 lg:p-6"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {topic}
                <ArrowRight
                  className="ms-auto size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-balance lg:text-xl">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-fd-muted-foreground lg:text-base">
                {summary}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {PROJECTS.map((project, index) => (
        <ProjectDetails
          key={project.url}
          {...project}
          layoutType={index % 2 === 0 ? 'default' : 'reverse'}
        />
      ))}
    </Container>
  );
};

export default WorkSection;
