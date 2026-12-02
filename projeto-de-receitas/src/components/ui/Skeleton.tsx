import type { HTMLAttributes } from 'react';

export const Skeleton = ({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={`skeleton ${className}`} aria-hidden="true" {...props} />
);
