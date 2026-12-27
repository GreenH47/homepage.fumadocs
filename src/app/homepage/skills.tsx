import { LAB_AND_WEB_SKILLS, SUPPORT_SKILLS } from './data';
import Tag from './components/tag';
import TechDetails from './components/tech-details';
import Container from './components/container';

const skillGroups = [
  { title: 'IT support and networking', skills: SUPPORT_SKILLS },
  { title: 'Homelab, automation and web development', skills: LAB_AND_WEB_SKILLS },
];

export default function SkillsSection() {
  return (
    <Container id="Skills">
      <h2 className="self-center">
        <Tag label="Skills" />
      </h2>

      {skillGroups.map(({ title, skills }) => (
        <div key={title}>
          <h3 className="mb-6 text-center text-lg font-bold text-balance md:text-xl">{title}</h3>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 md:gap-8 xl:grid-cols-6">
            {skills.map((skill) => (
              <li key={skill.label}>
                <TechDetails {...skill} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Container>
  );
}
