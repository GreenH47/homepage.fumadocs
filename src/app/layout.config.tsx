import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Github, Linkedin, Mail } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { BLOG_LINK, CONTACT_LINKS, FAVICON_URL, GITHUB_URL, HOME_LINKS, SITE_NAME, WECHAT_ICON_URL } from './homepage/data';

export const socialIcons = {
  GitHub: <Github />,
  LinkedIn: <Linkedin />,
  Email: <Mail />,
  WeChat: (
    <Image src={WECHAT_ICON_URL} alt="" width={24} height={24} className="dark:invert" />
  ),
};

export const homeLinks: BaseLayoutProps['links'] = [
  ...HOME_LINKS,
  {
    type: 'icon',
    label: 'GitHub',
    text: 'GitHub',
    icon: socialIcons.GitHub,
    url: GITHUB_URL,
  },
];

export function MobileBlogLink({ className }: { className: string }) {
  return (
    <Link
      href={BLOG_LINK.url}
      prefetch={false}
      className={`ms-3 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium hover:bg-fd-accent ${className}`}
    >
      {BLOG_LINK.text}
    </Link>
  );
}

export const baseOptions: BaseLayoutProps = {
  githubUrl: GITHUB_URL,
  links: CONTACT_LINKS.map(({ label, url }) => ({
    type: 'icon',
    label,
    text: label,
    icon: socialIcons[label],
    url,
  })),
};

export const logo = (
  <Image
    alt={SITE_NAME}
    src={FAVICON_URL}
    width={96}
    height={96}
    unoptimized
    className="hidden h-auto w-20 md:w-24 [.uwu_&]:block"
  />
);
