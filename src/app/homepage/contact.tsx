import { Mail } from 'lucide-react';
import SocialIcons from './social-icons';
import Tag from './components/tag';
import CopyEmailButton from './components/copy-email-button';
import Container from './components/container';
import { CONTACT_EMAIL, EMAIL_URL } from './data';

export default function ContactSection() {
  return (
    <Container id="contact">
      <div className="flex flex-col items-center gap-4">
        <h2>
          <Tag label="Get in touch" />
        </h2>
        <p className="max-w-xl text-center text-lg font-bold md:text-xl">
          What’s next? Feel free to reach out to me if you are looking for an IT support / Network
          Engineer, have a query, or simply want to connect.
        </p>
      </div>

      <address className="flex flex-col items-center gap-6 not-italic md:gap-12">
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2 md:gap-5">
          <Mail className="hidden size-6 min-[380px]:block md:size-8" />
          <a
            href={EMAIL_URL}
            className="text-center text-lg font-bold tracking-[-0.02em] wrap-anywhere hover:underline md:text-4xl"
          >
            {CONTACT_EMAIL}
          </a>
          <CopyEmailButton email={CONTACT_EMAIL} />
        </div>
        <div className="flex flex-col items-center gap-2">
          <p className="text-center text-fd-muted-foreground">
            You may also find me on these platforms!
          </p>
          <SocialIcons />
        </div>
      </address>
    </Container>
  );
}
