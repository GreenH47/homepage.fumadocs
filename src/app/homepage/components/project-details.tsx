import Image from 'next/image';
import { ExternalLink } from 'lucide-react';

import type { ProjectDetails as ProjectDetailsType } from '../types';
import { mergeClasses } from '../utils';
import Tag from './tag';
import Card from './card';

type ProjectDetailsProps = ProjectDetailsType & {
  layoutType: 'default' | 'reverse';
};

const ProjectDetails = ({
  name,
  description,
  technologies,
  url,
  previewImage,
  layoutType = 'default',
}: ProjectDetailsProps) => {
  return (
    <Card className="mx-auto flex w-full max-w-6xl flex-col md:flex-row">
      {/* Image */}
      <div
        className={mergeClasses(
          'flex items-center justify-center border-gray-100 p-8 max-md:rounded-t-xl md:w-1/2 lg:p-12',
          layoutType === 'default'
            ? 'md:rounded-l-xl md:border-r'
            : 'md:order-last md:rounded-r-xl md:border-l',
        )}
      >
        <a href={url} target="_blank" rel="noopener noreferrer">
          <Image
            src={previewImage}
            alt={`${name} preview`}
            sizes="(min-width: 1280px) 480px, (min-width: 768px) 45vw, 90vw"
            className="rounded-xl shadow-lg transition-transform duration-500 md:hover:scale-105"
            style={{ objectFit: 'cover' }}
          />
        </a>
      </div>

      {/* Content */}
      <div
        className={mergeClasses(
          'flex flex-col gap-6 p-8 md:w-1/2 lg:p-12',
          layoutType === 'default' ? '' : 'md:order-first',
        )}
      >
        <h3 className="text-lg font-semibold md:text-xl">{name}</h3>
        <p className="text-fd-muted-foreground">{description}</p>
        <div className="flex flex-wrap gap-2">
          {technologies.map((technology) => (
            <Tag key={technology} label={technology} />
          ))}
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${name}`}
          className="self-start rounded-lg p-1.5 text-fd-muted-foreground hover:bg-fd-accent"
        >
          <ExternalLink />
        </a>
      </div>
    </Card>
  );
};

export default ProjectDetails;
