import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Verifies a Firebase Authentication ID token without needing the Admin SDK.
 *
 * Firebase signs ID tokens with RS256 using rotating Google service-account
 * keys published as X.509 certificates. We cache those certificates in memory
 * (honouring Google's Cache-Control max-age) and verify signature, audience,
 * issuer and expiry locally with jsonwebtoken.
 */

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface KeyCache {
  keys: Record<string, string>;
  expiresAt: number;
}

let keyCache: KeyCache | null = null;

async function loadGoogleCertificates(force = false): Promise<Record<string, string>> {
  if (!force && keyCache && keyCache.expiresAt > Date.now()) {
    return keyCache.keys;
  }

  let res: Response;
  try {
    res = await fetch(GOOGLE_CERTS_URL, { headers: { Accept: 'application/json' } });
  } catch {
    throw Object.assign(new Error('Could not reach Google to verify the sign-in token.'), { status: 503 });
  }
  if (!res.ok) {
    throw Object.assign(new Error('Could not verify Google sign-in right now. Please try again.'), { status: 503 });
  }

  const keys = (await res.json()) as Record<string, string>;
  if (!keys || typeof keys !== 'object' || Object.keys(keys).length === 0) {
    throw Object.assign(new Error('Google returned an empty signing key set.'), { status: 503 });
  }

  const cacheControl = res.headers.get('cache-control') ?? '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  keyCache = {
    keys,
    expiresAt: Date.now() + Math.max(60, maxAgeSec) * 1000,
  };
  return keys;
}

export interface FirebaseProfile {
  uid: string;
  email: string;
  name: string | null;
  picture: string | null;
  emailVerified: boolean;
}

interface FirebaseClaims extends jwt.JwtPayload {
  user_id?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<FirebaseProfile> {
  const token = String(idToken ?? '').trim();
  if (!token) {
    throw Object.assign(new Error('Missing Google sign-in token.'), { status: 400 });
  }

  const decoded = jwt.decode(token, { complete: true });
  const kid =
    decoded && typeof decoded !== 'string' && decoded.header ? decoded.header.kid : undefined;
  if (!kid) {
    throw Object.assign(new Error('Invalid Google sign-in token.'), { status: 401 });
  }

  let keys = await loadGoogleCertificates();
  let cert = keys[kid];
  if (!cert) {
    // Key rotation can race with our cache: refresh once before giving up.
    keys = await loadGoogleCertificates(true);
    cert = keys[kid];
  }
  if (!cert) {
    throw Object.assign(new Error('Unrecognised Google signing key. Please try signing in again.'), {
      status: 401,
    });
  }

  let payload: FirebaseClaims;
  try {
    payload = jwt.verify(token, cert, {
      algorithms: ['RS256'],
      audience: env.FIREBASE_PROJECT_ID,
      issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
    }) as FirebaseClaims;
  } catch (error) {
    const message =
      (error as Error)?.name === 'TokenExpiredError'
        ? 'Google sign-in expired. Please try again.'
        : 'Google sign-in token is invalid. Please try again.';
    throw Object.assign(new Error(message), { status: 401 });
  }

  const uid = String(payload.sub ?? payload.user_id ?? '').trim();
  const email = String(payload.email ?? '').trim().toLowerCase();
  if (!uid || uid.length > 128) {
    throw Object.assign(new Error('Google account is missing a valid user id.'), { status: 401 });
  }
  if (!email || !EMAIL_RE.test(email)) {
    throw Object.assign(new Error('Google account is missing a valid email address.'), { status: 401 });
  }
  if (payload.email_verified !== true) {
    throw Object.assign(new Error('Please verify your Google email address before signing in.'), {
      status: 403,
    });
  }

  return {
    uid,
    email,
    name: payload.name ? String(payload.name).trim().slice(0, 120) : null,
    picture: payload.picture ? String(payload.picture).trim() : null,
    emailVerified: true,
  };
}
