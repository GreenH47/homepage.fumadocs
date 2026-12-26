import type { ComponentProps } from 'react';
import { mergeClasses } from '../utils';

export default function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={mergeClasses('rounded-xl shadow-md', className)} {...props} />;
}
