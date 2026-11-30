import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CircleAlert, Check, Info, X } from 'lucide-react';
import { useT } from '../../lib/i18n';

type Tone = 'success' | 'danger' | 'info';
interface ToastItem { id: number; tone: Tone; message: string }
interface ToastApi { push: (message: string, tone?: Tone) => void }

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const push = useCallback((message: string, tone: Tone = 'info') => {
    const id = nextId.current++;
    setItems((xs) => [...xs.slice(-3), { id, tone, message }]);
    timers.current.set(id, window.setTimeout(() => dismiss(id), 5000));
  }, [dismiss]);

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const api = useMemo(() => ({ push }), [push]);
  const Icon = { success: Check, danger: CircleAlert, info: Info } as const;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="phx-toasts" role="region" aria-label={t('ui.toasts')} aria-live="polite">
        {items.map((item) => {
          const I = Icon[item.tone];
          return (
            <div key={item.id} className={`phx-toast phx-toast--${item.tone}`}>
              <I className="phx-toast__icon" size={18} aria-hidden="true" />
              <span className="phx-toast__msg">{item.message}</span>
              <button type="button" className="phx-iconbtn" style={{ width: 28, height: 28 }} aria-label={t('common.dismiss')} onClick={() => dismiss(item.id)}>
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
