import { useId } from 'react';

/** Original PHOENIX mark: a chamfered tile holding a rising flame-feather. */
export function BrandMark({ size = 32 }: { size?: number }) {
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--phx-crimson)' }} />
          <stop offset="1" style={{ stopColor: 'var(--phx-ember)' }} />
        </linearGradient>
      </defs>
      <path d="M0 0H22L32 10V32H10L0 22Z" style={{ fill: 'var(--phx-surface-3)' }} />
      <path
        d="M16 5C17.2 11 22.5 13.2 22.5 19.5A6.5 6.5 0 0 1 9.5 19.5C9.5 16.4 11.6 14.6 12.8 11.6C14 13.8 15.2 13.8 15.2 11.8C15.2 9.6 15 7.6 16 5Z"
        fill={`url(#${gid})`}
      />
    </svg>
  );
}
