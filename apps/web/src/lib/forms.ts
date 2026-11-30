interface IssueLike { path: PropertyKey[]; message: string }
import { ApiError } from './api';
import { validationText, type TFn } from './i18n';

export type FieldErrors = Record<string, string>;

/** First message per field from a Zod error; messages are i18n keys under `validation.*`. */
export function zodFieldErrors(error: { issues: IssueLike[] }, t: TFn, overrides: Record<string, string> = {}): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? '_');
    if (out[field]) continue;
    out[field] = validationText(t, overrides[field] ?? issue.message);
  }
  return out;
}

/** Server `details.fieldErrors` → first translated message per field. */
export function serverFieldErrors(err: ApiError, t: TFn): FieldErrors {
  const out: FieldErrors = {};
  for (const [field, keys] of Object.entries(err.fieldErrors)) {
    const first = keys[0];
    if (first) out[field] = validationText(t, first);
  }
  return out;
}

export function errorText(t: TFn, err: unknown): string {
  if (err instanceof ApiError) return t(`errors.${err.code}`);
  return t('common.unknownError');
}
