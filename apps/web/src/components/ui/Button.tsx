import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

function classes({ variant = 'secondary', size = 'md', block, loading }: Common, extra?: string) {
  return ['phx-btn', `phx-btn--${variant}`, size !== 'md' && `phx-btn--${size}`, block && 'phx-btn--block', loading && 'phx-btn--loading', extra]
    .filter(Boolean)
    .join(' ');
}

function Inner({ icon, loading, children }: Pick<Common, 'icon' | 'loading' | 'children'>) {
  return (
    <>
      <span className="phx-btn__label">
        {icon}
        {children}
      </span>
      {loading && (
        <span className="phx-btn__spin" aria-hidden="true">
          <Spinner />
        </span>
      )}
    </>
  );
}

export type ButtonProps = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>;

export function Button({ variant, size, block, loading, icon, children, className, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={classes({ variant, size, block, loading, children }, className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : rest.onClick}
    >
      <Inner icon={icon} loading={loading}>{children}</Inner>
    </button>
  );
}

export type ButtonLinkProps = Common & Omit<LinkProps, 'children'>;

export function ButtonLink({ variant, size, block, icon, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link {...rest} className={classes({ variant, size, block, children }, className)}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}
