import { HTMLAttributes, PropsWithChildren } from 'react';
import clsx from 'clsx';

export type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

export const Card = ({ className, ...props }: CardProps) => {
  return (
    <div
      className={clsx(
        'rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md',
        className
      )}
      {...props}
    />
  );
};
