import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Bell, ChevronsLeft, ChevronsRight, Compass, House, IdCard, MessagesSquare, Search, Swords } from 'lucide-react';
import { ButtonLink, IconButton } from '../ui';
import { useT } from '../../lib/i18n';
import { useMe, type Session } from '../../lib/auth';
import { BrandMark } from './BrandMark';
import { AccountMenu } from './AccountMenu';
import { NAV_GROUPS, type NavDef } from './nav';
import { useMediaQuery } from './useMediaQuery';

const STORE_KEY = 'phx.spine.collapsed';

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(STORE_KEY) === '1';
  } catch {
    return false;
  }
}
function writeCollapsed(v: boolean) {
  try {
    localStorage.setItem(STORE_KEY, v ? '1' : '0');
  } catch {
    /* storage unavailable: preference simply isn't persisted */
  }
}

function NavItem({ item, session }: { item: NavDef; session: Session | null }) {
  const t = useT();
  const label = t(item.labelKey);
  const Icon = item.icon;
  const to = item.to?.replace(':me', session?.profile.username ?? '');
  if (to) {
    return (
      <li>
        <NavLink to={to} end={to === '/'} className="phx-nav__item" data-tip={label}>
          <Icon size={20} aria-hidden="true" />
          <span className="phx-nav__label">{label}</span>
        </NavLink>
      </li>
    );
  }
  return (
    <li>
      <span className="phx-nav__item phx-nav__item--soon" aria-disabled="true" data-tip={`${label} · ${t('nav.soon')}`}>
        <Icon size={20} aria-hidden="true" />
        <span className="phx-nav__label">{label}</span>
        <span className="phx-badge phx-badge--soon phx-nav__soon">{t('nav.soon')}</span>
      </span>
    </li>
  );
}

function Spine({ session, collapsed, onToggle, canToggle }: { session: Session | null; collapsed: boolean; onToggle: () => void; canToggle: boolean }) {
  const t = useT();
  return (
    <aside className="phx-spine" aria-label={t('nav.primary')}>
      <Link to="/" className="phx-brand" aria-label={t('nav.brandHome')}>
        <BrandMark size={36} />
        <span className="phx-brand__word">{t('brand.name')}</span>
      </Link>
      <nav className="phx-nav" aria-label={t('nav.primary')}>
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((i) => !i.auth || session);
          if (items.length === 0) return null;
          return (
            <div key={group.id} className="phx-nav__group">
              <p className="phx-nav__heading">{t(group.labelKey)}</p>
              <ul>
                {items.map((item) => (
                  <NavItem key={item.id} item={item} session={session} />
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
      {canToggle && (
        <button type="button" className="phx-spine__toggle" onClick={onToggle} aria-label={collapsed ? t('nav.expand') : t('nav.collapse')} title={collapsed ? t('nav.expand') : t('nav.collapse')}>
          {collapsed ? <ChevronsRight size={18} aria-hidden="true" /> : <ChevronsLeft size={18} aria-hidden="true" />}
          <span className="phx-nav__label">{t('nav.collapse')}</span>
        </button>
      )}
    </aside>
  );
}

function Identity({ session, compact }: { session: Session | null; compact?: boolean }) {
  const t = useT();
  if (session) return <AccountMenu session={session} compact={compact} />;
  return (
    <div className="phx-bar__auth">
      <ButtonLink to="/sign-in" variant="ghost" size="sm">{t('nav.signIn')}</ButtonLink>
      {!compact && <ButtonLink to="/join" variant="primary" size="sm">{t('nav.join')}</ButtonLink>}
    </div>
  );
}

function CommandBar({ session }: { session: Session | null }) {
  const t = useT();
  return (
    <header className="phx-bar">
      <div className="phx-search" title={t('nav.searchSoon')}>
        <Search size={16} aria-hidden="true" />
        <input type="search" disabled placeholder={t('nav.searchSoon')} aria-label={t('nav.search')} />
      </div>
      <div className="phx-bar__right">
        <IconButton softDisabled label={`${t('nav.notifications')} · ${t('nav.soon')}`} icon={<Bell size={18} />} />
        <Identity session={session} />
      </div>
    </header>
  );
}

function MobileBar({ session }: { session: Session | null }) {
  const t = useT();
  return (
    <header className="phx-mbar">
      <Link to="/" className="phx-brand" aria-label={t('nav.brandHome')}>
        <BrandMark size={32} />
        <span className="phx-brand__word">{t('brand.name')}</span>
      </Link>
      <div className="phx-bar__right">
        <IconButton softDisabled label={`${t('nav.search')} · ${t('nav.soon')}`} icon={<Search size={18} />} />
        <IconButton softDisabled label={`${t('nav.notifications')} · ${t('nav.soon')}`} icon={<Bell size={18} />} />
        <Identity session={session} compact />
      </div>
    </header>
  );
}

function Dock({ session }: { session: Session | null }) {
  const t = useT();
  const meTo = session ? `/u/${session.profile.username}` : '/sign-in';
  const soon = (label: string, icon: React.ReactNode) => (
    <li>
      <span className="phx-dock__item phx-dock__item--soon" aria-disabled="true">
        {icon}
        <span>{label}</span>
      </span>
    </li>
  );
  return (
    <nav className="phx-dock" aria-label={t('nav.mobile')}>
      <ul>
        <li>
          <NavLink to="/" end className="phx-dock__item">
            <House size={22} aria-hidden="true" />
            <span>{t('nav.home')}</span>
          </NavLink>
        </li>
        {soon(t('nav.discover'), <Compass size={22} aria-hidden="true" />)}
        {soon(t('nav.squads'), <Swords size={22} aria-hidden="true" />)}
        {soon(t('nav.messages'), <MessagesSquare size={22} aria-hidden="true" />)}
        <li>
          <NavLink to={meTo} className="phx-dock__item">
            <IdCard size={22} aria-hidden="true" />
            <span>{t('nav.me')}</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}

export function AppShell() {
  const t = useT();
  const { data: session } = useMe();
  const isTablet = useMediaQuery('(min-width: 640px) and (max-width: 1023px)');
  const [pref, setPref] = useState(readCollapsed);
  const collapsed = pref || isTablet;
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="phx-shell" data-collapsed={collapsed}>
      <a href="#main" className="phx-skip">{t('nav.skipToContent')}</a>
      <Spine
        session={session ?? null}
        collapsed={collapsed}
        canToggle={!isTablet}
        onToggle={() => {
          setPref((v) => {
            writeCollapsed(!v);
            return !v;
          });
        }}
      />
      <div className="phx-shell__main">
        <CommandBar session={session ?? null} />
        <MobileBar session={session ?? null} />
        <main id="main" className="phx-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <Dock session={session ?? null} />
    </div>
  );
}
