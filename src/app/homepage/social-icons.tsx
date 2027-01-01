import { socialIcons } from '../layout.config';
import { INTRO, SOCIAL_LINKS } from './data';

export default function SocialIcons() {
  return (
    <ul aria-label={INTRO.socialLinks} className="flex gap-2">
      {SOCIAL_LINKS.map(({ label, url }) => (
        <li key={url}>
          <a
            href={url}
            aria-label={label}
            target={url.startsWith('https:') ? '_blank' : undefined}
            rel="noopener noreferrer"
            className="flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-fd-accent active:bg-fd-muted"
          >
            {socialIcons[label]}
          </a>
        </li>
      ))}
    </ul>
  );
}
