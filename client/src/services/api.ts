const BASE = import.meta.env.VITE_API_URL || '';

export function getAuthToken(): string | null {
  return localStorage.getItem('gmpulse_token');
}

export function setAuthToken(token: string | null): void {
  if (token) localStorage.setItem('gmpulse_token', token);
  else localStorage.removeItem('gmpulse_token');
}

export function getAdminToken(): string | null {
  return localStorage.getItem('gmpx_admin_token');
}

export function setAdminToken(token: string | null): void {
  if (token) localStorage.setItem('gmpx_admin_token', token);
  else localStorage.removeItem('gmpx_admin_token');
}

export interface AdminStats {
  database: boolean;
  dbError: string | null;
  totalUsers: number;
  totalLogins: number;
  usersWithLogins: number;
  active24h: number;
  new7d: number;
  loginsToday: number;
  welcomeSent: number;
  registeredRecipients: number;
  emailConfigured: boolean;
  adminEmail: string;
}

export interface AdminWelcomeResult {
  email: string;
  status: 'sent' | 'skipped' | 'failed';
  message: string;
}

export interface AdminWelcomeJob {
  running: boolean;
  force: boolean;
  startedAt: string;
  finishedAt: string | null;
  total: number;
  processed: number;
  sent: number;
  skipped: number;
  failed: number;
  results: AdminWelcomeResult[];
  error: string | null;
}

export interface AdminWelcomeState {
  job: AdminWelcomeJob | null;
  emailConfigured: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  loginCount: number;
  lastLoginAt: string | null;
  alertEmail: string | null;
  authProvider?: string;
  avatarUrl?: string;
  emailVerified?: boolean;
  welcomeEmailSent?: boolean;
}

export interface AdminLoginEvent {
  id: string;
  email: string;
  ip: string;
  userAgent: string;
  provider?: string;
  createdAt: string;
}

export interface AdminEmailHealth {
  configured: boolean;
  verified: boolean;
  message: string;
  registeredRecipients: number;
}

export interface AdminEmailResult {
  success: boolean;
  message: string;
  sentTo: string[];
  failed: { email: string; error: string }[];
}

const REQUEST_TIMEOUT_MS = 60_000;

async function req<T>(path: string, init?: RequestInit, tokenOverride?: string | null): Promise<T> {
  const token = tokenOverride === undefined ? getAuthToken() : tokenOverride;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') {
      throw new Error('The server took too long to respond. Please try again.');
    }
    throw new Error('Cannot reach the server. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let body: any = {};
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(
        res.ok
          ? 'The server returned an unexpected response. Please try again.'
          : `Request failed (${res.status})`,
      );
    }
  }

  if (!res.ok) throw new Error((body as { error?: string }).error || `Request failed (${res.status})`);
  return (body as { data?: T }).data ?? (body as T);
}

export const api = {
  health: () => req<{ provider: string; demoMode: boolean; refreshIntervalSec: number }>('/api/health'),
  googleLogin: (payload: { idToken: string }) =>
    req<{ user: any; token: string; isNew?: boolean }>(
      '/api/auth/google',
      { method: 'POST', body: JSON.stringify(payload) },
      null,
    ),
  me: () => req<any>('/api/auth/me'),
  updatePreferences: (preferences: Record<string, unknown>) =>
    req<any>('/api/auth/preferences', { method: 'PUT', body: JSON.stringify({ preferences }) }),
  listIpos: (q = '') => req<import('../types/ipo.js').Ipo[]>(`/api/ipos${q}`),
  getIpo: (id: string) => req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}`),
  createIpo: (payload: unknown) => req<import('../types/ipo.js').Ipo>('/api/ipos', { method: 'POST', body: JSON.stringify(payload) }),
  updateIpo: (id: string, payload: unknown) =>
    req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteIpo: (id: string) => req<{ ok: boolean }>(`/api/ipos/${id}`, { method: 'DELETE' }),
  setStatus: (id: string, status: string) =>
    req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  setSubscription: (id: string, payload: unknown) =>
    req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}/subscription`, { method: 'PUT', body: JSON.stringify(payload) }),
  gmp: (id: string) =>
    req<{ gmp: number | null; gmpPct: number | null; estListing: number | null; estProfit: number | null; previousGmp: number | null; change: number | null; change24h: number | null; source: string | null; lastUpdated: string | null; stale: boolean }>(`/api/ipos/${id}/gmp`),
  gmpHistory: async (id: string, range = 'ALL') => {
    const token = getAuthToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/api/ipos/${id}/gmp/history?range=${range}`, { headers });
    if (!res.ok) throw new Error('History request failed');
    const json = await res.json();
    return json as { data: import('../types/ipo.js').GmpPoint[]; stats: import('../types/ipo.js').GmpStats | null };
  },
  subHistory: (id: string) =>
    req<{ retail?: number | null; nii?: number | null; qib?: number | null; employee?: number | null; total?: number | null; label?: string; timestamp: string }[]>(`/api/ipos/${id}/subscription/history`),
  summary: () => req<import('../types/ipo.js').Summary>('/api/dashboard/summary'),
  calendar: (month: string) => req<{ ipoId: string; ipoName: string; type: string; date: string }[]>(`/api/calendar?month=${month}`),
  apply: (id: string, applied: boolean, lotsApplied = 1, issuePrice?: number) =>
    req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify({ applied, lotsApplied, issuePrice }),
    }),
  watchlist: (id: string, watchlisted: boolean) =>
    req<import('../types/ipo.js').Ipo>(`/api/ipos/${id}/watchlist`, {
      method: 'POST',
      body: JSON.stringify({ watchlisted }),
    }),
  syncLive: () => req<{ totalScraped: number; created: number; updated: number; errors: string[] }>('/api/ipos/sync', { method: 'POST' }),
  checkAllotment: (id: string, pan: string) =>
    req<{
      found: boolean;
      status: 'ALLOTTED' | 'NOT_ALLOTTED' | 'PENDING' | 'NOT_FOUND';
      registrar: string;
      companyName: string;
      pan: string;
      applicantName?: string;
      appliedShares?: number;
      allottedShares?: number;
      appNo?: string;
      dpClid?: string;
      message?: string;
      emailSent?: boolean;
      emailRecipient?: string;
    }>(`/api/ipos/${id}/check-allotment`, {
      method: 'POST',
      body: JSON.stringify({ pan }),
    }),
  getRegistrarIssues: () =>
    req<{
      kfintech: { clientId: string; name: string }[];
      mufg: { clientId: string; name: string }[];
      bigshare: { clientId: string; name: string }[];
    }>('/api/ipos/registrar-issues'),
  testEmail: (email: string) =>
    req<{ success: boolean; message: string }>('/api/notify/email-test', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  importBackup: (data: unknown[]) =>
    req<{ imported: number; errors: string[] }>('/api/import', { method: 'POST', body: JSON.stringify({ data }) }),
  adminLogin: (payload: { email: string; password: string }) =>
    req<{ token: string; email: string }>('/api/admin/login', { method: 'POST', body: JSON.stringify(payload) }, null),
  adminStats: () => req<AdminStats>('/api/admin/stats', undefined, getAdminToken()),
  adminUsers: () => req<AdminUser[]>('/api/admin/users', undefined, getAdminToken()),
  adminLogins: (limit = 50) => req<AdminLoginEvent[]>(`/api/admin/logins?limit=${limit}`, undefined, getAdminToken()),
  adminEmailHealth: () => req<AdminEmailHealth>('/api/admin/email-health', undefined, getAdminToken()),
  adminSendEmail: (payload: { to: string; subject: string; text: string }) =>
    req<AdminEmailResult>('/api/admin/send-email', { method: 'POST', body: JSON.stringify(payload) }, getAdminToken()),
  adminWelcomeAll: (force = false) =>
    req<AdminWelcomeState>(
      '/api/admin/welcome-all',
      { method: 'POST', body: JSON.stringify({ force }) },
      getAdminToken(),
    ),
  adminWelcomeAllStatus: () =>
    req<AdminWelcomeState>('/api/admin/welcome-all/status', undefined, getAdminToken()),
};

