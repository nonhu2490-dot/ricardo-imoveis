import crypto from 'node:crypto';

const DEFAULT_SALT = 'rk_vv_es_2026_salt';
const DEFAULT_PASSWORD_HASH =
  'cb09f8e7ac6c484cc8ea94c626f10cdbe330aa2ee3625c0a1a13ab604e7c1ce9336085871392396203d70d30f2fa4c937869b6b04400601716f3421aa67b0532';

function getSigningKey(): Buffer {
  const seed =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_SENHA ||
    DEFAULT_PASSWORD_HASH;
  return crypto.createHash('sha256').update(seed).digest();
}

export function verifyAdminCredentials(email: string | undefined, password: string | undefined): boolean {
  if (!password || typeof password !== 'string') {
    return false;
  }

  const configuredEmail = (process.env.ADMIN_EMAIL || 'admin@x.com').trim().toLowerCase();
  if (email !== undefined && email.trim().toLowerCase() !== configuredEmail) {
    return false;
  }

  const envPassword = (process.env.ADMIN_SENHA || '').trim();
  if (envPassword.length > 0) {
    const providedDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(envPassword).digest();
    return crypto.timingSafeEqual(providedDigest, expectedDigest);
  }

  const derived = crypto.scryptSync(password, DEFAULT_SALT, 64);
  const expected = Buffer.from(DEFAULT_PASSWORD_HASH, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

export function createSessionToken(email: string): string {
  const payload = {
    sub: email.trim().toLowerCase(),
    role: 'admin',
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [encodedPayload, providedSig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(encodedPayload)
      .digest('base64url');
    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    return Boolean(payload && payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now());
  } catch {
    return false;
  }
}

export function isAuthorizedRequest(headers: Record<string, string | string[] | undefined>): boolean {
  const authHeader = headers['authorization'] || headers['Authorization'];
  const rawAuth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (rawAuth && rawAuth.startsWith('Bearer ')) {
    const token = rawAuth.slice(7).trim();
    if (verifySessionToken(token)) return true;
    // Also support direct ADMIN_SENHA in Bearer for CLI verification
    if (verifyAdminCredentials(undefined, token)) return true;
  }

  const directPass = headers['x-admin-senha'] || headers['x-admin-password'];
  const rawPass = Array.isArray(directPass) ? directPass[0] : directPass;
  if (rawPass && verifyAdminCredentials(undefined, rawPass)) {
    return true;
  }

  return false;
}
