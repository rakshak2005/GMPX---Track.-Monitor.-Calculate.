import { Router } from 'express';
import { registerUser, loginUser, loginWithFirebase, getUserById, updateUserPreferences } from '../services/authService.js';
import { verifyFirebaseIdToken } from '../services/firebaseService.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';

export const authRouter = Router();

/**
 * Send the welcome email after the HTTP response has been flushed.
 * SMTP can take tens of seconds (or time out entirely on hosts that block
 * outbound mail ports), so it must never block account creation.
 */
function sendWelcomeEmailInBackground(email: string, name?: string | null): void {
  const timeoutMs = 25_000;
  void (async () => {
    let timer: NodeJS.Timeout | undefined;
    try {
      const { sendWelcomeEmail } = await import('../services/notificationService.js');
      await Promise.race([
        sendWelcomeEmail({ email, name }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Welcome email timed out')), timeoutMs);
        }),
      ]);
    } catch (mailErr) {
      console.error('[auth] Welcome email failed:', mailErr instanceof Error ? mailErr.message : mailErr);
    } finally {
      if (timer) clearTimeout(timer);
    }
  })();
}

/**
 * Primary public sign-in: Google via Firebase Authentication.
 * The client sends a Firebase ID token, the server verifies it against
 * Google's published signing certificates, upserts the GMPX account and
 * returns the regular GMPX session token.
 */
authRouter.post('/google', async (req, res, next) => {
  try {
    const idToken = String(req.body?.idToken ?? '').trim();
    const profile = await verifyFirebaseIdToken(idToken);
    const result = await loginWithFirebase(profile, {
      ip: req.ip,
      userAgent: String(req.headers['user-agent'] ?? ''),
    });

    // Flush the response first; the welcome email is best-effort and
    // idempotent (the notification log skips addresses already welcomed).
    res.json({ data: result });
    sendWelcomeEmailInBackground(result.user.email, result.user.name);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const { email, password, name } = req.body ?? {};
    const result = await registerUser(String(email || ''), String(password || ''), String(name || ''), {
      ip: req.ip,
      userAgent: String(req.headers['user-agent'] ?? ''),
    });

    // Respond immediately. The welcome email is best-effort and runs after
    // the response so a slow/blocked SMTP connection cannot hang the UI.
    res.status(201).json({ data: result });
    sendWelcomeEmailInBackground(result.user.email, result.user.name);
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    const result = await loginUser(String(email || ''), String(password || ''), {
      ip: req.ip,
      userAgent: String(req.headers['user-agent'] ?? ''),
    });
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const user = await getUserById(req.userId!);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
});

authRouter.put('/preferences', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const prefs = req.body?.preferences ?? req.body ?? {};
    const updated = await updateUserPreferences(req.userId!, prefs);
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});
