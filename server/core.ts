import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { MenuFile } from '../src/types/liveMenu.ts';

export const SESSION_COOKIE_NAME = 'asmak_admin_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_HISTORY_SNAPSHOTS = 20;

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LIVE_MENU_FILE = path.join(DATA_DIR, 'live_menu.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const SEED_MENU_FILE = path.resolve(process.cwd(), 'public', 'menu.json');

interface SessionPayload {
  username: string;
  exp: number;
}

interface ApiResult {
  status: number;
  body: unknown;
  setCookie?: string;
}

function getAdminCredentials(): { username: string; password: string } {
  return {
    username: (process.env.ADMIN_USERNAME || 'asmak_admin').trim(),
    password: (process.env.ADMIN_PASSWORD || 'AsmakNile2027').trim(),
  };
}

function getSessionSecret(): string {
  const { username, password } = getAdminCredentials();
  return (
    process.env.SESSION_SECRET ||
    crypto.createHash('sha256').update(`${username}:${password}:asmak-elnile`).digest('hex')
  );
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.username || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    out[key] = decodeURIComponent(val);
  }
  return out;
}

export function getSessionFromCookie(cookieHeader: string | null | undefined): SessionPayload | null {
  const cookies = parseCookies(cookieHeader);
  return verifyToken(cookies[SESSION_COOKIE_NAME]);
}

function buildCookieHeader(value: string, maxAge: number, isSecure: boolean): string {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

function isNetlifyRuntime(): boolean {
  return Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT);
}

async function readSeedMenu(): Promise<MenuFile> {
  const raw = await fs.readFile(SEED_MENU_FILE, 'utf8');
  return JSON.parse(raw) as MenuFile;
}

// ── Storage Adapter (Netlify Blobs in prod, local JSON file in dev/VPS) ──
async function readLiveMenuFromStorage(): Promise<MenuFile | null> {
  if (isNetlifyRuntime()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('asmak-elnile-menu');
    const data = await store.get('live_menu', { type: 'json' });
    return (data as MenuFile | null) ?? null;
  }
  try {
    const raw = await fs.readFile(LIVE_MENU_FILE, 'utf8');
    return JSON.parse(raw) as MenuFile;
  } catch {
    return null;
  }
}

async function writeLiveMenuToStorage(menu: MenuFile): Promise<void> {
  if (isNetlifyRuntime()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('asmak-elnile-menu');
    await store.setJSON('live_menu', menu);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(LIVE_MENU_FILE, `${JSON.stringify(menu, null, 2)}\n`, 'utf8');
}

async function readHistoryFromStorage(): Promise<MenuFile[]> {
  if (isNetlifyRuntime()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('asmak-elnile-menu');
    const data = await store.get('history', { type: 'json' });
    return Array.isArray(data) ? (data as MenuFile[]) : [];
  }
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as MenuFile[]) : [];
  } catch {
    return [];
  }
}

async function writeHistoryToStorage(history: MenuFile[]): Promise<void> {
  const trimmed = history.slice(0, MAX_HISTORY_SNAPSHOTS);
  if (isNetlifyRuntime()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('asmak-elnile-menu');
    await store.setJSON('history', trimmed);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(HISTORY_FILE, `${JSON.stringify(trimmed, null, 2)}\n`, 'utf8');
}

export async function getOrSeedLiveMenu(): Promise<MenuFile> {
  const existing = await readLiveMenuFromStorage();
  if (existing) return existing;
  const seed = await readSeedMenu();
  await writeLiveMenuToStorage(seed);
  return seed;
}

// ── Route Handlers ────────────────────────────────────────
export async function handleApiRequest(params: {
  method: string;
  pathname: string;
  cookieHeader: string | null | undefined;
  bodyText: string;
  isSecure: boolean;
}): Promise<ApiResult> {
  const { method, pathname, cookieHeader, bodyText, isSecure } = params;
  const normalizedPath = pathname.replace(/\/+$/, '');

  // Auth status check
  if (normalizedPath === '/api/auth' && method === 'GET') {
    const session = getSessionFromCookie(cookieHeader);
    if (!session) {
      return { status: 401, body: { authenticated: false } };
    }
    return { status: 200, body: { authenticated: true, username: session.username } };
  }

  // Login
  if (normalizedPath === '/api/auth' && method === 'POST') {
    let parsed: { username?: string; password?: string } = {};
    try {
      parsed = JSON.parse(bodyText || '{}') as { username?: string; password?: string };
    } catch {
      return { status: 400, body: { error: 'صيغة الطلب غير صالحة' } };
    }
    const creds = getAdminCredentials();
    const userOk = (parsed.username ?? '').trim().toLowerCase() === creds.username.toLowerCase();
    const passOk = (parsed.password ?? '').trim() === creds.password;
    if (!userOk || !passOk) {
      return { status: 401, body: { error: 'اسم المستخدم أو كلمة المرور غير صحيحة' } };
    }
    const token = signToken({
      username: creds.username,
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    return {
      status: 200,
      body: { authenticated: true, username: creds.username },
      setCookie: buildCookieHeader(token, SESSION_MAX_AGE_SECONDS, isSecure),
    };
  }

  // Logout
  if (normalizedPath === '/api/auth' && method === 'DELETE') {
    return {
      status: 200,
      body: { authenticated: false },
      setCookie: buildCookieHeader('', 0, isSecure),
    };
  }

  // Public GET /api/menu (auto-seeds on first run)
  if (normalizedPath === '/api/menu' && method === 'GET') {
    const menu = await getOrSeedLiveMenu();
    const history = await readHistoryFromStorage();
    return {
      status: 200,
      body: {
        menu,
        historyCount: history.length,
        storageMode: isNetlifyRuntime() ? 'netlify-blobs' : 'local-file',
      },
    };
  }

  // Protected POST /api/menu (save new snapshot + push old to history)
  if (normalizedPath === '/api/menu' && method === 'POST') {
    const session = getSessionFromCookie(cookieHeader);
    if (!session) {
      return { status: 401, body: { error: 'غير مصرح — سجل الدخول أولاً' } };
    }
    let payload: MenuFile;
    try {
      payload = JSON.parse(bodyText || '{}') as MenuFile;
    } catch {
      return { status: 400, body: { error: 'بيانات المنيو غير صالحة' } };
    }
    if (!Array.isArray(payload.categories) || !payload.settings) {
      return { status: 400, body: { error: 'مخطط المنيو غير مكتمل' } };
    }

    const current = await getOrSeedLiveMenu();
    const history = await readHistoryFromStorage();
    const nextHistory = [current, ...history].slice(0, MAX_HISTORY_SNAPSHOTS);

    const nextMenu: MenuFile = {
      ...payload,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: session.username,
    };

    await writeHistoryToStorage(nextHistory);
    await writeLiveMenuToStorage(nextMenu);

    return {
      status: 200,
      body: { menu: nextMenu, historyCount: nextHistory.length },
    };
  }

  // Protected POST /api/menu/rollback (restore latest history snapshot)
  if (normalizedPath === '/api/menu/rollback' && method === 'POST') {
    const session = getSessionFromCookie(cookieHeader);
    if (!session) {
      return { status: 401, body: { error: 'غير مصرح — سجل الدخول أولاً' } };
    }
    const history = await readHistoryFromStorage();
    if (history.length === 0) {
      return { status: 400, body: { error: 'لا توجد نسخة سابقة للرجوع إليها' } };
    }
    const [previous, ...rest] = history;
    const restored: MenuFile = {
      ...previous,
      updatedAt: new Date().toISOString(),
      updatedBy: session.username,
    };
    await writeLiveMenuToStorage(restored);
    await writeHistoryToStorage(rest);

    return {
      status: 200,
      body: { menu: restored, historyCount: rest.length },
    };
  }

  return { status: 404, body: { error: 'المسار غير موجود' } };
}
