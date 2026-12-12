// Utilitas sesi kelas untuk Firebase Spark (tanpa Cloud Functions).
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const byte of bytes) suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return `BR${suffix}`;
}

export function randomPin() {
  const bytes = new Uint32Array(1);
  // Rejection sampling menghindari bias modulo.
  const limit = Math.floor(0x100000000 / 1000000) * 1000000;
  let value;
  do { crypto.getRandomValues(bytes); value = bytes[0]; } while (value >= limit);
  return String(value % 1000000).padStart(6, '0');
}

export function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function pinProof(salt, pin) {
  const encoded = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
