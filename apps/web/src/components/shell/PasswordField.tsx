import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Field, IconButton } from '../ui';
import { useT } from '../../lib/i18n';

interface Props {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: 'current-password' | 'new-password';
}

export function PasswordField({ label, hint, error, value, onChange, autoComplete }: Props) {
  const t = useT();
  const [shown, setShown] = useState(false);
  return (
    <Field label={label} hint={hint} error={error}>
      {(c) => (
        <div className="phx-control-wrap">
          <input {...c} className="phx-control" type={shown ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} maxLength={128} />
          <IconButton
            className="phx-control-wrap__btn"
            label={shown ? t('auth.hidePassword') : t('auth.showPassword')}
            icon={shown ? <EyeOff size={18} /> : <Eye size={18} />}
            aria-pressed={shown}
            onClick={() => setShown((v) => !v)}
          />
        </div>
      )}
    </Field>
  );
}
