import { EMPLOYMENT_TEXT, EXPERIENCES } from './data';
import ExperienceDetails from './components/experience-details';
import Tag from './components/tag';
import Container from './components/container';

const MAX_VISIBLE = 3;

export default function ExperienceSection() {
  const jobs = EXPERIENCES.map((experience) => (
    <ExperienceDetails key={experience.position} {...experience} />
  ));

  return (
    <Container id="employment" className="py-8 md:py-10 lg:py-12">
      <h2 className="self-center">
        <Tag label={EMPLOYMENT_TEXT.heading} />
      </h2>

      <div className="flex flex-col gap-5">
        {jobs.slice(0, MAX_VISIBLE)}

        {jobs.length > MAX_VISIBLE && (
          <details className="group">
            <summary className="mx-auto min-h-11 w-fit cursor-pointer rounded-lg px-4 py-3 text-sm font-medium hover:bg-fd-accent">
              <span className="group-open:hidden">{EMPLOYMENT_TEXT.show}</span>
              <span className="hidden group-open:inline">{EMPLOYMENT_TEXT.hide}</span>
            </summary>
            <div className="mt-5 flex flex-col gap-5">{jobs.slice(MAX_VISIBLE)}</div>
          </details>
        )}
        <a
          href="#recommendations"
          className="inline-flex min-h-11 items-center self-center text-sm font-medium underline underline-offset-4"
        >
          {EMPLOYMENT_TEXT.recommendations}
        </a>
      </div>
    </Container>
  );
}
