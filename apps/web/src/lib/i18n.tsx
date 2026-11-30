import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { translate, type MessageKey } from '@phoenix/shared/i18n';
import type { SupportedLocale } from '@phoenix/shared';

type Params = Record<string, string | number>;
export type TFn = (key: MessageKey | (string & {}), params?: Params) => string;

interface I18n {
  locale: SupportedLocale;
  t: TFn;
  formatDate: (iso: string | Date, opts?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (n: number, opts?: Intl.NumberFormatOptions) => string;
  languageName: (code: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale = 'en', children }: { locale?: SupportedLocale; children: ReactNode }) {
  const value = useMemo<I18n>(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale], { type: 'language' });
    } catch {
      names = null;
    }
    return {
      locale,
      t: (key, params) => translate(locale, key, params),
      formatDate: (iso, opts = { year: 'numeric', month: 'long', day: 'numeric' }) => {
        const d = iso instanceof Date ? iso : new Date(iso);
        return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat(locale, opts).format(d);
      },
      formatNumber: (n, opts) => new Intl.NumberFormat(locale, opts).format(n),
      languageName: (code) => {
        try {
          return names?.of(code) ?? code;
        } catch {
          return code;
        }
      },
    };
  }, [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

/** Returns the `t()` translation function. */
export function useT(): TFn {
  return useI18n().t;
}

/** Maps a validation message key ('username.invalid') to translated text, with a safe fallback. */
export function validationText(t: TFn, key: string): string {
  const full = `validation.${key}`;
  const out = t(full);
  return out === full ? t('errors.VALIDATION_FAILED') : out;
}
