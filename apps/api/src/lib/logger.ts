import { config } from '../config';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 } as const;
type Level = Exclude<keyof typeof LEVELS, 'silent'>;
const threshold = LEVELS[config.isTest ? 'silent' : config.LOG_LEVEL];

/** Structured JSON logger. Never pass passwords, tokens, cookies, emails or message bodies. */
function log(level: Level, msg: string, fields: Record<string, unknown> = {}) {
  if (LEVELS[level] < threshold) return;
  const line = JSON.stringify({ t: new Date().toISOString(), level, msg, ...fields });
  if (level === 'error' || level === 'warn') console.error(line);
  else console.log(line);
}

/**
 * Error fields that are safe to log. Drizzle query errors embed SQL parameters (emails, password
 * hashes, user text) in their message, so the message line is never logged — only name, pg code,
 * constraint and the stack frames.
 */
export function safeErrorFields(err: unknown): Record<string, unknown> {
  if (!(err instanceof Error)) return { errType: typeof err };
  let pg: { code?: string; constraint_name?: string } | undefined;
  let cur: unknown = err;
  for (let i = 0; i < 4 && cur && typeof cur === 'object'; i++) {
    const o = cur as { code?: unknown; constraint_name?: string; cause?: unknown };
    if (typeof o.code === 'string') pg = { code: o.code, constraint_name: o.constraint_name };
    cur = o.cause;
  }
  return {
    errName: err.name,
    pgCode: pg?.code,
    constraint: pg?.constraint_name,
    stack: err.stack?.split('\n').filter((l) => l.trimStart().startsWith('at ')).slice(0, 12).join('\n'),
  };
}

export const logger = {
  debug: (m: string, f?: Record<string, unknown>) => log('debug', m, f),
  info: (m: string, f?: Record<string, unknown>) => log('info', m, f),
  warn: (m: string, f?: Record<string, unknown>) => log('warn', m, f),
  error: (m: string, f?: Record<string, unknown>) => log('error', m, f),
};
