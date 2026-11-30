import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { CircleAlert } from 'lucide-react';

export interface ControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Small text at the right of the label, e.g. a character counter. */
  aside?: ReactNode;
  className?: string;
  children: (control: ControlProps) => ReactNode;
}

export function Field({ label, hint, error, aside, className, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy = [hint && hintId, error && errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={['phx-field', className].filter(Boolean).join(' ')}>
      <label className="phx-field__label" htmlFor={id}>
        <span>{label}</span>
        {aside && <span className="phx-field__aside">{aside}</span>}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && <p className="phx-field__hint" id={hintId}>{hint}</p>}
      {error && (
        <p className="phx-field__error" id={errId}>
          <CircleAlert size={14} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

type Shared = { label: string; hint?: string; error?: string; aside?: ReactNode; fieldClassName?: string };

export function Input({ label, hint, error, aside, fieldClassName, className, ...rest }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} error={error} aside={aside} className={fieldClassName}>
      {(c) => <input {...rest} {...c} className={['phx-control', className].filter(Boolean).join(' ')} />}
    </Field>
  );
}

export function Textarea({ label, hint, error, aside, fieldClassName, className, ...rest }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint} error={error} aside={aside} className={fieldClassName}>
      {(c) => <textarea {...rest} {...c} className={['phx-control', className].filter(Boolean).join(' ')} />}
    </Field>
  );
}

export function Select({ label, hint, error, aside, fieldClassName, className, children, ...rest }: Shared & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} hint={hint} error={error} aside={aside} className={fieldClassName}>
      {(c) => (
        <select {...rest} {...c} className={['phx-control', className].filter(Boolean).join(' ')}>
          {children}
        </select>
      )}
    </Field>
  );
}

export function CheckboxField({ label, error, ...rest }: { label: ReactNode; error?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className="phx-check">
      <input {...rest} id={id} type="checkbox" className="phx-check__box" aria-invalid={error ? true : undefined} aria-describedby={error ? errId : undefined} />
      <div className="phx-check__text">
        <label className="phx-check__label" htmlFor={id}>{label}</label>
        {error && (
          <p className="phx-field__error" id={errId}>
            <CircleAlert size={14} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/** Toggle chip: a button with aria-pressed. */
export function Chip({ pressed, children, ...rest }: { pressed: boolean; children: ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return (
    <button {...rest} type="button" className="phx-chip" aria-pressed={pressed}>
      {children}
    </button>
  );
}
