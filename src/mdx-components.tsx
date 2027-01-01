import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import type { StaticImageData } from 'next/image';
import { ImageZoom, Lightbox } from '@/app/docs/image-zoom';
import { Children, isValidElement, type ComponentProps } from 'react';
import imageSizes from '@/lib/note-image-sizes.json';

const dimensions: Record<string, number[]> = imageSizes;
// The viewer mounts on open. Let the browser defer offscreen originals.
const zoomInProps = { loading: 'lazy', unoptimized: true } as const;

function youtubeEmbedUrl(href: string) {
  const url = URL.parse(href);
  if (!url || !['https:', 'http:'].includes(url.protocol)) return;

  const host = url.hostname.replace(/^(www|m)\./, '');
  const params = url.searchParams;
  let id;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  if (host === 'youtube.com') {
    id = url.pathname === '/watch'
      ? params.get('v')
      : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)$/)?.[1];
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return;

  const player = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
  const start = params.get('t') || params.get('start');
  if (start && /^\d+s?$/.test(start)) player.searchParams.set('start', start.replace(/s$/, ''));
  const list = params.get('list');
  if (list && /^[\w-]+$/.test(list)) {
    player.searchParams.set('list', list);
    const index = params.get('index');
    if (index && /^\d+$/.test(index)) player.searchParams.set('index', index);
  }
  return player.href;
}

function NoteParagraph({ children, ...props }: ComponentProps<'p'>) {
  // A link in its own paragraph doubles as a portable Markdown video block.
  if (isValidElement<ComponentProps<'a'>>(children) && children.props.href) {
    const src = youtubeEmbedUrl(children.props.href);
    if (src) {
      const label = children.props.children;
      return (
        <figure className="my-6">
          <iframe
            className="block aspect-video min-h-[200px] w-full rounded-xl border bg-black"
            src={src}
            title={typeof label === 'string' && label ? label : 'YouTube video'}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
          <figcaption className="mt-2 text-sm leading-relaxed">{children}</figcaption>
        </figure>
      );
    }
  }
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
