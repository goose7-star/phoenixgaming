import type { Context } from 'hono';
import { z } from 'zod';
import { AppError } from './errors';

/** Parses a JSON body against a shared Zod schema. Issue messages are i18n keys (validation.*). */
export async function parseJson<S extends z.ZodType>(c: Context, schema: S): Promise<z.infer<S>> {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    throw new AppError('VALIDATION_FAILED', 'Body must be valid JSON');
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    const flat = z.flattenError(result.error);
    throw new AppError('VALIDATION_FAILED', 'Invalid input', {
      fieldErrors: flat.fieldErrors,
      formErrors: flat.formErrors,
    });
  }
  return result.data;
}
