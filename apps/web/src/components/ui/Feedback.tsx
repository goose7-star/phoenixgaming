import type { CSSProperties, ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

export function Skeleton({ width, height = 16, circle, style }: { width?: number | string; height?: number | string; circle?: boolean; style?: CSSProperties }) {
  return <span className={['phx-skeleton', circle && 'phx-skeleton--circle'].filter(Boolean).join(' ')} style={{ width: width ?? '100%', height, ...style }} aria-hidden="true" />;
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="phx-stat">
      <span className="phx-stat__value">{value}</span>
      <span className="phx-stat__label">{label}</span>
    </div>
  );
}

export function ProgressBar({ ratio, label, valueText }: { ratio: number; label: string; valueText?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <div className="phx-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={valueText}>
      <div className="phx-progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  level?: 1 | 2 | 3;
  large?: boolean;
  id?: string;
}

export function SectionHeader({ eyebrow, title, subtitle, action, level = 2, large, id }: SectionHeaderProps) {
  const H = `h${level}` as 'h1' | 'h2' | 'h3';
  return (
    <header className={['phx-sechead', large && 'phx-sechead--lg'].filter(Boolean).join(' ')}>
      <div>
        {eyebrow && <span className="phx-eyebrow phx-sechead__eyebrow">{eyebrow}</span>}
        <H className="phx-sechead__title" id={id}>{title}</H>
        {subtitle && <p className="phx-sechead__sub">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div className="phx-alert" role="alert">
      <CircleAlert size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
