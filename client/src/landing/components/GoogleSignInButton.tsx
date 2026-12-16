import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { GoogleRedirectingError } from '../../services/firebase.js';

export function GoogleGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

/**
 * Single sign-in action used across the whole GMPX website: Google via
 * Firebase Authentication. No email/password fields anywhere.
 */
export function GoogleSignInButton({
  onSuccess,
  onError,
  label = 'Continue with Google',
  busyLabel = 'Signing in…',
  className = '',
  size = 'md',
}: {
  onSuccess?: (result: { isNew: boolean }) => void;
  onError?: (message: string) => void;
  label?: string;
  busyLabel?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const { signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await signInWithGoogle();
      onSuccess?.(result);
    } catch (error) {
      if (error instanceof GoogleRedirectingError || (error as { code?: string })?.code === 'REDIRECTING') {
        // The page is navigating to Google's account chooser; keep the spinner.
        return;
      }
      onError?.((error as Error)?.message || 'Google sign-in failed. Please try again.');
    }
    setBusy(false);
  };

  return (
    <button
      type="button"
      className={`google-signin-btn google-signin-btn-${size} ${className}`}
      onClick={() => void handleClick()}
      disabled={busy}
      aria-busy={busy}
    >
      <span className="google-signin-glyph">{busy ? <Loader2 size={17} className="spin" /> : <GoogleGlyph size={18} />}</span>
      <span>{busy ? busyLabel : label}</span>
    </button>
  );
}
