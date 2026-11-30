import { z } from 'zod';

export const ERROR_CODES = [
  'VALIDATION_FAILED', 'UNAUTHENTICATED', 'FORBIDDEN', 'NOT_FOUND', 'CONFLICT',
  'RATE_LIMITED', 'PAYLOAD_TOO_LARGE', 'UNSUPPORTED_MEDIA_TYPE', 'BAD_ORIGIN', 'ACCOUNT_RESTRICTED', 'INTERNAL',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.enum(ERROR_CODES),
    message: z.string(),
    details: z.unknown().optional(),
    requestId: z.string().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

export const uuidSchema = z.uuid();

/** C0/C1 control chars except \t \n — Postgres rejects NUL, the rest are invisible spoofing vectors. */
const CONTROL_EXCEPT_WS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
/** Control + format chars (incl. bidi overrides, zero-width) — removed from single-line names. */
const CONTROL_AND_FORMAT = /[\p{Cc}\p{Cf}]/gu;

/** Multi-line user text: NFC, well-formed, no control chars, trimmed, length-limited. */
export const safeText = (max: number, tooLongKey: string) =>
  z
    .string()
    .max(max * 4)
    .transform((s) => s.toWellFormed().normalize('NFC').replace(CONTROL_EXCEPT_WS, '').trim())
    .pipe(z.string().max(max, { message: tooLongKey }));

/** Single-line visible name: also strips format chars and collapses whitespace; must stay non-empty. */
export const safeName = (max: number, requiredKey: string, tooLongKey: string) =>
  z
    .string()
    .max(max * 4)
    .transform((s) => s.toWellFormed().normalize('NFC').replace(CONTROL_AND_FORMAT, '').replace(/\s+/g, ' ').trim())
    .pipe(z.string().min(1, { message: requiredKey }).max(max, { message: tooLongKey }));
