import type { ErrorCode } from '@phoenix/shared';

export type ApiErrorCode = ErrorCode | 'network';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;
  readonly requestId?: string;

  constructor(opts: { code: ApiErrorCode; status: number; message: string; fieldErrors?: Record<string, string[]>; requestId?: string }) {
    super(opts.message);
    this.name = 'ApiError';
    this.code = opts.code;
    this.status = opts.status;
    this.fieldErrors = opts.fieldErrors ?? {};
    this.requestId = opts.requestId;
  }
}

const BASE = '/api/v1';

function extractFieldErrors(details: unknown): Record<string, string[]> {
  if (!details || typeof details !== 'object') return {};
  const fe = (details as { fieldErrors?: unknown }).fieldErrors;
  if (!fe || typeof fe !== 'object') return {};
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(fe as Record<string, unknown>)) {
    if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === 'string');
  }
  return out;
}

function fallbackCode(status: number): ApiErrorCode {
  if (status === 400) return 'VALIDATION_FAILED';
  if (status === 401) return 'UNAUTHENTICATED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 429) return 'RATE_LIMITED';
  return 'INTERNAL';
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = opts;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      credentials: 'include',
      signal,
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError({ code: 'network', status: 0, message: 'network' });
  }

  if (res.status === 204) return undefined as T;

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    const env = (json as { error?: { code?: ApiErrorCode; message?: string; details?: unknown; requestId?: string } } | null)?.error;
    throw new ApiError({
      code: env?.code ?? fallbackCode(res.status),
      status: res.status,
      message: env?.message ?? res.statusText,
      fieldErrors: extractFieldErrors(env?.details),
      requestId: env?.requestId ?? res.headers.get('X-Request-Id') ?? undefined,
    });
  }
  return json as T;
}
