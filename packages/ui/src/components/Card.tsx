import { HTMLAttributes, PropsWithChildren } from 'react';
import clsx from 'clsx';

export type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

export const Card = ({ className, ...props }: CardProps) => {
  return (
    <div
      className={clsx(
        'rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg shadow-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-50 dark:shadow-slate-900/50',
        className
      )}
      {...props}
    />
  );
};
