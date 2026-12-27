import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import type { ComponentProps } from 'react';
import imageSizes from '@/lib/note-image-sizes.json';

const dimensions: Record<string, number[]> = imageSizes;
// The viewer also uses next/image. Only fetch the full original when it opens.
const zoomInProps = { loading: 'eager', unoptimized: true } as const;

function NoteImage({ src, alt = '', ...props }: ComponentProps<'img'>) {
  if (typeof src !== 'string') return <img {...props} src={src} alt={alt} />;

  if (src.startsWith('data:image/svg+xml,')) {
    // Inline SVGs already contain the image data and their intrinsic dimensions.
    return (
      <img
        {...props}
        src={src}
        alt={alt}
        width={src.match(/width=['"](\d+)['"]/)?.[1]}
        height={src.match(/height=['"](\d+)['"]/)?.[1]}
        loading="lazy"
        decoding="async"
      />
    );
  }

  const [width, height] = dimensions[src] ?? [];
  if (!width || !height) {
    // New screenshots can render before the next size sync.
    return (
      <ImageZoom src={src} alt={alt}>
        <img {...props} src={src} alt={alt} loading="lazy" decoding="async" />
      </ImageZoom>
    );
  }

  return (
    <ImageZoom
      {...props}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      sizes="auto, (max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 65vw, 818px"
      className="h-auto max-w-full max-md:my-4"
      zoomInProps={zoomInProps}
    />
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    img: NoteImage,
    ...components,
  };
}
