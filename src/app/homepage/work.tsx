import { ArrowRight, KeyRound, Server, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { SearchLink } from '@/app/search-preset';
import { topicSearch } from '@/lib/topics';
import { PROJECTS } from './data';
import ProjectDetails from './components/project-details';
import Container from './components/container';

const featuredNotes = [
  {
    icon: Server,
    topics: ['Proxmox', 'cloud-init'],
    title: 'Automating Ubuntu VM setup',
    summary:
      'Use a Proxmox template to configure SSH keys, networking and package updates on first boot. Check that each new Ubuntu VM is ready to use.',
    href: '/docs/homelab/proxmox/cloud-init',
  },
  {
    icon: ShieldCheck,
    topics: ['Microsoft 365', 'Entra ID'],
    title: 'Securing a Microsoft 365 tenant',
    summary:
      'Check who can use admin tools, block automatic forwarding to external addresses and test sender warnings in Outlook.',
    href: '/docs/M365/m365-tenant-security',
  },
  {
    icon: KeyRound,
    topics: ['Docker', 'PostgreSQL'],
    title: 'Self-hosting Bitwarden Lite',
    summary:
      'Run a password manager on an ARM64 VPS with PostgreSQL on a private Docker network. Automate backups with n8n and test a restore.',
    href: '/docs/homelab/self-hosted/Bitwarden-Lite',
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
          {featuredNotes.map(({ icon: Icon, topics, title, summary, href }) => (
            <article
              key={href}
              className="group relative rounded-xl border border-fd-border bg-fd-card p-5 shadow-sm transition-colors hover:border-emerald-600 md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0 lg:p-6"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-1.5">
                  {topics.map((topic, index) => (
                    <Fragment key={topic}>
                      {index > 0 && <span aria-hidden="true">·</span>}
                      <SearchLink
                        preset={topicSearch(topic)}
                        className="relative z-10 inline-flex min-h-7 items-center rounded-sm underline decoration-current/40 underline-offset-4 hover:decoration-current"
                      >
                        {topic}
                      </SearchLink>
                    </Fragment>
                  ))}
                </div>
                <ArrowRight
                  className="ms-auto size-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-balance lg:text-xl">
                <Link href={href} prefetch={false} className="rounded-sm after:absolute after:inset-0">
                  {title}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-fd-muted-foreground lg:text-base">
                {summary}
              </p>
            </article>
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
