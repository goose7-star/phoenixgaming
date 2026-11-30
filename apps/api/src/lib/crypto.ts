/** 32 bytes of CSPRNG output, base64url — used for session tokens. */
export function randomToken(bytes = 32): string {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  return Buffer.from(buf).toString('base64url');
}

export function sha256Hex(input: string): string {
  return new Bun.CryptoHasher('sha256').update(input).digest('hex');
}

/** argon2id is memory-hard (~64 MB per op); cap concurrency so bursts can't exhaust memory. */
const MAX_CONCURRENT_HASHES = 4;
let active = 0;
const waiters: (() => void)[] = [];
async function withHashSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (active >= MAX_CONCURRENT_HASHES) await new Promise<void>((r) => waiters.push(r));
  active++;
  try {
    return await fn();
  } finally {
    active--;
    waiters.shift()?.();
  }
}

export const hashPassword = (password: string) => withHashSlot(() => Bun.password.hash(password, { algorithm: 'argon2id' }));
export const verifyPassword = (password: string, hash: string) => withHashSlot(() => Bun.password.verify(password, hash));

/** A real argon2id hash of a random string — verified against on unknown emails to equalise timing. */
let dummyHash: Promise<string> | undefined;
export const getDummyHash = () => (dummyHash ??= hashPassword(randomToken()));
