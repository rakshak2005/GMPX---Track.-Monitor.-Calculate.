import React, { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, getAuthToken, setAuthToken } from '../services/api.js';
import {
  GoogleRedirectingError,
  consumeGoogleRedirectToken,
  requestGoogleIdToken,
} from '../services/firebase.js';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  authProvider?: string;
  emailVerified?: boolean;
  preferences: {
    marketFilter?: 'All' | 'Applied' | 'Watchlist' | 'Open' | 'Upcoming' | 'Closed';
    sort?: string;
    pan?: string;
    alertEmail?: string;
    tourCompleted?: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<{ isNew: boolean }>;
  logout: () => void;
  updatePreferences: (prefs: Partial<User['preferences']>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();

  const refreshAllQueries = async () => {
    await qc.invalidateQueries();
    await Promise.all([
      qc.refetchQueries({ queryKey: ['ipos'] }),
      qc.refetchQueries({ queryKey: ['summary'] }),
    ]);
  };

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      try {
        // Finish a Google redirect sign-in if the popup had been blocked.
        const redirectToken = await consumeGoogleRedirectToken().catch(() => null);
        if (redirectToken) {
          const res = await api.googleLogin({ idToken: redirectToken });
          if (!res?.token || !res?.user) throw new Error('Could not finish Google sign-in.');
          setAuthToken(res.token);
          if (!cancelled) setUser(res.user);
          void refreshAllQueries();
          return;
        }

        const token = getAuthToken();
        if (!token) return;
        const existing = await api.me();
        if (!cancelled) setUser(existing);
      } catch {
        setAuthToken(null);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithGoogle = async (): Promise<{ isNew: boolean }> => {
    const idToken = await requestGoogleIdToken();
    const res = await api.googleLogin({ idToken });
    if (!res?.token || !res?.user) {
      throw new Error('Unexpected response from the server. Please try again.');
    }
    setAuthToken(res.token);
    setUser(res.user);
    void refreshAllQueries();
    return { isNew: Boolean(res.isNew) };
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    refreshAllQueries();
  };

  const updatePreferences = async (prefs: Partial<User['preferences']>) => {
    if (!user) return;
    const updated = await api.updatePreferences(prefs);
    setUser((prev) => (prev ? { ...prev, preferences: { ...prev.preferences, ...updated } } : null));
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

export { GoogleRedirectingError };
