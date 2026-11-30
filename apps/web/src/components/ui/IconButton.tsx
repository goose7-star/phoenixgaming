import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'title' | 'children'> {
  /** Required accessible name; also used as the tooltip. */
  label: string;
  icon: ReactNode;
  solid?: boolean;
  /** Visually and semantically disabled but still focusable so the tooltip can be read. */
  softDisabled?: boolean;
}

export function IconButton({ label, icon, solid, softDisabled, className, onClick, type = 'button', ...rest }: Props) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      title={label}
      aria-disabled={softDisabled || undefined}
      className={['phx-iconbtn', solid && 'phx-iconbtn--solid', className].filter(Boolean).join(' ')}
      onClick={softDisabled ? (e) => e.preventDefault() : onClick}
    >
      <span aria-hidden="true" style={{ display: 'grid' }}>{icon}</span>
    </button>
  );
}
