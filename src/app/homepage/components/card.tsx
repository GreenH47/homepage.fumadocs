import type { ComponentProps } from 'react';
import { mergeClasses } from '../utils';

export default function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={mergeClasses(
        'rounded-xl border border-fd-border bg-white shadow-sm dark:bg-fd-card',
        className,
      )}
      {...props}
    />
  );
}
