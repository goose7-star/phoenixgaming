import { Inbox, Swords, CalendarClock, TrendingUp } from 'lucide-react';
import { levelProgress } from '@phoenix/shared';
import type { Profile } from '@phoenix/shared';
import { Avatar, Badge, ButtonLink, Card, EmptyState, ProgressBar, SectionHeader, Skeleton, Stat } from '../components/ui';
import { FeatherMotif } from '../components/shell/FeatherMotif';
import { useI18n } from '../lib/i18n';
import { useMe } from '../lib/auth';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const ROADMAP = [
  { phase: 2, key: 'p2', items: ['feed', 'follows'] },
  { phase: 3, key: 'p3', items: ['discover', 'squads', 'communities', 'discussions'] },
  { phase: 4, key: 'p4', items: ['messages'] },
  { phase: 5, key: 'p5', items: ['events'] },
  { phase: 6, key: 'p6', items: ['atelier'] },
] as const;

function Roadmap() {
  const { t } = useI18n();
  return (
    <section className="phx-roadmap" aria-labelledby="roadmap-title">
      <SectionHeader id="roadmap-title" large eyebrow={t('nav.soon')} title={t('home.roadmapTitle')} subtitle={t('home.roadmapBody')} />
      <ol className="phx-roadmap__list">
        {ROADMAP.map((p) => (
          <li key={p.key} className="phx-roadmap__phase">
            <div className="phx-roadmap__label">
              <span className="phx-eyebrow">{t('roadmap.phase', { n: p.phase })}</span>
              <h3>{t(`roadmap.${p.key}.title`)}</h3>
            </div>
            <ul className="phx-roadmap__items">
              {p.items.map((item) => (
                <li key={item} className="phx-roadmap__item">
                  <div>
                    <p className="phx-roadmap__name">{t(`roadmap.${item}.name`)}</p>
                    <p className="phx-roadmap__body">{t(`roadmap.${item}.body`)}</p>
                  </div>
                  <Badge tone="soon">{t('nav.soon')}</Badge>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GuestHome() {
  const { t } = useI18n();
  return (
    <div className="phx-home phx-home--guest">
      <section className="phx-hero" aria-labelledby="hero-title">
        <div className="phx-hero__copy phx-rise">
          <span className="phx-eyebrow">{t('home.heroEyebrow')}</span>
          <h1 id="hero-title" className="phx-hero__title">
            {t('home.heroTitleA')} <span className="phx-hero__accent">{t('home.heroTitleB')}</span>
          </h1>
          <p className="phx-hero__body">{t('home.heroGuestBody')}</p>
          <div className="phx-hero__cta">
            <ButtonLink to="/join" variant="primary" size="lg">{t('nav.join')}</ButtonLink>
            <ButtonLink to="/sign-in" variant="secondary" size="lg">{t('nav.signIn')}</ButtonLink>
          </div>
          <p className="phx-hero__status">{t('home.guestStatus')}</p>
        </div>
        <div className="phx-hero__art" aria-hidden="true">
          <FeatherMotif />
        </div>
      </section>
      <Roadmap />
    </div>
  );
}

function completionOf(p: Profile) {
  const parts = [p.platforms.length > 0, p.region !== null, p.languages.length > 0];
  return parts.filter(Boolean).length / parts.length;
}

function MemberHome({ profile }: { profile: Profile }) {
  const { t, formatNumber } = useI18n();
  const lp = levelProgress(profile.xp);
  const completion = completionOf(profile);

  return (
    <div className="phx-home">
      <header className="phx-home__head phx-rise">
        <span className="phx-eyebrow">{t('home.eyebrow')}</span>
        <h1>{t('home.greeting', { name: profile.displayName })}</h1>
      </header>

      <div className="phx-home__grid">
        <div className="phx-home__col">
          <Card as="section" cut="lg" aria-labelledby="id-title" className="phx-idcard">
            <div className="phx-idcard__body">
              <Avatar name={profile.displayName} src={profile.avatarUrl} size={72} />
              <div className="phx-idcard__who">
                <p className="phx-eyebrow" id="id-title">{t('home.identityTitle')}</p>
                <p className="phx-idcard__name">{profile.displayName}</p>
                <p className="phx-idcard__handle">@{profile.username}</p>
              </div>
              <Stat value={formatNumber(profile.reputation)} label={t('home.reputationLabel')} />
            </div>
            <div className="phx-idcard__xp">
              <div className="phx-idcard__xprow">
                <Badge tone="level">{t('profile.levelBadge', { level: lp.level })}</Badge>
                <span className="phx-idcard__xptext">
                  {lp.needed > 0 ? t('profile.xp', { current: formatNumber(lp.current), needed: formatNumber(lp.needed) }) : t('profile.maxLevel')}
                </span>
              </div>
              <ProgressBar ratio={lp.ratio} label={t('profile.level', { level: lp.level })} />
            </div>
            <div className="phx-idcard__actions">
              <ButtonLink to={`/u/${profile.username}`} variant="secondary" size="sm">{t('home.viewProfile')}</ButtonLink>
              <ButtonLink to="/settings" variant="ghost" size="sm">{t('home.editProfile')}</ButtonLink>
            </div>
          </Card>

          {completion < 1 && (
            <aside className="phx-prompt" aria-label={t('home.completeProfile')}>
              <div className="phx-prompt__text">
                <p className="phx-prompt__title">{t('home.completeProfile')}</p>
                <p className="phx-prompt__body">{t('home.completeProfileBody')}</p>
                <div className="phx-prompt__meter">
                  <ProgressBar ratio={completion} label={t('home.completionLabel')} />
                </div>
              </div>
              <ButtonLink to="/settings" variant="primary" size="sm">{t('home.completeProfile')}</ButtonLink>
            </aside>
          )}

          <section aria-labelledby="feed-title" className="phx-panel">
            <SectionHeader id="feed-title" title={t('home.feedTitle')} />
            <EmptyState icon={<Inbox size={22} />} title={t('home.feedEmptyTitle')} body={t('home.feedEmptyBody')} headingLevel={3} />
          </section>

          <section aria-labelledby="trend-title" className="phx-panel">
            <SectionHeader id="trend-title" title={t('home.trendingTitle')} />
            <EmptyState icon={<TrendingUp size={22} />} title={t('home.trendingEmptyTitle')} body={t('home.trendingEmptyBody')} headingLevel={3} />
          </section>
        </div>

        <aside className="phx-home__rail" aria-label={t('home.contextTitle')}>
          <Card as="section" sunk aria-labelledby="squads-title">
            <SectionHeader id="squads-title" level={2} title={t('home.squadsTitle')} />
            <EmptyState compact icon={<Swords size={20} />} title={t('home.squadsEmptyTitle')} body={t('home.squadsEmptyBody')} headingLevel={3} />
          </Card>
          <Card as="section" sunk aria-labelledby="events-title">
            <SectionHeader id="events-title" level={2} title={t('home.eventsTitle')} />
            <EmptyState compact icon={<CalendarClock size={20} />} title={t('home.eventsEmptyTitle')} body={t('home.eventsEmptyBody')} headingLevel={3} />
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default function Home() {
  const { t } = useI18n();
  const { data: session, isPending } = useMe();
  useDocumentTitle(session ? t('nav.home') : null);

  if (isPending) {
    return (
      <div className="phx-home" aria-busy="true">
        <Skeleton width={180} height={14} />
        <Skeleton width="60%" height={40} style={{ marginTop: 16 }} />
        <Skeleton height={180} style={{ marginTop: 32 }} />
      </div>
    );
  }
  // An unreachable API must still show the public face of the product.
  if (!session) return <GuestHome />;
  return <MemberHome profile={session.profile} />;
}

