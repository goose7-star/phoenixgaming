/** Minimal deny-list of very common passwords ≥ 10 chars. Extend with a breached-password check (k-anonymity API) later. */
export const COMMON_PASSWORDS = new Set([
  '1234567890', '12345678910', 'qwertyuiop', 'password12', 'password123', 'password1234', '1q2w3e4r5t',
  'qwerty1234', 'iloveyou12', 'abcdefghij', '0123456789', '9876543210', '1111111111', 'aaaaaaaaaa',
  'letmein123', 'welcome123', 'football12', 'princess12', 'qwerty12345', 'passw0rd123', 'changeme123',
  'gamer12345', 'minecraft1', 'fortnite123', 'dragon1234', 'superman12', 'baseball12', 'trustno123',
]);
