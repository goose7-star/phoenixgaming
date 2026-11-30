import type { ReactNode } from 'react';

export type AvatarSize = 24 | 32 | 40 | 56 | 72 | 96 | 128;

function initials(name: string): string {
  const parts = name.trim().split(/[\s_]+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = Array.from(parts[0] ?? '')[0] ?? '?';
  const second = parts.length > 1 ? Array.from(parts[parts.length - 1] ?? '')[0] : '';
  return (first + (second ?? '')).toUpperCase();
}

interface Props {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  /** Slot for Atelier frames (later phases). */
  frame?: ReactNode;
  className?: string;
}

export function Avatar({ name, src, size = 40, frame, className }: Props) {
  return (
    <span className={['phx-avatar', className].filter(Boolean).join(' ')} style={{ ['--size' as string]: `${size}px` }}>
      {src ? <img className="phx-avatar__img" src={src} alt="" /> : <span aria-hidden="true">{initials(name)}</span>}
      {frame && <span className="phx-avatar__frame">{frame}</span>}
    </span>
  );
}
