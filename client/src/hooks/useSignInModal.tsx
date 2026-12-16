import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { SignInModal } from '../components/SignInModal';

interface SignInModalContextValue {
  openSignIn: (options?: { next?: string }) => void;
  closeSignIn: () => void;
  isOpen: boolean;
}

const SignInModalContext = createContext<SignInModalContextValue | null>(null);

function safeNext(value?: string | null): string {
  const raw = String(value ?? '').trim();
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  return '/dashboard';
}

export function SignInModalProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, setState] = useState<{ open: boolean; next: string }>({
    open: false,
    next: '/dashboard',
  });

  const openSignIn = useCallback((options?: { next?: string }) => {
    setState({ open: true, next: safeNext(options?.next) });
  }, []);

  const closeSignIn = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const handleSuccess = useCallback(() => {
    const target = state.next;
    setState((prev) => ({ ...prev, open: false }));
    navigate(target, { replace: true });
  }, [state.next, navigate]);

  const value = useMemo<SignInModalContextValue>(
    () => ({ openSignIn, closeSignIn, isOpen: state.open }),
    [openSignIn, closeSignIn, state.open],
  );

  return (
    <SignInModalContext.Provider value={value}>
      {children}
      <SignInModal open={state.open} onClose={closeSignIn} onSuccess={handleSuccess} />
    </SignInModalContext.Provider>
  );
}

export function useSignInModal() {
  const ctx = useContext(SignInModalContext);
  if (!ctx) throw new Error('useSignInModal must be used within SignInModalProvider');
  return ctx;
}
