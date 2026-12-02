import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

interface Props {
  icon: IconType;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'neutral' | 'error';
}

export const EmptyState = ({ icon: Icon, title, description, action, tone = 'neutral' }: Props) => (
  <div
    role={tone === 'error' ? 'alert' : undefined}
    className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-line bg-surface px-6 py-16 text-center"
  >
    <div
      className={`mb-5 rounded-full p-5 ${tone === 'error' ? 'bg-red-500/10 text-red-500' : 'bg-brand-soft text-brand'}`}
    >
      <Icon size={40} aria-hidden="true" />
    </div>
    <h2 className="text-xl font-bold text-ink">{title}</h2>
    {description && <p className="mt-2 max-w-md text-muted">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
