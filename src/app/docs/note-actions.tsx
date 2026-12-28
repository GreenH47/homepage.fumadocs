import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { MarkdownCopyButton } from 'fumadocs-ui/layouts/docs/page';
import { ChevronDown, ExternalLink, FileText, Github, MessageCircle } from 'lucide-react';
import { DOCS_SOURCE_URL, SITE_URL } from '@/app/homepage/data';

export function NoteActions({ path, url }: { path: string; url: string }) {
  const file = path.split('/').map(encodeURIComponent).join('/');
  const markdownUrl = `/markdown/${file}`;
  const chat = new URLSearchParams({
    prompt: `Read ${new URL(url, SITE_URL).href}. I want to ask questions about it.`,
    hints: 'search',
  });
  // The stock ViewOptionsPopover also offers services blocked on this site.
  const links = [
    { label: 'Open in GitHub', href: `${DOCS_SOURCE_URL}/${file}`, icon: Github },
    { label: 'View as Markdown', href: markdownUrl, icon: FileText },
    { label: 'Open in ChatGPT', href: `https://chatgpt.com/?${chat}`, icon: MessageCircle },
  ];

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <MarkdownCopyButton markdownUrl={markdownUrl} className="min-h-10 sm:min-h-8" />
      <Popover>
        <PopoverTrigger
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className: 'min-h-10 gap-2 sm:min-h-8',
          })}
        >
          Open
          <ChevronDown aria-hidden="true" size={14} />
        </PopoverTrigger>
        <PopoverContent aria-label="Open this note" className="flex flex-col bg-fd-popover">
          {links.map(({ href, label, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 hover:bg-fd-accent focus-visible:bg-fd-accent"
            >
              <Icon aria-hidden="true" size={16} />
              {label}
              <ExternalLink aria-hidden="true" size={14} className="ms-auto text-fd-muted-foreground" />
            </a>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}
