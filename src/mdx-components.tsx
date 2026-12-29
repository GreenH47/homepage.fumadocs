import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { StaticImageData } from 'next/image';
import { ImageZoom, Lightbox } from '@/app/docs/image-zoom';
import { Children, isValidElement, type ComponentProps } from 'react';
import imageSizes from '@/lib/note-image-sizes.json';

const dimensions: Record<string, number[]> = imageSizes;
// The viewer mounts on open. Let the browser defer offscreen originals.
const zoomInProps = { loading: 'lazy', unoptimized: true } as const;

function NoteParagraph({ children, ...props }: ComponentProps<'p'>) {
  // Omit the old date line from rendered course notes. Preserve any byline
  // in the same paragraph and leave the original Markdown intact.
  if (typeof children === 'string' && children.startsWith('Create time:')) {
    const text = children.replace(
      /^Create time: \d{4}-\d{2}-\d{2} +Last update: \d{4}-\d{2}-\d{2}(?:\r?\n|$)/,
      '',
    );
    return text ? <p {...props}>{text}</p> : null;
  }
  const paragraph = <p {...props}>{children}</p>;
  // A Markdown paragraph groups related screenshots. Keep large sets separate
  // so opening one screenshot never mounts a whole course worth of originals.
  const count = Children.toArray(children).filter(
    (child) => isValidElement(child) && child.type === NoteImage,
  ).length;
  return count >= 2 && count <= 5 ? <Lightbox>{paragraph}</Lightbox> : paragraph;
}

type NoteImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src?: ComponentProps<'img'>['src'] | StaticImageData;
};

function NoteImage({ src: image, alt = '', ...props }: NoteImageProps) {
  const local = typeof image === 'object' && 'src' in image;
  const src = local ? image.src : image;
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

  const [width, height] = local ? [image.width, image.height] : dimensions[src] ?? [];
  if (!width || !height) {
    // New screenshots can render before the next size sync.
    return (
      <ImageZoom src={src} alt={alt} zoomInProps={zoomInProps}>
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
    p: NoteParagraph,
    img: NoteImage,
    ...components,
  };
}
