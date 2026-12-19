import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Logo } from '../landing/components/Brand';

/** Shared full-screen state shown while the stored session is being verified. */
export function AuthLoadingScreen() {
  return (
    <div className="auth-loading-screen" role="status" aria-live="polite">
      <Logo />
      <div className="auth-loading-bar" aria-hidden="true">
        <span />
      </div>
      <p>Checking your secure session…</p>
    </div>
  );
}

/** Protects the IPO terminal routes: guests are sent to the sign-in page. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <AuthLoadingScreen />;

  if (!user) {
    const next = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/?auth=1&next=${encodeURIComponent(next)}`} replace />;
  }

  return <>{children ?? <Outlet />}</>;
}
