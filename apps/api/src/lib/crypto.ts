/** 32 bytes of CSPRNG output, base64url — used for session tokens. */
export function randomToken(bytes = 32): string {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  return Buffer.from(buf).toString('base64url');
}

export function sha256Hex(input: string): string {
  return new Bun.CryptoHasher('sha256').update(input).digest('hex');
}

export const hashPassword = (password: string) => Bun.password.hash(password, { algorithm: 'argon2id' });
export const verifyPassword = (password: string, hash: string) => Bun.password.verify(password, hash);

/** A real argon2id hash of a random string — verified against on unknown emails to equalise timing. */
let dummyHash: Promise<string> | undefined;
export const getDummyHash = () => (dummyHash ??= hashPassword(randomToken()));
