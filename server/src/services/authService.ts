import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  authProvider?: string;
  emailVerified?: boolean;
  preferences: {
    marketFilter?: string;
    categoryFilter?: string;
    sort?: string;
    pan?: string;
    alertEmail?: string;
    tourCompleted?: boolean;
  };
  createdAt: string;
}

export interface AuthContext {
  ip?: string;
  userAgent?: string;
  provider?: string;
}

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  avatarUrl?: string | null;
  authProvider?: string | null;
  emailVerified?: boolean | null;
  preferences: User['preferences'] | null;
  createdAt: Date | string;
}

async function recordLoginEvent(userId: string, email: string, ctx: AuthContext = {}): Promise<void> {
  try {
    await query(
      `INSERT INTO login_events (user_id, email, ip, user_agent, provider)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        userId,
        email,
        String(ctx.ip ?? '').slice(0, 100),
        String(ctx.userAgent ?? '').slice(0, 500),
        ctx.provider === 'google' ? 'google' : 'password',
      ],
    );
  } catch (err) {
    // Login tracking is best-effort and must never block signing in.
    console.error('[auth] Failed to record login event:', (err as Error).message);
  }
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name ?? '',
    avatarUrl: row.avatarUrl ?? '',
    authProvider: row.authProvider ?? 'password',
    emailVerified: Boolean(row.emailVerified),
    preferences: row.preferences || { marketFilter: 'Open', categoryFilter: 'All' },
    createdAt: new Date(row.createdAt).toISOString(),
  };
}

const USER_COLUMNS = `id, email, COALESCE(name, '') AS name,
  COALESCE(avatar_url, '') AS "avatarUrl",
  COALESCE(auth_provider, 'password') AS "authProvider",
  COALESCE(email_verified, FALSE) AS "emailVerified",
  preferences, created_at AS "createdAt"`;

export async function registerUser(
  email: string,
  password: string,
  name = '',
  ctx: AuthContext = {},
): Promise<{ user: User; token: string }> {
  const normEmail = email.trim().toLowerCase();
  if (!normEmail || !password || password.length < 4) {
    throw Object.assign(new Error('Valid email and password (min 4 chars) are required.'), { status: 400 });
  }

  const existing = await query('SELECT id FROM users WHERE email = $1', [normEmail]);
  if (existing.rows.length > 0) {
    throw Object.assign(new Error('An account with this email already exists.'), { status: 409 });
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const defaultPref = { marketFilter: 'Open', categoryFilter: 'All', sort: '', tourCompleted: false };
  const res = await query<UserRow>(
    `INSERT INTO users (email, password_hash, name, preferences, login_count, last_login_at)
     VALUES ($1, $2, $3, $4, 1, NOW())
     RETURNING ${USER_COLUMNS}`,
    [normEmail, hash, name.trim(), JSON.stringify(defaultPref)],
  );

  const user = toUser(res.rows[0]);
  await recordLoginEvent(user.id, user.email, ctx);
  const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '30d' });
  return { user, token };
}

export async function loginUser(
  email: string,
  password: string,
  ctx: AuthContext = {},
): Promise<{ user: User; token: string }> {
  const normEmail = email.trim().toLowerCase();
  const res = await query<UserRow & { password_hash: string | null }>(
    `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [normEmail],
  );

  if (res.rows.length === 0) {
    throw Object.assign(new Error('Invalid email or password.'), { status: 401 });
  }

  const row = res.rows[0];
  const match = row.password_hash ? await bcrypt.compare(password, row.password_hash) : false;
  if (!match) {
    throw Object.assign(new Error('Invalid email or password.'), { status: 401 });
  }

  const user = toUser(row);

  // Increment the login counter and remember when this account last signed in.
  try {
    await query(
      `UPDATE users
          SET login_count = COALESCE(login_count, 0) + 1,
              last_login_at = NOW(),
              updated_at = NOW()
        WHERE id = $1`,
      [row.id],
    );
  } catch (err) {
    console.error('[auth] Failed to update login count:', (err as Error).message);
  }
  await recordLoginEvent(user.id, user.email, ctx);

  const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '30d' });
  return { user, token };
}

export interface FirebaseLoginProfile {
  uid: string;
  email: string;
  name?: string | null;
  picture?: string | null;
  emailVerified?: boolean;
}

/**
 * Sign in (or transparently create) the GMPX account linked to a verified
 * Google / Firebase identity. Google is the only public sign-in method.
 */
export async function loginWithFirebase(
  profile: FirebaseLoginProfile,
  ctx: AuthContext = {},
): Promise<{ user: User; token: string; isNew: boolean }> {
  const uid = String(profile.uid ?? '').trim();
  const normEmail = String(profile.email ?? '').trim().toLowerCase();
  const name = String(profile.name ?? '').trim().slice(0, 120);
  const avatar = String(profile.picture ?? '').trim().slice(0, 2000);

  if (!uid || !normEmail) {
    throw Object.assign(new Error('Google account details are incomplete.'), { status: 400 });
  }

  const defaultPref = { marketFilter: 'Open', categoryFilter: 'All', sort: '', tourCompleted: false };
  let isNew = false;
  let userId: string | null = null;

  const byUid = await query<{ id: string }>(
    `SELECT id FROM users WHERE firebase_uid = $1`,
    [uid],
  );
  userId = byUid.rows[0]?.id ?? null;

  if (!userId) {
    const byEmail = await query<{ id: string }>(
      `SELECT id FROM users WHERE email = $1`,
      [normEmail],
    );
    userId = byEmail.rows[0]?.id ?? null;
  }

  if (userId) {
    // Existing account (or first Google sign-in for a legacy email): link and
    // refresh the Google profile fields, then count the sign-in.
    const updated = await query<{ id: string }>(
      `UPDATE users
          SET firebase_uid = $1,
              email = $2,
              name = CASE WHEN COALESCE(NULLIF(name, ''), '') = '' THEN $3 ELSE name END,
              avatar_url = COALESCE(NULLIF($4, ''), avatar_url),
              auth_provider = 'google',
              email_verified = TRUE,
              login_count = COALESCE(login_count, 0) + 1,
              last_login_at = NOW(),
              updated_at = NOW()
        WHERE id = $5
        RETURNING id`,
      [uid, normEmail, name, avatar, userId],
    );
    userId = updated.rows[0]?.id ?? userId;
  } else {
    try {
      const inserted = await query<{ id: string }>(
        `INSERT INTO users
           (email, password_hash, firebase_uid, auth_provider, avatar_url, name, email_verified, preferences, login_count, last_login_at)
         VALUES ($1, NULL, $2, 'google', $3, $4, TRUE, $5, 1, NOW())
         RETURNING id`,
        [normEmail, uid, avatar, name, JSON.stringify(defaultPref)],
      );
      userId = inserted.rows[0].id;
      isNew = true;
    } catch (error) {
      // Concurrent first login can race on the unique email / uid constraint.
      if ((error as { code?: string }).code !== '23505') throw error;
      const raced = await query<{ id: string }>(
        `SELECT id FROM users WHERE firebase_uid = $1 OR email = $2 LIMIT 1`,
        [uid, normEmail],
      );
      userId = raced.rows[0]?.id ?? null;
      if (!userId) throw error;
      await query(
        `UPDATE users
            SET firebase_uid = $1,
                auth_provider = 'google',
                email_verified = TRUE,
                avatar_url = COALESCE(NULLIF($2, ''), avatar_url),
                login_count = COALESCE(login_count, 0) + 1,
                last_login_at = NOW(),
                updated_at = NOW()
          WHERE id = $3`,
        [uid, avatar, userId],
      );
    }
  }

  const user = await getUserById(userId);
  if (!user) {
    throw Object.assign(new Error('Could not load your account after Google sign-in.'), { status: 500 });
  }

  await recordLoginEvent(user.id, user.email, { ...ctx, provider: 'google' });
  const token = jwt.sign({ userId: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '30d' });
  return { user, token, isNew };
}

export async function getUserById(userId: string): Promise<User | null> {
  const res = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [userId],
  );

  if (res.rows.length === 0) return null;
  return toUser(res.rows[0]);
}

export async function updateUserPreferences(userId: string, prefs: Partial<User['preferences']>): Promise<User['preferences']> {
  const cur = await getUserById(userId);
  const updated = { ...(cur?.preferences || {}), ...prefs };
  await query(`UPDATE users SET preferences = $1, updated_at = NOW() WHERE id = $2`, [JSON.stringify(updated), userId]);
  return updated;
}
