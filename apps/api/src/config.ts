import { z } from 'zod';

/** The only module that reads process.env. The app refuses to start with invalid config. */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url().default('postgres://phoenix:phoenix_dev_only@localhost:5432/phoenix_dev'),
  TEST_DATABASE_URL: z.string().url().default('postgres://phoenix:phoenix_dev_only@localhost:5432/phoenix_test'),
  /** Exact origin of the web app, used for CSRF Origin checks and CORS. */
  APP_ORIGIN: z.string().url().default('http://localhost:5173').transform((v) => new URL(v).origin),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(30),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'silent']).default('info'),
  /**
   * Number of trusted reverse proxies in front of the API that append to X-Forwarded-For.
   * 0 = use the socket address. The client IP is taken counting from the RIGHT (never the
   * client-controlled leftmost entry).
   */
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
});

function load() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid environment configuration:', z.flattenError(parsed.error).fieldErrors);
    throw new Error('Invalid environment configuration');
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production') {
    if (env.DATABASE_URL.includes('phoenix_dev_only')) throw new Error('Refusing to start production with the development database password');
    if (!env.APP_ORIGIN.startsWith('https://')) throw new Error('APP_ORIGIN must be https in production');
  }
  return {
    ...env,
    isProd: env.NODE_ENV === 'production',
    isTest: env.NODE_ENV === 'test',
    databaseUrl: env.NODE_ENV === 'test' ? env.TEST_DATABASE_URL : env.DATABASE_URL,
  };
}

export const config = load();
export type Config = typeof config;
