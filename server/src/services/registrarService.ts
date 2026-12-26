import https from 'node:https';
import http2 from 'node:http2';
import crypto from 'node:crypto';

export interface AllotmentResult {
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
}

export interface RegistrarIpoOption {
  id: string;
  name: string;
  registrar: string;
}

export type RegistrarKind = 'kfin' | 'mufg' | 'bigshare';

export const REGISTRAR_LABELS: Record<RegistrarKind, string> = {
  kfin: 'KFin Technologies (KFintech)',
  mufg: 'MUFG Intime India (Link Intime)',
  bigshare: 'Bigshare Services',
};

export interface ResolvedRegistrar {
  kind: RegistrarKind | null;
  label: string;
  clientId?: string;
  matchedName?: string;
  listed: boolean;
}

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// In-memory cache of registrar active IPO lists with 2-minute TTL
let kfinCache: { timestamp: number; ipos: { clientId: string; name: string }[] } | null = null;
let mufgCache: { timestamp: number; ipos: { clientId: string; name: string }[] } | null = null;
let bigshareCache: { timestamp: number; ipos: { clientId: string; name: string }[] } | null = null;

interface DetectedRegistrar {
  kind: RegistrarKind;
  label: string;
  clientId?: string;
  matchedName?: string;
}

// Remembers the single registrar resolved for an IPO so list rendering can show
// the same registrar even before the next live sync writes it into notes.
const detectedRegistrarCache = new Map<string, DetectedRegistrar>();

function postJson(url: string, postData: Record<string, unknown>, extraHeaders: Record<string, string> = {}): Promise<{ statusCode?: number; data?: any; body?: string; headers: any }> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const data = JSON.stringify(postData);
    const req = https.request(
      u,
      {
        method: 'POST',
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(data),
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Origin: 'https://in.mpms.mufg.com',
          Referer: 'https://in.mpms.mufg.com/Initial_Offer/public-issues.html',
          'X-Requested-With': 'XMLHttpRequest',
          ...extraHeaders,
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, data: JSON.parse(body), headers: res.headers });
          } catch {
            resolve({ statusCode: res.statusCode, body, headers: res.headers });
          }
        });
      },
    );
    req.on('timeout', () => {
      req.destroy(new Error('Request timed out after 5000ms'));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

/**
 * Bigshare fronted by AWS ELB rejects HTTP/1.1 POSTs; its own status page talks
 * to FetchIpodetails over HTTP/2. Use Node's http2 client for the lookup API.
 */
function postHttp2Json(
  url: string,
  postData: Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
  timeoutMs = 8000,
): Promise<{ statusCode: number; data?: any; body?: string; headers: any }> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const payload = JSON.stringify(postData);
    const client = http2.connect(u.origin);
    let settled = false;
    let statusCode = 0;
    let headers: any = {};
    let body = '';

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { client.destroy(); } catch { /* ignore */ }
      reject(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const finish = (err: Error | null, value?: { statusCode: number; data?: any; body?: string; headers: any }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { client.close(); } catch { /* ignore */ }
      if (err) reject(err);
      else resolve(value!);
    };

    client.on('error', (err) => finish(err));

    try {
      const req = client.request({
        ':method': 'POST',
        ':path': u.pathname + u.search,
        'content-type': 'application/json; charset=utf-8',
        'content-length': Buffer.byteLength(payload),
        'user-agent': BROWSER_UA,
        accept: 'application/json, text/javascript, */*; q=0.01',
        'accept-language': 'en-US,en;q=0.9',
        ...extraHeaders,
      });
      req.on('response', (h) => {
        statusCode = Number(h[':status'] || 0);
        headers = h;
      });
      req.setEncoding('utf8');
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        if (!body) {
          finish(null, { statusCode, data: undefined, body, headers });
          return;
        }
        try {
          finish(null, { statusCode, data: JSON.parse(body), body, headers });
        } catch {
          finish(null, { statusCode, body, headers });
        }
      });
      req.on('error', (err) => finish(err));
      req.end(payload);
    } catch (err) {
      finish(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

function getHttpsText(url: string, timeoutMs = 6000): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { timeout: timeoutMs, headers: { 'User-Agent': BROWSER_UA } },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => resolve(body));
      },
    );
    req.on('timeout', () => req.destroy(new Error(`Request timed out after ${timeoutMs}ms`)));
    req.on('error', reject);
  });
}

function getHttp2Text(url: string, timeoutMs = 6000): Promise<string> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const client = http2.connect(u.origin);
    let settled = false;
    const chunks: Buffer[] = [];

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { client.destroy(); } catch { /* ignore */ }
      reject(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    const finish = (err: Error | null, value?: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { client.close(); } catch { /* ignore */ }
      if (err) reject(err);
      else resolve(value ?? '');
    };

    client.on('error', (err) => finish(err));

    try {
      const req = client.request({
        ':method': 'GET',
        ':path': u.pathname + u.search,
        'user-agent': BROWSER_UA,
        accept: '*/*',
      });
      req.on('response', (h) => {
        const status = Number(h[':status'] || 0);
        if (status >= 400) finish(new Error(`HTTP ${status}`));
      });
      req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
      req.on('end', () => finish(null, Buffer.concat(chunks).toString('utf8')));
      req.on('error', (err) => finish(err));
      req.end();
    } catch (err) {
      finish(err instanceof Error ? err : new Error(String(err)));
    }
  });
}

/** Fetch text over HTTP/2 first (required by some registrar CDNs), then HTTP/1.1. */
async function fetchText(url: string, timeoutMs = 6000): Promise<string> {
  try {
    const text = await getHttp2Text(url, timeoutMs);
    if (text) return text;
  } catch {
    // Fall back to HTTP/1.1 below.
  }
  return getHttpsText(url, timeoutMs);
}

function encryptMufgToken(plainText: string): string {
  const key = Buffer.from('8080808080808080', 'utf8');
  const iv = Buffer.from('8080808080808080', 'utf8');
  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  let encrypted = cipher.update(plainText, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
}

/**
 * Scrape the current list of available IPOs declared on KFintech portal
 */
export async function getKfintechIpos(): Promise<{ clientId: string; name: string }[]> {
  const now = Date.now();
  if (kfinCache && now - kfinCache.timestamp < 120_000) {
    return kfinCache.ipos;
  }

  try {
    const html = await fetchText('https://ipostatus.kfintech.com/', 6000);
    const scriptMatch = html.match(/src="(\.\/static\/js\/main\.[a-f0-9]+\.js)"/);
    if (!scriptMatch) {
      return kfinCache?.ipos || [];
    }

    const jsUrl = 'https://ipostatus.kfintech.com/' + scriptMatch[1].replace(/^\.\//, '');
    const jsCode = await fetchText(jsUrl, 6000);
    const match = jsCode.match(/const\s+rf\s*=\s*JSON\.parse\('(\[.*?\])'\)/);
    if (match) {
      try {
        const list = JSON.parse(match[1]) as { clientId: string; name: string }[];
        kfinCache = { timestamp: now, ipos: list };
        return list;
      } catch {
        // Ignore parse errors
      }
    }
  } catch {
    // Return cached if available
  }
  return kfinCache?.ipos || [];
}

/**
 * Directly query KFintech AWS API gateway for allotment status using PAN
 */
export async function checkKfintechAllotment(clientId: string, pan: string, companyName = ''): Promise<AllotmentResult> {
  const normPan = pan.trim().toUpperCase();
  const url = `https://0uz601ms56.execute-api.ap-south-1.amazonaws.com/prod/api/query?type=pan`;

  return new Promise((resolve) => {
    const req = https.request(
      url,
      {
        method: 'GET',
        headers: {
          reqparam: normPan,
          client_id: clientId,
          Origin: 'https://ipostatus.kfintech.com',
          Referer: 'https://ipostatus.kfintech.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
        },
      },
      (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          try {
            if (res.statusCode !== 200) {
              resolve({
                found: false,
                status: 'PENDING',
                registrar: REGISTRAR_LABELS.kfin,
                companyName,
                pan: normPan,
                message: `Registrar returned status ${res.statusCode}. Allotment may not be finalized yet.`,
              });
              return;
            }

            const json = JSON.parse(body);
            const records = json.data;
            if (!Array.isArray(records) || records.length === 0) {
              resolve({
                found: false,
                status: 'NOT_FOUND',
                registrar: REGISTRAR_LABELS.kfin,
                companyName,
                pan: normPan,
                message: 'No allotment record found for this PAN.',
              });
              return;
            }

            const r = records[0];
            const applied = parseInt(r.App_Shares || '0', 10);
            const allotted = parseInt(r.All_Shares || '0', 10);
            const isAllotted = allotted > 0;

            resolve({
              found: true,
              status: isAllotted ? 'ALLOTTED' : 'NOT_ALLOTTED',
              registrar: REGISTRAR_LABELS.kfin,
              companyName: companyName || 'IPO',
              pan: normPan,
              applicantName: r.Name || undefined,
              appliedShares: applied,
              allottedShares: allotted,
              appNo: r.Appln_No || undefined,
              dpClid: r.DP_CLID || undefined,
              message: isAllotted
                ? `Congratulations! ${allotted} shares allotted to ${r.Name || 'you'}.`
                : `Not allotted. 0 of ${applied} shares allotted. Refund will be credited to bank mandate.`,
            });
          } catch (e) {
            resolve({
              found: false,
              status: 'PENDING',
              registrar: REGISTRAR_LABELS.kfin,
              companyName,
              pan: normPan,
              message: 'Failed to parse registrar response. Allotment calculation may still be processing.',
            });
          }
        });
      },
    );

    req.on('error', (err) => {
      resolve({
        found: false,
        status: 'PENDING',
        registrar: REGISTRAR_LABELS.kfin,
        companyName,
        pan: normPan,
        message: `Network error connecting to registrar: ${err.message}`,
      });
    });

    req.end();
  });
}

/**
 * Scrape the list of active declared IPOs on MUFG Intime India portal
 */
export async function getMufgIpos(): Promise<{ clientId: string; name: string }[]> {
  const now = Date.now();
  if (mufgCache && now - mufgCache.timestamp < 120_000) {
    return mufgCache.ipos;
  }

  try {
    const res = await postJson('https://in.mpms.mufg.com/Initial_Offer/IPO.aspx/GetDetails', {});
    if (res.statusCode === 200 && res.data && res.data.d) {
      const xml = String(res.data.d);
      const list: { clientId: string; name: string }[] = [];
      const tableRegex = /<Table>([\s\S]*?)<\/Table>/g;
      let match;
      while ((match = tableRegex.exec(xml)) !== null) {
        const itemStr = match[1];
        const idMatch = itemStr.match(/<company_id>([^<]+)<\/company_id>/);
        const nameMatch = itemStr.match(/<companyname>([^<]+)<\/companyname>/);
        if (idMatch && nameMatch) {
          list.push({ clientId: idMatch[1].trim(), name: nameMatch[1].trim() });
        }
      }
      mufgCache = { timestamp: now, ipos: list };
      return list;
    }
  } catch {
    // Return cached if available
  }
  return mufgCache?.ipos || [];
}

/**
 * Directly query MUFG Intime India backend API for allotment status using PAN (No CAPTCHA required)
 */
export async function checkMufgAllotment(clientId: string, pan: string, companyName = ''): Promise<AllotmentResult> {
  const normPan = pan.trim().toUpperCase();
  try {
    // 1. Generate token
    const tokenRes = await postJson('https://in.mpms.mufg.com/Initial_Offer/IPO.aspx/generateToken', {});
    const rawToken = tokenRes.data?.d;
    if (!rawToken) {
      return {
        found: false,
        status: 'PENDING',
        registrar: REGISTRAR_LABELS.mufg,
        companyName,
        pan: normPan,
        message: 'Could not obtain security session token from MUFG Intime. Allotment may still be uploading.',
      };
    }

    const encryptedToken = encryptMufgToken(rawToken);
    const cookieHeader: Record<string, string> = {};
    if (tokenRes.headers?.['set-cookie']) {
      const sc = tokenRes.headers['set-cookie'];
      cookieHeader['Cookie'] = Array.isArray(sc) ? sc.join('; ') : String(sc);
    }

    // 2. Query SearchOnPan directly
    const searchRes = await postJson(
      'https://in.mpms.mufg.com/Initial_Offer/IPO.aspx/SearchOnPan',
      {
        clientid: clientId,
        PAN: normPan,
        IFSC: '',
        CHKVAL: '1',
        token: encryptedToken,
      },
      cookieHeader,
    );

    const xmlStr = String(searchRes.data?.d || '');

    // Check for error/no record messages in Table1
    if (xmlStr.includes('<Table1>')) {
      const msgMatch = xmlStr.match(/<Msg>([^<]+)<\/Msg>/);
      const msg = msgMatch ? msgMatch[1] : 'No record found';
      return {
        found: false,
        status: 'NOT_FOUND',
        registrar: REGISTRAR_LABELS.mufg,
        companyName,
        pan: normPan,
        message: msg || 'No allotment record found for this PAN.',
      };
    }

    // Check for allotment details in Table
    if (xmlStr.includes('<Table>')) {
      const nameMatch = xmlStr.match(/<NAME1>([^<]+)<\/NAME1>/);
      const appliedMatch = xmlStr.match(/<SHARES>([^<]+)<\/SHARES>/);
      const allottedMatch = xmlStr.match(/<ALLOT>([^<]+)<\/ALLOT>/);

      const applicantName = nameMatch ? nameMatch[1].trim() : undefined;
      const appliedShares = appliedMatch ? parseInt(appliedMatch[1], 10) : 0;
      const allottedShares = allottedMatch ? parseInt(allottedMatch[1], 10) : 0;
      const isAllotted = allottedShares > 0;

      return {
        found: true,
        status: isAllotted ? 'ALLOTTED' : 'NOT_ALLOTTED',
        registrar: REGISTRAR_LABELS.mufg,
        companyName: companyName || 'IPO',
        pan: normPan,
        applicantName,
        appliedShares,
        allottedShares,
        message: isAllotted
          ? `Congratulations! ${allottedShares} shares allotted to ${applicantName || 'you'}.`
          : `Not allotted. 0 of ${appliedShares} shares allotted. Refund will be credited to bank mandate.`,
      };
    }

    // Empty or no records
    return {
      found: false,
      status: 'NOT_FOUND',
      registrar: REGISTRAR_LABELS.mufg,
      companyName,
      pan: normPan,
      message: 'No allotment record found for this PAN on MUFG Intime.',
    };
  } catch (err: any) {
    return {
      found: false,
      status: 'PENDING',
      registrar: REGISTRAR_LABELS.mufg,
      companyName,
      pan: normPan,
      message: `Network error connecting to MUFG Intime: ${err.message}`,
    };
  }
}

/**
 * Scrape the list of active declared IPOs from Bigshare Services portal dropdown
 */
export async function getBigshareIpos(): Promise<{ clientId: string; name: string }[]> {
  const now = Date.now();
  if (bigshareCache && now - bigshareCache.timestamp < 120_000) {
    return bigshareCache.ipos;
  }

  try {
    const html = await getHttpsText('https://ipo.bigshareonline.com/IPO_Status.html', 6000);
    const list: { clientId: string; name: string }[] = [];
    // Older companies remain in the markup as HTML comments; ignore them.
    const cleanHtml = html.replace(/<!--[\s\S]*?-->/g, '');
    const selectMatch = cleanHtml.match(/<select\s+id=["']ddlCompany["'][^>]*>([\s\S]*?)<\/select>/i);
    if (selectMatch) {
      const optionRegex = /<option\s+value=["']([^"']+)["'][^>]*>([\s\S]*?)<\/option>/gi;
      let m;
      while ((m = optionRegex.exec(selectMatch[1])) !== null) {
        const val = m[1].trim();
        const text = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (val && !text.includes('--Select') && val !== '0') {
          list.push({ clientId: val, name: text });
        }
      }
    }
    bigshareCache = { timestamp: now, ipos: list };
    return list;
  } catch {
    return bigshareCache?.ipos || [];
  }
}

function parseShareCount(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const digits = String(value ?? '').replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

function cleanField(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * Query Bigshare's no-captcha IPO status endpoint using the company id + PAN.
 */
export async function checkBigshareAllotment(clientId: string, pan: string, companyName = ''): Promise<AllotmentResult> {
  const normPan = pan.trim().toUpperCase();
  const label = REGISTRAR_LABELS.bigshare;

  try {
    const res = await postHttp2Json(
      'https://ipo.bigshareonline.com/Data.aspx/FetchIpodetails',
      {
        Applicationno: '',
        Company: clientId,
        SelectionType: 'PN',
        PanNo: normPan,
        txtcsdl: '',
        txtDPID: '',
        txtClId: '',
        ddlType: '0',
        lang: 'en',
      },
      {
        origin: 'https://ipo.bigshareonline.com',
        referer: 'https://ipo.bigshareonline.com/IPO_Status.html',
        'x-requested-with': 'XMLHttpRequest',
      },
      8000,
    );

    if (res.statusCode !== 200) {
      const errBody = res.data as any;
      const msg = cleanField(errBody?.d?.Message || errBody?.Message) || `Bigshare returned status ${res.statusCode}. Allotment may not be finalized yet.`;
      return {
        found: false,
        status: 'PENDING',
        registrar: label,
        companyName,
        pan: normPan,
        message: msg,
      };
    }

    const comp = (res.data?.d ?? res.data) as Record<string, unknown> | undefined;
    if (!comp || typeof comp !== 'object') {
      return {
        found: false,
        status: 'PENDING',
        registrar: label,
        companyName,
        pan: normPan,
        message: 'Bigshare returned an unexpected response. Allotment calculation may still be processing.',
      };
    }

    const status = cleanField(comp.Status).toUpperCase();
    const dpidText = cleanField(comp.DPID);

    if (status === 'NOTFOUND' || (!status && /no data found/i.test(dpidText))) {
      return {
        found: false,
        status: 'NOT_FOUND',
        registrar: label,
        companyName,
        pan: normPan,
        message: 'No allotment record found for this PAN on Bigshare.',
      };
    }

    if (status && status !== 'OK') {
      return {
        found: false,
        status: 'PENDING',
        registrar: label,
        companyName,
        pan: normPan,
        message: cleanField(comp.Message) || dpidText || 'Bigshare could not process the request yet.',
      };
    }

    if (/please enter valid/i.test(dpidText)) {
      return {
        found: false,
        status: 'NOT_FOUND',
        registrar: label,
        companyName,
        pan: normPan,
        message: dpidText,
      };
    }

    let primary: Record<string, unknown> = comp;
    const records = Array.isArray(comp.Records) ? (comp.Records as Record<string, unknown>[]) : [];
    if (records.length > 0) {
      primary = records.find((r) => parseShareCount(r.ALLOTED) > 0) || records[0];
    }

    const appliedShares = parseShareCount(primary.APPLIED ?? comp.APPLIED);
    const allottedShares = parseShareCount(primary.ALLOTED ?? comp.ALLOTED);
    const applicantName = cleanField(primary.Name ?? comp.Name) || undefined;
    const appNo = cleanField(primary.APPLICATION_NO ?? comp.APPLICATION_NO) || undefined;
    const dpClid = cleanField(primary.DPID ?? comp.DPID) || undefined;
    const isAllotted = allottedShares > 0;

    return {
      found: true,
      status: isAllotted ? 'ALLOTTED' : 'NOT_ALLOTTED',
      registrar: label,
      companyName: companyName || 'IPO',
      pan: normPan,
      applicantName,
      appliedShares,
      allottedShares,
      appNo,
      dpClid,
      message: isAllotted
        ? `Congratulations! ${allottedShares} shares allotted to ${applicantName || 'you'}.`
        : `Not allotted. 0 of ${appliedShares} shares allotted. Refund will be credited to bank mandate.`,
    };
  } catch (err: any) {
    return {
      found: false,
      status: 'PENDING',
      registrar: label,
      companyName,
      pan: normPan,
      message: `Network error connecting to Bigshare: ${err?.message || 'Unknown error'}`,
    };
  }
}

/**
 * Bulletproof name cleaner that strips legal suffixes, symbols, and punctuation
 */
export function normalizeIpoName(name: string): string {
  return (name || '')
    .toLowerCase()
    .replace(/\s*-\s*(ipo|sme|mainboard)\b/gi, '')
    .replace(/\s+(public\s+issue|initial\s+public\s+offering|ipo|sme)\b/gi, '')
    .replace(/\s+(india|private|pvt|limited|ltd|corp|corporation|industries|holdings|enterprises)\b/gi, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function nameMatchScore(siteName: string, registrarName: string): number {
  const a = normalizeIpoName(siteName);
  const b = normalizeIpoName(registrarName);

  if (!a || !b) return 0;

  // 1. Direct equality or substring containment
  if (a === b) return 100;
  if (a.includes(b) || b.includes(a)) {
    const minLen = Math.min(a.length, b.length);
    const maxLen = Math.max(a.length, b.length);
    return 70 + Math.round((minLen / maxLen) * 20);
  }

  // 2. Token overlap (if 60%+ of words match)
  const aTokens = a.split(' ').filter((w) => w.length > 2);
  const bTokens = b.split(' ').filter((w) => w.length > 2);

  if (aTokens.length === 0 || bTokens.length === 0) return 0;

  const matchCount = aTokens.filter((token) => bTokens.some((bt) => bt.includes(token) || token.includes(bt))).length;
  const ratioA = matchCount / aTokens.length;
  const ratioB = matchCount / bTokens.length;

  if (ratioA >= 0.6 || ratioB >= 0.6) return Math.round(Math.max(ratioA, ratioB) * 50);
  return 0;
}

/**
 * Robust bidirectional and token-overlap fuzzy matcher
 */
export function isNameMatch(siteName: string, registrarName: string): boolean {
  return nameMatchScore(siteName, registrarName) > 0;
}

/** Map free-form registrar text to exactly one supported platform, or null. */
export function registrarKindFromText(text?: string | null): RegistrarKind | null {
  const t = (text || '').toLowerCase();
  if (!t) return null;
  const kinds: RegistrarKind[] = [];
  if (t.includes('kfin')) kinds.push('kfin');
  if (t.includes('bigshare')) kinds.push('bigshare');
  if (t.includes('mufg') || /link\s*intime/.test(t)) kinds.push('mufg');
  return kinds.length === 1 ? kinds[0] : null;
}

/** Human-readable single-registrar label; null when the text is ambiguous. */
export function canonicalRegistrarName(text?: string | null): string | null {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;
  const kind = registrarKindFromText(trimmed);
  if (kind) return REGISTRAR_LABELS[kind];
  // If it mentions one of the supported platforms but resolved to none, it was ambiguous.
  if (/kfin|bigshare|mufg|link\s*intime/i.test(trimmed)) return null;
  return trimmed;
}

/** Reads `Registrar: ...` from the pipe/newline separated IPO notes string. */
export function extractRegistrarFromNotes(notes?: string | null): string | null {
  if (!notes) return null;
  const m = notes.match(/Registrar\s*:\s*([^|\n;]+)/i);
  const val = m ? m[1].trim() : '';
  return val || null;
}

const KNOWN_REGISTRAR_MAPPINGS: Record<string, RegistrarKind> = {
  rentomojo: 'kfin',
  'ss retail': 'kfin',
  steamhouse: 'kfin',
  'lcc projects': 'kfin',
  'century business': 'kfin',
  'jindal supreme': 'bigshare',
  jindal: 'bigshare',
  apana: 'bigshare',
  'vinod texworld': 'bigshare',
  vinod: 'bigshare',
  pranav: 'mufg',
  prasol: 'mufg',
  klm: 'mufg',
  kosamattam: 'mufg',
};

function knownMappingFor(companyOrIpoName: string): RegistrarKind | null {
  const norm = normalizeIpoName(companyOrIpoName);
  if (!norm) return null;
  for (const [key, kind] of Object.entries(KNOWN_REGISTRAR_MAPPINGS)) {
    if (norm === key || norm.includes(key) || (norm.length >= 3 && key.includes(norm))) {
      return kind;
    }
  }
  return null;
}

function rememberDetected(
  name: string,
  entry: { kind: RegistrarKind | null; label: string; clientId?: string; matchedName?: string },
): void {
  if (!entry.kind) return;
  const stored: DetectedRegistrar = {
    kind: entry.kind,
    label: entry.label,
    clientId: entry.clientId,
    matchedName: entry.matchedName,
  };
  const key = normalizeIpoName(name);
  if (key) detectedRegistrarCache.set(key, stored);
  if (entry.matchedName) {
    const matchedKey = normalizeIpoName(entry.matchedName);
    if (matchedKey) detectedRegistrarCache.set(matchedKey, stored);
  }
}

function lookupDetected(name: string): DetectedRegistrar | null {
  const key = normalizeIpoName(name);
  if (!key) return null;
  const exact = detectedRegistrarCache.get(key);
  if (exact) return exact;
  for (const [k, v] of detectedRegistrarCache) {
    if (isNameMatch(k, name)) return v;
  }
  return null;
}

/**
 * Synchronous registrar guess used for list rendering. Returns one registrar
 * name or null; never returns a combined "KFintech / MUFG" label.
 */
export function guessRegistrarName(
  companyOrIpoName: string,
  notes?: string | null,
  knownRegistrar?: string | null,
): string | null {
  const fromNotes = extractRegistrarFromNotes(notes);
  if (fromNotes) {
    const canonical = canonicalRegistrarName(fromNotes);
    if (canonical) return canonical;
  }

  const explicit = (knownRegistrar || '').trim();
  if (explicit) {
    const canonical = canonicalRegistrarName(explicit);
    if (canonical && !/unknown|\btba\b/i.test(canonical)) return canonical;
  }

  const cached = lookupDetected(companyOrIpoName);
  if (cached) return cached.label;

  const mappedKind = knownMappingFor(companyOrIpoName);
  if (mappedKind) return REGISTRAR_LABELS[mappedKind];

  return null;
}

function findBestMatch(
  list: { clientId: string; name: string }[],
  name: string,
): { item: { clientId: string; name: string }; score: number } | null {
  let best: { item: { clientId: string; name: string }; score: number } | null = null;
  for (const item of list) {
    const score = nameMatchScore(name, item.name);
    if (score > 0 && (!best || score > best.score)) {
      best = { item, score };
    }
  }
  return best;
}

async function getRegistrarList(kind: RegistrarKind): Promise<{ clientId: string; name: string }[]> {
  if (kind === 'kfin') return getKfintechIpos();
  if (kind === 'mufg') return getMufgIpos();
  return getBigshareIpos();
}

/**
 * Identify and resolve the ONE registrar platform that publishes results for
 * this IPO. Active dropdown lists are inspected only to find which platform
 * lists the issue; the allotment query itself is then sent to that platform only.
 */
export async function resolveRegistrar(
  companyOrIpoName: string,
  knownRegistrar?: string | null,
): Promise<ResolvedRegistrar | null> {
  const query = (companyOrIpoName || '').trim();
  const trimmedKnown = (knownRegistrar || '').trim();
  const knownKind = registrarKindFromText(trimmedKnown);

  if (trimmedKnown && !knownKind) {
    const mentionsSupported = /kfin|bigshare|mufg|link\s*intime/i.test(trimmedKnown);
    if (!mentionsSupported && !/unknown|\btba\b/i.test(trimmedKnown)) {
      return { kind: null, label: trimmedKnown, listed: false };
    }
  }

  const cached = lookupDetected(query);

  if (knownKind) {
    const label = REGISTRAR_LABELS[knownKind];
    const list = await getRegistrarList(knownKind).catch(() => []);
    const match = findBestMatch(list, query);
    if (match) {
      const resolved: ResolvedRegistrar = {
        kind: knownKind,
        label,
        clientId: match.item.clientId,
        matchedName: match.item.name,
        listed: true,
      };
      rememberDetected(query, resolved);
      return resolved;
    }
    if (cached && cached.kind === knownKind && cached.clientId) {
      return {
        kind: knownKind,
        label,
        clientId: cached.clientId,
        matchedName: cached.matchedName,
        listed: false,
      };
    }
    return { kind: knownKind, label, listed: false };
  }

  const [kfin, mufg, bigshare] = await Promise.all([
    getKfintechIpos().catch(() => []),
    getMufgIpos().catch(() => []),
    getBigshareIpos().catch(() => []),
  ]);

  const candidates: { kind: RegistrarKind; item: { clientId: string; name: string }; score: number }[] = [];
  const kfinMatch = findBestMatch(kfin, query);
  if (kfinMatch) candidates.push({ kind: 'kfin', ...kfinMatch });
  const mufgMatch = findBestMatch(mufg, query);
  if (mufgMatch) candidates.push({ kind: 'mufg', ...mufgMatch });
  const bigshareMatch = findBestMatch(bigshare, query);
  if (bigshareMatch) candidates.push({ kind: 'bigshare', ...bigshareMatch });

  const mappedKind = knownMappingFor(query);

  if (candidates.length > 0) {
    candidates.sort((a, b) => {
      if (mappedKind) {
        if (a.kind === mappedKind && b.kind !== mappedKind) return -1;
        if (b.kind === mappedKind && a.kind !== mappedKind) return 1;
      }
      return b.score - a.score;
    });
    const chosen = candidates[0];
    const label = REGISTRAR_LABELS[chosen.kind];
    const resolved: ResolvedRegistrar = {
      kind: chosen.kind,
      label,
      clientId: chosen.item.clientId,
      matchedName: chosen.item.name,
      listed: true,
    };
    rememberDetected(query, resolved);
    return resolved;
  }

  if (mappedKind) {
    const label = REGISTRAR_LABELS[mappedKind];
    const sameCached = cached && cached.kind === mappedKind ? cached : null;
    const resolved: ResolvedRegistrar = {
      kind: mappedKind,
      label,
      clientId: sameCached?.clientId,
      matchedName: sameCached?.matchedName,
      listed: false,
    };
    rememberDetected(query, resolved);
    return resolved;
  }

  if (cached) {
    return { ...cached, listed: false };
  }

  return null;
}

/**
 * Identify the registrar taking care of an IPO issue (never ambiguous).
 */
export async function identifyRegistrar(companyOrIpoName: string, knownRegistrar?: string | null): Promise<string> {
  const guessed = guessRegistrarName(companyOrIpoName, undefined, knownRegistrar);
  if (guessed) return guessed;
  const resolved = await resolveRegistrar(companyOrIpoName, knownRegistrar);
  return resolved?.label || 'Registrar TBA';
}

/**
 * Universal allotment checker: resolves the single registrar for the IPO and
 * queries only that registrar's allotment API.
 */
export async function checkIpoAllotment(companyOrIpoName: string, pan: string, knownRegistrar?: string | null): Promise<AllotmentResult> {
  const normPan = pan.trim().toUpperCase();
  const resolved = await resolveRegistrar(companyOrIpoName, knownRegistrar);

  if (!resolved) {
    return {
      found: false,
      status: 'PENDING',
      registrar: 'Registrar TBA',
      companyName: companyOrIpoName,
      pan: normPan,
      message: `Registrar for ${companyOrIpoName} could not be identified yet. Automated polling will detect the single registrar platform as soon as it is announced.`,
    };
  }

  if (!resolved.kind) {
    return {
      found: false,
      status: 'PENDING',
      registrar: resolved.label,
      companyName: companyOrIpoName,
      pan: normPan,
      message: `Allotment for ${companyOrIpoName} is handled by ${resolved.label}, which is not supported for automated checks in IPOX.`,
    };
  }

  if (!resolved.clientId) {
    return {
      found: false,
      status: 'PENDING',
      registrar: resolved.label,
      companyName: companyOrIpoName,
      pan: normPan,
      message: `Allotment for ${companyOrIpoName} has not yet been declared on ${resolved.label}. Automated polling will check continuously.`,
    };
  }

  const displayName = resolved.matchedName || companyOrIpoName;
  if (resolved.kind === 'kfin') {
    return checkKfintechAllotment(resolved.clientId, normPan, displayName);
  }
  if (resolved.kind === 'mufg') {
    return checkMufgAllotment(resolved.clientId, normPan, displayName);
  }
  return checkBigshareAllotment(resolved.clientId, normPan, displayName);
}
