import type { ReactNode } from 'react';

interface Props {
  icon: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
  align?: 'start' | 'center';
  compact?: boolean;
  headingLevel?: 1 | 2 | 3 | 4;
}

export function EmptyState({ icon, title, body, action, align = 'start', compact, headingLevel = 3 }: Props) {
  const H = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4';
  return (
    <div className={['phx-empty', align === 'center' && 'phx-empty--center', compact && 'phx-empty--compact'].filter(Boolean).join(' ')}>
      <span className="phx-empty__tile" aria-hidden="true">{icon}</span>
      <H className="phx-empty__title">{title}</H>
      {body && <p className="phx-empty__body">{body}</p>}
      {action && <div className="phx-empty__action">{action}</div>}
    </div>
  );
}
