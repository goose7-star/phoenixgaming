import { en, type Catalog } from './en';
import type { SupportedLocale } from '../constants';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

/** Joins nested keys into 'a.b.c' paths for type-safe lookups. */
type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];
export type MessageKey = Paths<Catalog>;

const catalogs: Record<SupportedLocale, DeepPartial<Catalog>> = { en };

function lookup(obj: unknown, path: string): string | undefined {
  let cur: unknown = obj;
  // keys may themselves contain dots inside the `validation` section; try longest match greedily
  const parts = path.split('.');
  let i = 0;
  while (i < parts.length) {
    if (cur === null || typeof cur !== 'object') return undefined;
    const rec = cur as Record<string, unknown>;
    let matched = false;
    for (let j = parts.length; j > i; j--) {
      const k = parts.slice(i, j).join('.');
      if (k in rec) {
        cur = rec[k];
        i = j;
        matched = true;
        break;
      }
    }
    if (!matched) return undefined;
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function translate(
  locale: SupportedLocale,
  key: MessageKey | (string & {}),
  params?: Record<string, string | number>,
): string {
  const raw = lookup(catalogs[locale], key) ?? lookup(en, key) ?? key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => (name in params ? String(params[name]) : `{${name}}`));
}

export { en };
export type { Catalog };
