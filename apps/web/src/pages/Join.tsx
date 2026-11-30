import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { registerInputSchema } from '@phoenix/shared';
import { AuthPanel } from '../components/shell/AuthPanel';
import { PasswordField } from '../components/shell/PasswordField';
import { Alert, Button, CheckboxField, Input } from '../components/ui';
import { ApiError } from '../lib/api';
import { useMe, useRegister } from '../lib/auth';
import { errorText, serverFieldErrors, zodFieldErrors, type FieldErrors } from '../lib/forms';
import { useT } from '../lib/i18n';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export default function Join() {
  const t = useT();
  useDocumentTitle(t('auth.joinHeading'));
  const navigate = useNavigate();
  const { data: session } = useMe();
  const register = useRegister();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);

  if (session) return <Navigate to="/" replace />;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);
    const parsed = registerInputSchema.safeParse({ email, username, password, acceptTerms: accept });
    if (!parsed.success) {
      setErrors(zodFieldErrors(parsed.error, t, { acceptTerms: 'terms.required' }));
      return;
    }
    setErrors({});
    register.mutate(parsed.data, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: (err) => {
        if (err instanceof ApiError) {
          const fields = serverFieldErrors(err, t);
          if ((err.code === 'VALIDATION_FAILED' || err.code === 'CONFLICT') && Object.keys(fields).length) {
            setErrors(fields);
            return;
          }
          if (err.code === 'CONFLICT') {
            setBanner(t('validation.registration.failed'));
            return;
          }
        }
        setBanner(errorText(t, err));
      },
    });
  }

  return (
    <AuthPanel
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={<>{t('auth.haveAccount')} <Link to="/sign-in" className="phx-link">{t('nav.signIn')}</Link></>}
    >
      <form className="phx-form" onSubmit={onSubmit} noValidate>
        {banner && <Alert>{banner}</Alert>}
        <Input label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" inputMode="email" maxLength={254} />
        <Input label={t('auth.username')} hint={t('auth.usernameHint')} value={username} onChange={(e) => setUsername(e.target.value)} error={errors.username} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={24} />
        <PasswordField label={t('auth.password')} hint={t('auth.passwordHint')} value={password} onChange={setPassword} error={errors.password} autoComplete="new-password" />
        <CheckboxField label={t('auth.acceptTerms')} checked={accept} onChange={(e) => setAccept(e.target.checked)} error={errors.acceptTerms} />
        <Button type="submit" variant="primary" size="lg" block loading={register.isPending}>{t('auth.submitRegister')}</Button>
      </form>
    </AuthPanel>
  );
}
