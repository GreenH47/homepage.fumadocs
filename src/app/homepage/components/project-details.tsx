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
          'flex min-w-0 items-center justify-center border-fd-border p-5 max-md:border-b md:w-1/2 md:p-8',
          layoutType === 'default'
            ? 'md:rounded-l-xl md:border-r'
            : 'md:order-last md:rounded-r-xl md:border-l',
        )}
      >
        <a href={url} target="_blank" rel="noopener noreferrer" className="w-full">
          <Image
            {...previewImage}
            alt={`${name} preview`}
            sizes="(min-width: 1216px) 512px, (min-width: 768px) calc(50vw - 96px), calc(100vw - 72px)"
            className="h-auto w-full rounded-lg shadow-md transition-transform duration-500 motion-safe:md:hover:scale-105"
          />
        </a>
      </div>

      {/* Content */}
      <div
        className={mergeClasses(
          'flex min-w-0 flex-col gap-5 p-5 md:w-1/2 md:p-8',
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
