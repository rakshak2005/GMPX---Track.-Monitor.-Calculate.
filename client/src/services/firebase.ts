import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';

/**
 * Firebase web app configuration for IPOX.
 * Values can be overridden with VITE_FIREBASE_* env vars, but the project is
 * public by design (Firebase web config is not a secret).
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCbZD4gWgVeqtUM_1dgv_iamCJ-jlb7u3g',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'gmpx-1492c.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'gmpx-1492c',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'gmpx-1492c.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '766098171563',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:766098171563:web:d4f19206b76c4e3a51b9ee',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-HYCEV0F2BJ',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Keep the Google session across tabs/reloads so sign-in is truly one click.
void setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {
  /* default persistence still works if the browser blocks storage */
});

export class GoogleRedirectingError extends Error {
  readonly code = 'REDIRECTING';
  constructor() {
    super('Redirecting to Google…');
    this.name = 'GoogleRedirectingError';
  }
}

function normalizeGoogleAuthError(error: unknown): Error {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new Error('Google sign-in was cancelled. Please try again.');
    case 'auth/unauthorized-domain':
      return new Error(
        'This website domain is not authorised in Firebase yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.',
      );
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return new Error('Google sign-in is not enabled for this Firebase project.');
    case 'auth/network-request-failed':
      return new Error('Network error while contacting Google. Check your connection and try again.');
    case 'auth/too-many-requests':
      return new Error('Too many attempts. Please wait a moment and try again.');
    default: {
      const message = (error as Error)?.message || 'Google sign-in failed. Please try again.';
      return new Error(message);
    }
  }
}

/**
 * Opens Google's account chooser in a popup and returns a fresh Firebase ID
 * token. If popups are blocked we fall back to a full-page redirect.
 */
export async function requestGoogleIdToken(): Promise<string> {
  try {
    const result = await signInWithPopup(firebaseAuth, googleProvider);
    return await result.user.getIdToken(true);
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(firebaseAuth, googleProvider);
      throw new GoogleRedirectingError();
    }
    throw normalizeGoogleAuthError(error);
  }
}

/** Completes a pending redirect sign-in, if any, and returns its ID token. */
export async function consumeGoogleRedirectToken(): Promise<string | null> {
  try {
    const result = await getRedirectResult(firebaseAuth);
    if (!result?.user) return null;
    return await result.user.getIdToken(true);
  } catch (error) {
    throw normalizeGoogleAuthError(error);
  }
}
