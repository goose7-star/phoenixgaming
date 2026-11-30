import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  interactive?: boolean;
  flush?: boolean;
  sunk?: boolean;
  /** The Cut: chamfered identity card. Use sparingly. */
  cut?: 'md' | 'lg';
  children: ReactNode;
}

export function Card({ as: Tag = 'div', interactive, flush, sunk, cut, className, children, ...rest }: Props) {
  if (cut) {
    return (
      <Tag {...rest} className={['phx-cutframe', cut === 'lg' && 'phx-cutframe--lg', className].filter(Boolean).join(' ')}>
        <div className="phx-cutframe__in">{children}</div>
      </Tag>
    );
  }
  return (
    <Tag
      {...rest}
      className={['phx-card', interactive && 'phx-card--interactive', flush && 'phx-card--flush', sunk && 'phx-card--sunk', className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  );
}
