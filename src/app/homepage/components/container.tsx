import type { ComponentProps } from 'react';
import { mergeClasses } from '../utils';

export default function Container({ className, children, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={mergeClasses(
        'w-full scroll-mt-14 border-b border-fd-border py-12 md:py-16 lg:py-20',
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 md:gap-12 md:px-8">
        {children}
      </div>
    </section>
  );
}
