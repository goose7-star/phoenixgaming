import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'ember' | 'crimson' | 'success' | 'info' | 'soon' | 'level' | 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={['phx-badge', tone !== 'neutral' && `phx-badge--${tone}`, className].filter(Boolean).join(' ')}>{children}</span>;
}
export const Tag = Badge;
