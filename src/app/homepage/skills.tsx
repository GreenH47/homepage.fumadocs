import { TECHNOLOGIES } from './data';
import Tag from './components/tag';
import TechDetails from './components/tech-details';
import Container from './components/container';

const SkillsSection = () => {
  return (
    <Container id="Skills">
      <div className="flex flex-col items-center gap-4">
        <h2>
          <Tag label="Skills" />
        </h2>
        <p className="max-w-xl text-center text-lg font-bold md:text-xl">
          The skills, tools and technologies I am really good at:
        </p>
      </div>

      <div className="grid grid-cols-3 gap-y-4 md:grid-cols-6 md:gap-y-8 lg:grid-cols-8 lg:gap-y-12">
        {TECHNOLOGIES.map((technology) => (
          <TechDetails {...technology} key={technology.label} />
        ))}
      </div>
    </Container>
  );
};

export default SkillsSection;
