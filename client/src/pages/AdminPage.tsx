import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  Database,
  LogOut,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '../landing/components/Brand';
import {
  api,
  getAdminToken,
  setAdminToken,
  type AdminEmailHealth,
  type AdminEmailResult,
  type AdminLoginEvent,
  type AdminStats,
  type AdminUser,
  type AdminWelcomeJob,
} from '../services/api.js';

function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-[#c7f464]/60 focus:bg-white/[0.06]';
const labelClass = 'mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400';
const cardClass = 'rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-2xl';
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#c7f464] px-4 py-2 text-sm font-semibold text-[#08100d] transition hover:bg-[#d7ff7a] disabled:cursor-not-allowed disabled:opacity-50';
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50';

export function AdminPage() {
  const [token, setToken] = useState<string | null>(() => getAdminToken());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logins, setLogins] = useState<AdminLoginEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [health, setHealth] = useState<AdminEmailHealth | null>(null);
  const [healthBusy, setHealthBusy] = useState(false);

  const [mailTo, setMailTo] = useState('rakshakadmin@gmpx.com');
  const [mailSubject, setMailSubject] = useState('GMPX admin test email');
  const [mailText, setMailText] = useState('This is a test email sent from the GMPX admin mail console.');
  const [mailBusy, setMailBusy] = useState(false);
  const [mailResult, setMailResult] = useState<AdminEmailResult | null>(null);
  const [mailError, setMailError] = useState('');

  const [bulkBusy, setBulkBusy] = useState(false);
  const [forceWelcome, setForceWelcome] = useState(false);
  const [bulkMessage, setBulkMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const logout = useCallback(() => {
    setAdminToken(null);
    setToken(null);
    setStats(null);
    setUsers([]);
    setLogins([]);
    setHealth(null);
    setMailResult(null);
    setLoadError('');
  }, []);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadError('');
    try {
      const [nextStats, nextUsers, nextLogins] = await Promise.all([
        api.adminStats(),
        api.adminUsers(),
        api.adminLogins(60),
      ]);
      setStats(nextStats);
      setUsers(nextUsers);
      setLogins(nextLogins);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not load admin data.';
      if (/admin (session|authentication)|admin access only/i.test(message)) {
        logout();
      }
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [logout, token]);

  useEffect(() => {
    if (token) void loadData();
  }, [loadData, token]);

  const onLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const result = await api.adminLogin({ email: email.trim(), password });
      setAdminToken(result.token);
      setToken(result.token);
      setPassword('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Admin sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const checkEmailHealth = async () => {
    setHealthBusy(true);
    setMailError('');
    try {
      setHealth(await api.adminEmailHealth());
    } catch (error) {
      setMailError(error instanceof Error ? error.message : 'Could not check the email transport.');
    } finally {
      setHealthBusy(false);
    }
  };

  const sendMail = async (event: FormEvent) => {
    event.preventDefault();
    setMailBusy(true);
    setMailError('');
    setMailResult(null);
    try {
      const result = await api.adminSendEmail({ to: mailTo.trim(), subject: mailSubject.trim(), text: mailText.trim() });
      setMailResult(result);
    } catch (error) {
      setMailError(error instanceof Error ? error.message : 'Could not send the email.');
    } finally {
      setMailBusy(false);
    }
  };

  const sendWelcomeAll = async () => {
    const ok = window.confirm(
      forceWelcome
        ? 'Re-send the welcome email to EVERY registered account?'
        : 'Send the welcome email to all registered accounts that have not received it yet?',
    );
    if (!ok) return;
    setBulkBusy(true);
    setBulkMessage('Starting welcome email run…');
    const applyJob = (job: AdminWelcomeJob) => {
      if (job.running) {
        setBulkMessage(
          `Sending welcome emails… ${job.processed}/${job.total || '?'} processed · sent ${job.sent} · skipped ${job.skipped} · failed ${job.failed}`,
        );
        return;
      }
      const base = `Total ${job.total} · sent ${job.sent} · skipped ${job.skipped} · failed ${job.failed}`;
      const failures = job.results.filter((item) => item.status === 'failed');
      const details = failures
        .slice(0, 3)
        .map((item) => `${item.email}: ${item.message}`)
        .join(' · ');
      setBulkMessage(job.error ? `${base} · ${job.error}` : details ? `${base} · ${details}` : base);
    };
    try {
      let state = await api.adminWelcomeAll(forceWelcome);
      if (!state.job) {
        setBulkMessage('The welcome run did not start. Try again.');
        return;
      }
      applyJob(state.job);
      const startedAt = state.job.startedAt;
      const deadline = Date.now() + 10 * 60_000;
      while (state.job.running && Date.now() < deadline) {
        await new Promise((resolve) => window.setTimeout(resolve, 2000));
        state = await api.adminWelcomeAllStatus();
        if (!state.job || state.job.startedAt !== startedAt) break;
        applyJob(state.job);
      }
      if (state.job?.running) {
        setBulkMessage('Still running on the server. Refresh this page in a minute to see the result.');
      } else {
        await loadData();
      }
    } catch (error) {
      setBulkMessage(error instanceof Error ? error.message : 'Bulk welcome send failed.');
    } finally {
      setBulkBusy(false);
    }
  };

  const copyEmails = async () => {
    const list = users.map((user) => user.email).filter(Boolean).join(', ');
    if (!list) return;
    try {
      await navigator.clipboard.writeText(list);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setLoadError('Could not copy the email list to the clipboard.');
    }
  };

  /* ------------------------------- login view ------------------------------ */

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] px-4 py-10 text-slate-200">
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(ellipse 45% 40% at 78% 12%, rgba(199,244,100,.13), transparent 70%), radial-gradient(ellipse 45% 40% at 12% 88%, rgba(56,189,248,.1), transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div className="relative w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link to="/" aria-label="GMPX home">
              <Logo wordClassName="!text-white" />
            </Link>
            <Link to="/dashboard" className="text-xs text-slate-400 transition hover:text-slate-200">
              Back to dashboard
            </Link>
          </div>

          <div className={`${cardClass} p-6`}>
            <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#c7f464]">
              <ShieldCheck size={14} aria-hidden="true" />
              Admin mail console
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Sign in as admin</h1>
            <p className="mt-1.5 text-sm text-slate-400">
              View registered accounts, login counts and send mail from one place.
            </p>

            <form className="mt-6 space-y-4" onSubmit={onLogin}>
              <label className="block">
                <span className={labelClass}>Admin email</span>
                <input
                  type="email"
                  className={inputClass}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  placeholder="rakshakadmin@gmpx.com"
                  required
                />
              </label>
              <label className="block">
                <span className={labelClass}>Password</span>
                <input
                  type="password"
                  className={inputClass}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Admin password"
                  required
                />
              </label>

              {authError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  <X size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button type="submit" className={`${primaryBtn} w-full`} disabled={authBusy}>
                {authBusy ? 'Signing in…' : 'Open admin console'}
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            Protected area. Admin credentials are configured on the server.
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------ console view ----------------------------- */

  const statCards = [
    { label: 'Registered accounts', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-[#c7f464]' },
    { label: 'Total logins', value: stats?.totalLogins ?? 0, icon: Activity, color: 'text-cyan-300' },
    { label: 'Logins today', value: stats?.loginsToday ?? 0, icon: RefreshCw, color: 'text-emerald-300' },
    { label: 'Active last 24h', value: stats?.active24h ?? 0, icon: ShieldCheck, color: 'text-sky-300' },
    { label: 'Mail recipients', value: stats?.registeredRecipients ?? 0, icon: Mail, color: 'text-amber-300' },
    { label: 'Welcome mails sent', value: stats?.welcomeSent ?? 0, icon: Send, color: 'text-[#c7f464]' },
  ];

  return (
    <div className="min-h-screen bg-[#060913] text-slate-200">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 45% 35% at 82% 0%, rgba(199,244,100,.09), transparent 70%), radial-gradient(ellipse 40% 35% at 5% 100%, rgba(56,189,248,.08), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <header className="relative z-10 border-b border-white/10 bg-[#080d19]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="GMPX home">
              <Logo wordClassName="!text-white" />
            </Link>
            <span className="rounded-full border border-[#c7f464]/30 bg-[#c7f464]/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#c7f464]">
              Admin
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-xs text-slate-400 sm:inline">{stats?.adminEmail || 'admin'}</span>
            <button type="button" className={secondaryBtn} onClick={() => void loadData()} disabled={loading}>
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
              Refresh
            </button>
            <Link to="/dashboard" className={secondaryBtn}>
              Dashboard
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <button type="button" className={secondaryBtn} onClick={logout}>
              <LogOut size={13} aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c7f464]">
              Mail &amp; login console
            </div>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              GMPX admin
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
              See how many accounts and logins exist, check every registered email, and send mail.
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-500">
            <div>{users.length} account{users.length === 1 ? '' : 's'} loaded</div>
            <div>{stats?.usersWithLogins ?? 0} with at least one login</div>
          </div>
        </div>

        {loadError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <X size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
        )}

        {stats && !stats.database && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            <Database size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Database is not connected on the server, so account and login history cannot be loaded right now.
              {stats.dbError ? ` (${stats.dbError})` : ''}
            </span>
          </div>
        )}

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Admin stats">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  {card.label}
                </span>
                <card.icon size={14} className={card.color} aria-hidden="true" />
              </div>
              <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-white">
                {loading && !stats ? '—' : card.value.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </section>

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {/* mail tools */}
          <section className={`${cardClass} p-5`} aria-label="Mail tools">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c7f464]/15 text-[#c7f464]">
                  <Mail size={15} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">Mail tools</h2>
                  <p className="text-[11px] text-slate-500">
                    {stats?.emailConfigured ? 'Email transport is configured.' : 'Email transport is not configured.'}
                    {' '}Google sign-ups get the welcome mail automatically.
                  </p>
                </div>
              </div>
              <button type="button" className={secondaryBtn} onClick={() => void checkEmailHealth()} disabled={healthBusy}>
                <RefreshCw size={13} className={healthBusy ? 'animate-spin' : ''} aria-hidden="true" />
                {healthBusy ? 'Checking…' : 'Verify email transport'}
              </button>
            </div>

            {health && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  health.verified
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                }`}
              >
                {health.verified ? (
                  <Check size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <X size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {health.message} · {health.registeredRecipients} recipient{health.registeredRecipients === 1 ? '' : 's'}
                </span>
              </div>
            )}

            <form className="mt-4 space-y-3" onSubmit={sendMail}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={labelClass}>To</span>
                  <input
                    type="email"
                    className={inputClass}
                    value={mailTo}
                    onChange={(event) => setMailTo(event.target.value)}
                    required
                  />
                </label>
                <label className="block">
                  <span className={labelClass}>Subject</span>
                  <input
                    type="text"
                    className={inputClass}
                    value={mailSubject}
                    onChange={(event) => setMailSubject(event.target.value)}
                    required
                  />
                </label>
              </div>
              <label className="block">
                <span className={labelClass}>Message</span>
                <textarea
                  className={`${inputClass} min-h-[92px] resize-y`}
                  value={mailText}
                  onChange={(event) => setMailText(event.target.value)}
                  required
                />
              </label>

              {mailError && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  {mailError}
                </div>
              )}
              {mailResult && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    mailResult.success
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                  }`}
                >
                  {mailResult.message}
                  {mailResult.failed.length > 0 && (
                    <div className="mt-1 text-[11px] opacity-80">
                      {mailResult.failed.map((item) => `${item.email}: ${item.error}`).join(' · ')}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button type="submit" className={primaryBtn} disabled={mailBusy}>
                  <Send size={14} aria-hidden="true" />
                  {mailBusy ? 'Sending…' : 'Send email'}
                </button>
                <span className="text-[11px] text-slate-500">
                  Uses the configured Brevo HTTPS API or Gmail SMTP transport.
                </span>
              </div>
            </form>

            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Welcome email to all accounts</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Sends the plain-text GMPX welcome email to every registered address.
                    {stats ? ` ${stats.welcomeSent} welcome ${stats.welcomeSent === 1 ? 'mail' : 'mails'} sent so far.` : ''}
                  </p>
                </div>
                <button type="button" className={secondaryBtn} onClick={() => void sendWelcomeAll()} disabled={bulkBusy}>
                  <Send size={13} aria-hidden="true" />
                  {bulkBusy ? 'Sending…' : 'Send to all'}
                </button>
              </div>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-[11px] text-slate-400">
                <input
                  type="checkbox"
                  checked={forceWelcome}
                  onChange={(event) => setForceWelcome(event.target.checked)}
                  className="h-3.5 w-3.5 accent-[#c7f464]"
                />
                Force re-send even to users who already received a welcome email
              </label>
              {bulkMessage && (
                <div className="mt-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300">
                  {bulkMessage}
                </div>
              )}
            </div>
          </section>

          {/* recent logins */}
          <section className={`${cardClass} flex flex-col p-5`} aria-label="Recent logins">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                  <Activity size={15} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-white">Recent logins</h2>
                  <p className="text-[11px] text-slate-500">Latest 60 sign-ins across all accounts</p>
                </div>
              </div>
            </div>

            <div className="mt-4 max-h-[330px] overflow-auto rounded-xl border border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#0a1120] text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Email</th>
                    <th className="px-3 py-2.5 font-bold">Via</th>
                    <th className="px-3 py-2.5 font-bold">When</th>
                    <th className="px-3 py-2.5 font-bold">IP</th>
                  </tr>
                </thead>
                <tbody>
                  {logins.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                        {loading ? 'Loading logins…' : 'No login events recorded yet.'}
                      </td>
                    </tr>
                  )}
                  {logins.map((event) => (
                    <tr key={event.id} className="border-t border-white/[0.06] hover:bg-white/[0.03]">
                      <td className="max-w-[170px] truncate px-3 py-2.5 text-slate-200" title={event.email}>
                        {event.email}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] ${
                            event.provider === 'google'
                              ? 'border-[#c7f464]/30 bg-[#c7f464]/10 text-[#c7f464]'
                              : 'border-white/10 bg-white/[0.04] text-slate-400'
                          }`}
                        >
                          {event.provider === 'google' ? 'Google' : event.provider || 'Password'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">{formatDate(event.createdAt)}</td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-slate-500" title={event.userAgent || undefined}>
                        {event.ip || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* accounts */}
        <section className={`${cardClass} p-5`} aria-label="Registered accounts">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c7f464]/15 text-[#c7f464]">
                <Users size={15} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Registered accounts &amp; login counts</h2>
                <p className="text-[11px] text-slate-500">
                  {users.length} account{users.length === 1 ? '' : 's'} · sorted by latest activity
                </p>
              </div>
            </div>
            <button type="button" className={secondaryBtn} onClick={() => void copyEmails()} disabled={users.length === 0}>
              {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              {copied ? 'Copied emails' : 'Copy all emails'}
            </button>
          </div>

          <div className="mt-4 overflow-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="bg-[#0a1120] text-[9px] uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-3 py-2.5 font-bold">Email</th>
                  <th className="px-3 py-2.5 font-bold">Name</th>
                  <th className="px-3 py-2.5 font-bold">Sign-in</th>
                  <th className="px-3 py-2.5 text-right font-bold">Logins</th>
                  <th className="px-3 py-2.5 font-bold">Last login</th>
                  <th className="px-3 py-2.5 font-bold">Welcome mail</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-10 text-center text-slate-500">
                      {loading ? 'Loading accounts…' : 'No registered accounts found.'}
                    </td>
                  </tr>
                )}
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-white/[0.06] hover:bg-white/[0.03]">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-6 w-6 rounded-full border border-white/10 object-cover"
                          />
                        ) : (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] font-mono text-[9px] text-slate-300">
                            {(user.name || user.email).slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-200">{user.email}</div>
                          <div className="text-[9px] text-slate-500">
                            Joined {formatShortDate(user.createdAt)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-400">{user.name || '—'}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] ${
                          user.authProvider === 'google'
                            ? 'border-[#c7f464]/30 bg-[#c7f464]/10 text-[#c7f464]'
                            : 'border-white/10 bg-white/[0.04] text-slate-400'
                        }`}
                      >
                        {user.authProvider === 'google' ? 'Google' : user.authProvider || 'Password'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[11px] tabular-nums text-[#c7f464]">
                      {user.loginCount}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">{formatDate(user.lastLoginAt)}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] ${
                          user.welcomeEmailSent
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                        }`}
                      >
                        {user.welcomeEmailSent ? 'Sent' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
