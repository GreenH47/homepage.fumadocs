import Image from 'next/image';
import Link from 'next/link';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight, Unplug } from 'lucide-react';
import { NOT_FOUND_PAGE as page, SITE_NAME, SKIP_TO_CONTENT } from './homepage/data';
import Footer from './homepage/footer';
import { homeLinks, MobileBlogLink } from './layout.config';
import { NoteSearchForm } from './note-search-form';

// The homepage uses local fragment links. On a missing URL they need the root path.
const links = homeLinks?.map((item) =>
  'url' in item && item.url?.startsWith('#') ? { ...item, url: `/${item.url}` } : item,
);

export default function MissingPage() {
  return (
    <>
      <title>{page.title}</title>
      <a
        href="#missing-page"
        className="fixed start-2 top-2 z-50 rounded-lg bg-fd-primary px-4 py-3 text-fd-primary-foreground shadow-lg not-focus-visible:sr-only"
      >
        {SKIP_TO_CONTENT}
      </a>
      <HomeLayout
        nav={{ title: SITE_NAME, children: <MobileBlogLink className="sm:hidden" /> }}
        links={links}
        themeSwitch={{ mode: 'light-dark-system' }}
        searchToggle={{ enabled: false }}
      >
        <section
          id="missing-page"
          tabIndex={-1}
          aria-labelledby="missing-title"
          className="mx-auto flex w-full max-w-5xl flex-1 scroll-mt-16 flex-col justify-center px-5 py-8 sm:px-8 md:py-12"
        >
          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1.1fr_1fr] md:gap-10">
            <div>
              <p className="flex items-center gap-2 font-mono text-sm font-semibold tracking-widest text-emerald-700 dark:text-emerald-400">
                <Unplug className="size-4" aria-hidden="true" /> {page.status}
              </p>
              <h1
                id="missing-title"
                className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl md:text-[clamp(2.5rem,5.75vw,3.75rem)]"
              >
                {page.heading}
              </h1>
              <p className="mt-4 max-w-md leading-relaxed text-pretty text-fd-muted-foreground lg:text-lg">
                {page.description}
              </p>
              <NoteSearchForm {...page.search} />
              <nav
                aria-label={page.navigationLabel}
                className="mt-3 flex flex-wrap gap-x-3 text-sm font-medium min-[375px]:gap-x-5"
              >
                {page.links.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-sm underline-offset-4 hover:underline"
                  >
                    <Icon className="size-4 text-fd-muted-foreground" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <Image
              {...page.image}
              unoptimized
              className="row-start-1 mx-auto h-auto w-52 sm:w-64 md:col-start-2 md:w-full"
            />
          </div>
          <div className="mt-7 border-t pt-6 md:mt-12">
            <h2 className="text-lg font-semibold tracking-tight">{page.tagsHeading}</h2>
            <ul className="mt-2 grid sm:grid-cols-3 sm:gap-6">
              {page.tags.map(({ label, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    className="group flex min-h-12 items-center gap-3 rounded-sm text-sm font-medium underline-offset-4 hover:underline lg:text-base"
                  >
                    <Icon className="size-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    {label}
                    <ArrowRight
                      className="size-4 shrink-0 text-fd-muted-foreground transition-transform max-sm:ms-auto motion-safe:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Footer />
      </HomeLayout>
    </>
  );
}
