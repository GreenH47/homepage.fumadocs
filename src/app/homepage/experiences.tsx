import { EXPERIENCES } from './data';
import ExperienceDetails from './components/experience-details';
import Tag from './components/tag';
import Container from './components/container';

const MAX_VISIBLE = 3;

export default function ExperienceSection() {
  const jobs = EXPERIENCES.map((experience) => (
    <ExperienceDetails key={experience.position} {...experience} />
  ));

  return (
    <Container id="employment">
      <div className="flex flex-col items-center gap-4">
        <h2>
          <Tag label="Employment Experience" />
        </h2>
        <p className="max-w-xl text-center text-lg font-bold md:text-xl">
          Here is a quick summary of my most recent EMPLOYMENT experiences:
        </p>
      </div>

      {jobs.slice(0, MAX_VISIBLE)}

      {jobs.length > MAX_VISIBLE && (
        <details className="group">
          <summary className="mx-auto w-fit cursor-pointer rounded-lg px-4 py-2 text-sm font-medium hover:bg-fd-accent">
            <span className="group-open:hidden">See more</span>
            <span className="hidden group-open:inline">See less</span>
          </summary>
          <div className="mt-6 flex flex-col gap-6 md:gap-12">{jobs.slice(MAX_VISIBLE)}</div>
        </details>
      )}
    </Container>
  );
}
