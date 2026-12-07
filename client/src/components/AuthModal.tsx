import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { LogIn, UserPlus, Lock, Mail, User, X } from 'lucide-react';
import { pushToast } from '../hooks/useAlerts.js';

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      pushToast('Error', 'Please enter a valid email address.');
      return;
    }
    if (!password) {
      pushToast('Error', 'Please enter your password.');
      return;
    }
    if (isRegister && password.length < 4) {
      pushToast('Error', 'Password must be at least 4 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register(cleanEmail, password, cleanName);
        pushToast('Welcome!', 'Your account is ready. AI features are unlocked.');
      } else {
        await login(cleanEmail, password);
        pushToast('Welcome Back', 'Signed in successfully.');
      }
      onClose();
    } catch (err: any) {
      const msg = err?.message || 'Something went wrong. Please try again.';
      pushToast('Authentication failed', msg);
      // A previous attempt may have created the account even if the UI failed.
      if (isRegister && /already exists/i.test(msg)) {
        setIsRegister(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:p-4 sm:items-center backdrop-blur-sm" onClick={onClose}>
      <div className="glass w-full max-w-sm !bg-[#0b1020] p-6 shadow-2xl relative rounded-t-2xl sm:rounded-2xl border-b-0 sm:border-b max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1">
          <X size={18} />
        </button>

        <div className="text-center mb-5">
          <img
            src="/logo.png"
            alt="GMPX"
            className="mx-auto mb-2 h-12 w-12 object-contain drop-shadow-[0_4px_12px_rgba(234,179,8,0.25)]"
          />
          <h2 className="text-lg font-bold text-white">
            {isRegister ? 'Create Your Account' : 'Sign in to GMPX'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRegister
              ? 'Save your IPO book and unlock AI allotment checks and alerts'
              : 'Access your IPO book, AI allotment checks and alerts'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Your Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-3 text-slate-500" />
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={80}
                  className="auth-field w-full"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                className="auth-field w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-3 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                minLength={isRegister ? 4 : undefined}
                className="auth-field w-full"
              />
            </div>
            {isRegister && (
              <p className="mt-1 text-[10px] text-slate-500">Use at least 4 characters.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-blue-500 py-2.5 text-xs font-semibold text-white hover:bg-blue-600 transition disabled:opacity-50"
          >
            {submitting
              ? isRegister
                ? 'Creating account…'
                : 'Signing in…'
              : isRegister
                ? 'Register & Save'
                : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-slate-400">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <button onClick={() => setIsRegister(false)} className="text-blue-400 hover:underline font-medium">
                Sign in
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account yet?{' '}
              <button onClick={() => setIsRegister(true)} className="text-emerald-400 hover:underline font-medium">
                Register free
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
