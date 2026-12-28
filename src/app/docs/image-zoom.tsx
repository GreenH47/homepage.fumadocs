'use client';

import dynamic from 'next/dynamic';

// Keep the server-rendered image, but only load the viewer on notes that use it.
export const ImageZoom = dynamic(() =>
  import('fumadocs-ui/components/image-zoom').then((module) => module.ImageZoom),
);

export const Lightbox = dynamic(() =>
  import('fumadocs-ui/components/image-zoom').then((module) => module.Lightbox),
);
