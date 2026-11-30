import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronDown, IdCard, LogOut, Settings } from 'lucide-react';
import { Avatar, useToast } from '../ui';
import { useT } from '../../lib/i18n';
import { useLogout, type Session } from '../../lib/auth';

export function AccountMenu({ session, compact }: { session: Session; compact?: boolean }) {
  const t = useT();
  const toast = useToast();
  const navigate = useNavigate();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { profile } = session;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function signOut() {
    setOpen(false);
    logout.mutate(undefined, {
      onSettled: () => {
        navigate('/');
        toast.push(t('auth.signedOut'), 'info');
      },
    });
  }

  return (
    <div className="phx-account" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="phx-account__trigger"
        aria-expanded={open}
        aria-controls="phx-account-menu"
        aria-label={t('nav.account')}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar name={profile.displayName} src={profile.avatarUrl} size={32} />
        {!compact && (
          <span className="phx-account__id">
            <span className="phx-account__name">{profile.displayName}</span>
            <span className="phx-account__handle">@{profile.username}</span>
          </span>
        )}
        {!compact && <ChevronDown size={16} aria-hidden="true" />}
      </button>
      {open && (
        <div className="phx-account__menu" id="phx-account-menu">
          <Link to={`/u/${profile.username}`} className="phx-account__item" onClick={() => setOpen(false)}>
            <IdCard size={16} aria-hidden="true" /> {t('nav.viewProfile')}
          </Link>
          <Link to="/settings" className="phx-account__item" onClick={() => setOpen(false)}>
            <Settings size={16} aria-hidden="true" /> {t('nav.settings')}
          </Link>
          <button type="button" className="phx-account__item" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> {t('nav.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
