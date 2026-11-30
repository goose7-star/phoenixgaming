import { useState } from 'react';
import { useParams } from 'react-router';
import { Activity, Lock, Pencil, SearchX, Trophy, TriangleAlert, Users } from 'lucide-react';
import { levelProgress, PLATFORMS, REGIONS, type Profile as ProfileData, type ProfileStub } from '@phoenix/shared';
import { Avatar, Badge, Button, ButtonLink, Card, EmptyState, ProgressBar, Skeleton, Stat, Tabs, panelId, tabId, type TabItem } from '../components/ui';
import { HeatBanner } from '../components/shell/HeatBanner';
import { ApiError } from '../lib/api';
import { isRestricted, useProfile } from '../lib/auth';
import { useI18n } from '../lib/i18n';
import { useDocumentTitle } from '../lib/useDocumentTitle';

function ProfileSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton height={200} style={{ borderRadius: 'var(--phx-r-lg)' }} />
      <div className="phx-profile__sk">
        <Skeleton circle width={96} height={96} />
        <div style={{ flex: 1, display: 'grid', gap: 10 }}>
          <Skeleton width="40%" height={28} />
          <Skeleton width="20%" height={14} />
          <Skeleton width="60%" height={8} />
        </div>
      </div>
    </div>
  );
}

function Restricted({ profile }: { profile: ProfileStub }) {
  const { t } = useI18n();
  return (
    <div className="phx-profile">
      <HeatBanner seed={profile.username} label={t('profile.bannerLabel')} />
      <Card cut="lg" className="phx-profile__card">
        <div className="phx-profile__head">
          <Avatar name={profile.displayName ?? profile.username} src={profile.avatarUrl} size={96} />
          <div className="phx-profile__who">
            <h1 className="phx-profile__name">{profile.displayName ?? profile.username}</h1>
            <p className="phx-profile__handle">@{profile.username}</p>
          </div>
        </div>
      </Card>
      <EmptyState align="center" headingLevel={2} icon={<Lock size={22} />} title={t('profile.restrictedTitle')} body={t('profile.restrictedBody', { username: profile.username })} />
    </div>
  );
}

function Overview({ profile }: { profile: ProfileData }) {
  const { t, formatDate, formatNumber, languageName } = useI18n();
  const lp = levelProgress(profile.xp);
  const region = REGIONS.find((r) => r.id === profile.region)?.name;
  const platformName = (id: string) => PLATFORMS.find((p) => p.id === id)?.name ?? id;
  return (
    <div className="phx-profile__overview">
      <Card as="section" aria-labelledby="about-title">
        <h2 id="about-title" className="phx-card__title">{t('profile.aboutTitle')}</h2>
        <p className={profile.bio ? 'phx-profile__bio' : 'phx-profile__bio phx-muted'}>{profile.bio || t('profile.noBio')}</p>
        <dl className="phx-dl">
          <div>
            <dt>{t('profile.platforms')}</dt>
            <dd>
              {profile.platforms.length ? (
                <ul className="phx-taglist">
                  {profile.platforms.map((p) => <li key={p}><Badge>{platformName(p)}</Badge></li>)}
                </ul>
              ) : <span className="phx-muted">{t('profile.noPlatforms')}</span>}
            </dd>
          </div>
          <div>
            <dt>{t('profile.region')}</dt>
            <dd>{region ?? <span className="phx-muted">{t('profile.notSet')}</span>}</dd>
          </div>
          <div>
            <dt>{t('profile.languages')}</dt>
            <dd>
              {profile.languages.length ? (
                <ul className="phx-taglist">
                  {profile.languages.map((l) => <li key={l}><Badge>{languageName(l)}</Badge></li>)}
                </ul>
              ) : <span className="phx-muted">{t('profile.noLanguages')}</span>}
            </dd>
          </div>
          <div>
            <dt>{t('profile.playStyle')}</dt>
            <dd>{profile.playStyle ? t(`profile.playStyleOptions.${profile.playStyle}`) : <span className="phx-muted">{t('profile.notSet')}</span>}</dd>
          </div>
          {profile.isSelf && (
            <div>
              <dt>{t('profile.visibility')}</dt>
              <dd>{t(`profile.visibilityShort.${profile.visibility}`)}</dd>
            </div>
          )}
        </dl>
      </Card>
      <Card as="aside" sunk className="phx-profile__side" aria-label={t('profile.level', { level: lp.level })}>
        <Stat value={formatNumber(profile.reputation)} label={t('profile.reputation')} />
        <div className="phx-profile__xp">
          <div className="phx-profile__xprow">
            <span className="phx-profile__lvl">{t('profile.level', { level: lp.level })}</span>
            <span className="phx-muted">{lp.needed > 0 ? t('profile.xp', { current: formatNumber(lp.current), needed: formatNumber(lp.needed) }) : t('profile.maxLevel')}</span>
          </div>
          <ProgressBar ratio={lp.ratio} label={t('profile.level', { level: lp.level })} />
          {lp.needed > 0 && <p className="phx-muted phx-profile__next">{t('profile.xpToNext', { needed: formatNumber(lp.needed - lp.current), next: lp.level + 1 })}</p>}
        </div>
        <p className="phx-muted">{t('profile.joined', { date: formatDate(profile.joinedAt) })}</p>
      </Card>
    </div>
  );
}

function Full({ profile }: { profile: ProfileData }) {
  const { t, formatNumber, formatDate } = useI18n();
  const [tab, setTab] = useState('overview');
  const lp = levelProgress(profile.xp);
  const tabs: TabItem[] = [
    { id: 'overview', label: t('profile.tabs.overview') },
    { id: 'activity', label: t('profile.tabs.activity') },
    { id: 'achievements', label: t('profile.tabs.achievements') },
    { id: 'teams', label: t('profile.tabs.teams') },
  ];
  const base = 'profile';
  const empty = {
    activity: { icon: <Activity size={22} />, title: t('profile.activityTitle'), body: t('profile.activityEmpty') },
    achievements: { icon: <Trophy size={22} />, title: t('profile.achievementsTitle'), body: t('profile.achievementsEmpty') },
    teams: { icon: <Users size={22} />, title: t('profile.teamsTitle'), body: t('profile.teamsEmpty') },
  } as const;

  return (
    <div className="phx-profile">
      <HeatBanner seed={profile.username} label={t('profile.bannerLabel')} />
      <Card cut="lg" className="phx-profile__card">
        <div className="phx-profile__head">
          <Avatar name={profile.displayName} src={profile.avatarUrl} size={128} className="phx-profile__avatar" />
          <div className="phx-profile__who">
            <p className="phx-eyebrow">{t('profile.idCardLabel')}</p>
            <h1 className="phx-profile__name">{profile.displayName}</h1>
            <p className="phx-profile__handle">@{profile.username}</p>
            <div className="phx-profile__lvlrow">
              <Badge tone="level">{t('profile.levelBadge', { level: lp.level })}</Badge>
              <span className="phx-muted">{t('profile.joined', { date: formatDate(profile.joinedAt) })}</span>
            </div>
            <div className="phx-profile__bar">
              <ProgressBar ratio={lp.ratio} label={t('profile.level', { level: lp.level })} />
              <span className="phx-muted phx-profile__xptext">{lp.needed > 0 ? t('profile.xp', { current: formatNumber(lp.current), needed: formatNumber(lp.needed) }) : t('profile.maxLevel')}</span>
            </div>
          </div>
          <div className="phx-profile__aside">
            <Stat value={formatNumber(profile.reputation)} label={t('profile.reputation')} />
            {profile.isSelf && (
              <ButtonLink to="/settings" variant="secondary" size="sm" icon={<Pencil size={14} aria-hidden="true" />}>{t('profile.editAction')}</ButtonLink>
            )}
          </div>
        </div>
      </Card>

      <div className="phx-profile__tabs">
        <Tabs base={base} label={t('profile.tabsLabel')} tabs={tabs} value={tab} onChange={setTab} />
        {tabs.map((tb) => (
          <div key={tb.id} role="tabpanel" id={panelId(base, tb.id)} aria-labelledby={tabId(base, tb.id)} hidden={tab !== tb.id} tabIndex={0} className="phx-profile__panel">
            {tab === tb.id && (tb.id === 'overview' ? <Overview profile={profile} /> : (
              <EmptyState headingLevel={2} {...empty[tb.id as keyof typeof empty]} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Profile() {
  const { username = '' } = useParams();
  const { t } = useI18n();
  const query = useProfile(username);
  useDocumentTitle(query.data ? `${query.data.displayName ?? query.data.username} (@${query.data.username})` : `@${username}`);

  if (query.isPending) return <ProfileSkeleton />;

  if (query.isError) {
    if (query.error instanceof ApiError && query.error.code === 'NOT_FOUND') {
      return <EmptyState align="center" headingLevel={1} icon={<SearchX size={22} />} title={t('common.notFoundTitle')} body={t('profile.notFound')} action={<ButtonLink to="/" variant="secondary">{t('common.goHome')}</ButtonLink>} />;
    }
    return (
      <EmptyState
        align="center"
        headingLevel={1}
        icon={<TriangleAlert size={22} />}
        title={t('profile.errorTitle')}
        body={query.error instanceof ApiError ? t(`errors.${query.error.code}`) : t('common.unknownError')}
        action={<Button variant="secondary" loading={query.isFetching} onClick={() => void query.refetch()}>{t('common.retry')}</Button>}
      />
    );
  }

  return isRestricted(query.data) ? <Restricted profile={query.data} /> : <Full profile={query.data} />;
}
