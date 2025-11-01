import { ReactNode } from 'react';
import clsx from 'clsx';

export interface TemplatePreviewProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export const TemplatePreview = ({
  title,
  description,
  actions,
  className,
  children
}: TemplatePreviewProps) => {
  return (
    <section
      className={clsx(
        'flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm',
        className
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description ? (
            <p className="text-sm text-gray-500">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </header>
      <div className="overflow-hidden rounded-lg border border-dashed border-gray-200 bg-gray-50">
        {children}
      </div>
    </section>
  );
};
