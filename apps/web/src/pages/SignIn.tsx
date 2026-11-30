import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { loginInputSchema } from '@phoenix/shared';
import { AuthPanel } from '../components/shell/AuthPanel';
import { PasswordField } from '../components/shell/PasswordField';
import { Alert, Button, Input } from '../components/ui';
import { ApiError } from '../lib/api';
import { useLogin, useMe } from '../lib/auth';
import { errorText, serverFieldErrors, zodFieldErrors, type FieldErrors } from '../lib/forms';
import { useT } from '../lib/i18n';
import { useDocumentTitle } from '../lib/useDocumentTitle';

function fromPath(state: unknown): string {
  const from = (state as { from?: { pathname?: string; search?: string } } | null)?.from;
  return from?.pathname ? `${from.pathname}${from.search ?? ''}` : '/';
}

export default function SignIn() {
  const t = useT();
  useDocumentTitle(t('auth.signInHeading'));
  const navigate = useNavigate();
  const location = useLocation();
  const from = fromPath(location.state);
  const { data: session } = useMe();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);

  if (session) return <Navigate to={from} replace />;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);
    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error, t, { password: 'password.required' }));
      return;
    }
    setErrors({});
    login.mutate(parsed.data, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (err) => {
        if (err instanceof ApiError && err.code === 'UNAUTHENTICATED') setBanner(t('auth.invalidCredentials'));
        else if (err instanceof ApiError && err.code === 'VALIDATION_FAILED' && Object.keys(err.fieldErrors).length) setErrors(serverFieldErrors(err, t));
        else setBanner(errorText(t, err));
      },
    });
  }

  return (
    <AuthPanel
      title={t('auth.signInTitle')}
      subtitle={t('auth.signInSubtitle')}
      footer={<>{t('auth.noAccount')} <Link to="/join" className="phx-link">{t('nav.join')}</Link></>}
    >
      <form className="phx-form" onSubmit={onSubmit} noValidate>
        {banner && <Alert>{banner}</Alert>}
        <Input label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" inputMode="email" maxLength={254} />
        <PasswordField label={t('auth.password')} value={password} onChange={setPassword} error={errors.password} autoComplete="current-password" />
        <Button type="submit" variant="primary" size="lg" block loading={login.isPending}>{t('auth.submitSignIn')}</Button>
      </form>
    </AuthPanel>
  );
}
