import { PROJECTS } from './data';
import ProjectDetails from './components/project-details';
import Tag from './components/tag';
import Container from './components/container';

const WorkSection = () => {
  return (
    <Container id="projects">
      <div className="flex flex-col items-center gap-4">
        <h2>
          <Tag label="Projects" />
        </h2>
        <p className="max-w-xl text-center text-lg font-bold md:text-xl">
          Some of the noteworthy projects I have built:
        </p>
      </div>

      {PROJECTS.map((project, index) => (
        <ProjectDetails
          key={project.url}
          {...project}
          layoutType={index % 2 === 0 ? 'default' : 'reverse'}
        />
      ))}
    </Container>
  );
};

export default WorkSection;
