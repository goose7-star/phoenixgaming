import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Check } from 'lucide-react';
import {
  LANGUAGE_CODES, PLATFORMS, PLAY_STYLES, PROFILE_VISIBILITY, REGIONS, updateProfileInputSchema,
  type LanguageCode, type PlatformId, type Profile, type UpdateProfileInput,
} from '@phoenix/shared';
import { Alert, Button, Card, Chip, Input, Select, SectionHeader, Skeleton, Textarea, useToast } from '../components/ui';
import { ApiError } from '../lib/api';
import { useMe, useUpdateProfile } from '../lib/auth';
import { errorText, serverFieldErrors, zodFieldErrors, type FieldErrors } from '../lib/forms';
import { useI18n } from '../lib/i18n';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const MAX_PLATFORMS = 6;
const MAX_LANGUAGES = 8;
const MAX_BIO = 500;

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function SettingsForm({ profile }: { profile: Profile }) {
  const { t, languageName } = useI18n();
  const toast = useToast();
  const update = useUpdateProfile();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [region, setRegion] = useState<string>(profile.region ?? '');
  const [playStyle, setPlayStyle] = useState<string>(profile.playStyle ?? '');
  const [visibility, setVisibility] = useState<string>(profile.visibility);
  const [platforms, setPlatforms] = useState<PlatformId[]>(profile.platforms);
  const [languages, setLanguages] = useState<LanguageCode[]>(profile.languages);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);

  // Only changed fields are sent.
  const diff: UpdateProfileInput = {};
  if (displayName.trim() !== profile.displayName) diff.displayName = displayName;
  if (bio.trim() !== profile.bio) diff.bio = bio;
  if ((region || null) !== profile.region) diff.region = (region || null) as UpdateProfileInput['region'];
  if ((playStyle || null) !== profile.playStyle) diff.playStyle = (playStyle || null) as UpdateProfileInput['playStyle'];
  if (visibility !== profile.visibility) diff.visibility = visibility as UpdateProfileInput['visibility'];
  if (!sameSet(platforms, profile.platforms)) diff.platforms = platforms;
  if (!sameSet(languages, profile.languages)) diff.languages = languages;
  const dirty = Object.keys(diff).length > 0;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (!dirty) return;
    const parsed = updateProfileInputSchema.safeParse(diff);
    if (!parsed.success) {
      const fe = zodFieldErrors(parsed.error, t);
      setErrors(fe);
      if (fe._) setBanner(fe._);
      return;
    }
    setErrors({});
    update.mutate(parsed.data, {
      onSuccess: () => toast.push(t('settings.saved'), 'success'),
      onError: (err) => {
        if (err instanceof ApiError && err.code === 'VALIDATION_FAILED' && Object.keys(err.fieldErrors).length) {
          setErrors(serverFieldErrors(err, t));
          setBanner(t('errors.VALIDATION_FAILED'));
        } else {
          setBanner(errorText(t, err));
        }
      },
    });
  }

  return (
    <form className="phx-settings__form" onSubmit={onSubmit} noValidate>
      {banner && <Alert>{banner}</Alert>}

      <Card as="section" aria-labelledby="set-identity">
        <h2 id="set-identity" className="phx-card__title">{t('settings.sectionIdentity')}</h2>
        <div className="phx-form">
          <Input label={t('profile.displayName')} value={displayName} onChange={(e) => setDisplayName(e.target.value)} error={errors.displayName} maxLength={40} autoComplete="nickname" />
          <Textarea
            label={t('profile.bio')}
            hint={t('profile.bioHint')}
            aside={t('settings.bioCounter', { count: bio.length, max: MAX_BIO })}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            error={errors.bio}
            maxLength={MAX_BIO}
          />
        </div>
      </Card>

      <Card as="section" aria-labelledby="set-play">
        <h2 id="set-play" className="phx-card__title">{t('settings.sectionPlay')}</h2>
        <div className="phx-form">
          <div className="phx-form__row">
            <Select label={t('profile.region')} hint={t('settings.regionHint')} value={region} onChange={(e) => setRegion(e.target.value)} error={errors.region}>
              <option value="">{t('profile.notSet')}</option>
              {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
            <Select label={t('profile.playStyle')} value={playStyle} onChange={(e) => setPlayStyle(e.target.value)} error={errors.playStyle}>
              <option value="">{t('profile.notSet')}</option>
              {PLAY_STYLES.map((s) => <option key={s} value={s}>{t(`profile.playStyleOptions.${s}`)}</option>)}
            </Select>
          </div>

          <fieldset className="phx-fieldset">
            <legend>{t('profile.platforms')} <span className="phx-field__aside">{platforms.length} / {MAX_PLATFORMS}</span></legend>
            <p className="phx-field__hint">{t('settings.platformsHint')}</p>
            <div className="phx-chips">
              {PLATFORMS.map((p) => {
                const on = platforms.includes(p.id);
                return (
                  <Chip key={p.id} pressed={on} disabled={!on && platforms.length >= MAX_PLATFORMS} onClick={() => setPlatforms((l) => toggle(l, p.id))}>
                    {on && <Check size={14} aria-hidden="true" />}{p.name}
                  </Chip>
                );
              })}
            </div>
            {errors.platforms && <p className="phx-field__error">{errors.platforms}</p>}
          </fieldset>

          <fieldset className="phx-fieldset">
            <legend>{t('profile.languages')} <span className="phx-field__aside">{languages.length} / {MAX_LANGUAGES}</span></legend>
            <p className="phx-field__hint">{t('settings.languagesHint')}</p>
            <div className="phx-chips">
              {LANGUAGE_CODES.map((code) => {
                const on = languages.includes(code);
                return (
                  <Chip key={code} pressed={on} disabled={!on && languages.length >= MAX_LANGUAGES} onClick={() => setLanguages((l) => toggle(l, code))}>
                    {on && <Check size={14} aria-hidden="true" />}{languageName(code)}
                  </Chip>
                );
              })}
            </div>
            {errors.languages && <p className="phx-field__error">{errors.languages}</p>}
          </fieldset>
        </div>
      </Card>

      <Card as="section" aria-labelledby="set-privacy">
        <h2 id="set-privacy" className="phx-card__title">{t('settings.sectionPrivacy')}</h2>
        <Select label={t('profile.visibility')} value={visibility} onChange={(e) => setVisibility(e.target.value)} error={errors.visibility}>
          {PROFILE_VISIBILITY.map((v) => <option key={v} value={v}>{t(`profile.visibilityOptions.${v}`)}</option>)}
        </Select>
      </Card>

      <div className="phx-settings__actions">
        <Button type="submit" variant="primary" size="lg" loading={update.isPending} disabled={!dirty}>{update.isPending ? t('common.saving') : t('common.save')}</Button>
        {!dirty && <span className="phx-muted">{t('settings.noChanges')}</span>}
      </div>
    </form>
  );
}

export default function Settings() {
  const { t } = useI18n();
  useDocumentTitle(t('settings.title'));
  const location = useLocation();
  const { data: session, isPending } = useMe();

  if (isPending) {
    return (
      <div aria-busy="true" style={{ display: 'grid', gap: 16 }}>
        <Skeleton width={160} height={32} />
        <Skeleton height={220} />
        <Skeleton height={320} />
      </div>
    );
  }
  if (!session) return <Navigate to="/sign-in" replace state={{ from: location }} />;

  return (
    <div className="phx-settings">
      <SectionHeader
        level={1}
        large
        eyebrow={t('settings.eyebrow')}
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        action={<Link to={`/u/${session.profile.username}`} className="phx-link">{t('settings.backToProfile')}</Link>}
      />
      <SettingsForm profile={session.profile} />
    </div>
  );
}
