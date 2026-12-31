import { ChevronDown } from 'lucide-react';
import { MORE_SKILLS, SUPPORT_SKILLS } from './data';
import type { TechDetails as Skill } from './types';
import Tag from './components/tag';
import TechDetails from './components/tech-details';
import Container from './components/container';

function SkillList({ skills }: { skills: Skill[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-8">
      {skills.map((skill) => (
        <li key={skill.label}>
          <TechDetails {...skill} />
        </li>
      ))}
    </ul>
  );
}

export default function SkillsSection() {
  return (
    <Container id="Skills" className="py-8 md:py-12">
      <div className="space-y-3 text-center">
        <h2><Tag label="Skills" /></h2>
        <p className="text-sm text-balance text-fd-muted-foreground">
          Select a skill to find related notes or its description to open the guide.
        </p>
      </div>
      <SkillList skills={SUPPORT_SKILLS} />
      <details className="group/skills">
        <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-lg px-4 text-sm font-medium hover:bg-fd-accent [&::-webkit-details-marker]:hidden">
          <span className="group-open/skills:hidden">Show more skills</span>
          <span className="hidden group-open/skills:inline">Show fewer skills</span>
          <ChevronDown aria-hidden="true" className="size-4 group-open/skills:rotate-180" />
        </summary>
        <div className="mt-6">
          <SkillList skills={MORE_SKILLS} />
        </div>
      </details>
    </Container>
  );
}
