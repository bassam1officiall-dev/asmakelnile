import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { del, list, put } from '@vercel/blob';
import type { MenuFile } from '../src/types/liveMenu.ts';

export const SESSION_COOKIE_NAME = 'asmak_admin_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_HISTORY_SNAPSHOTS = 20;

const LIVE_MENU_BLOB_KEY = 'live_menu.json';
const HISTORY_BLOB_PREFIX = 'history/live_menu-';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_LIVE_MENU_FILE = path.join(DATA_DIR, 'live_menu.json');
const LOCAL_HISTORY_DIR = path.join(DATA_DIR, 'history');
const SEED_MENU_FILE = path.resolve(process.cwd(), 'public', 'menu.json');

interface SessionPayload {
  username: string;
  exp: number;
}

export interface ApiResult {
  status: number;
  body: unknown;
  setCookie?: string;
}

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL);
}

function useVercelBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function getMissingAuthEnvVars(): string[] {
  const missing: string[] = [];
  if (!process.env.ADMIN_USERNAME?.trim()) missing.push('ADMIN_USERNAME');
  if (!process.env.ADMIN_PASSWORD?.trim()) missing.push('ADMIN_PASSWORD');
  if (!process.env.AUTH_SECRET?.trim()) missing.push('AUTH_SECRET');
  return missing;
}

function getAuthConfig(): { username: string; password: string; secret: string } {
  const missing = getMissingAuthEnvVars();
  if (missing.length > 0) {
    throw new Error(`إعدادات السيرفر ناقصة — أضف متغيرات البيئة: ${missing.join(', ')}`);
  }
  return {
    username: process.env.ADMIN_USERNAME!.trim(),
    password: process.env.ADMIN_PASSWORD!.trim(),
    secret: process.env.AUTH_SECRET!.trim(),
  };
}

function ensureStorageAvailable(): void {
  if (isVercelRuntime() && !useVercelBlob()) {
    throw new Error(
      'إعدادات التخزين ناقصة — اربط Vercel Blob store لتوليد متغير BLOB_READ_WRITE_TOKEN.'
    );
  }
}

function signToken(payload: SessionPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined, secret: string): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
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

function getSessionFromCookie(
  cookieHeader: string | null | undefined,
  secret: string
): SessionPayload | null {
  const cookies = parseCookies(cookieHeader);
  return verifyToken(cookies[SESSION_COOKIE_NAME], secret);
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

async function readSeedMenu(): Promise<MenuFile> {
  const raw = await fs.readFile(SEED_MENU_FILE, 'utf8');
  return JSON.parse(raw) as MenuFile;
}

function parseVersionFromKey(key: string): number {
  const match = key.match(/live_menu-(\d+)\.json$/);
  return match ? Number(match[1]) : 0;
}

// ── Storage Adapter (Vercel Blob when BLOB_READ_WRITE_TOKEN is set; local ./data/*.json otherwise) ──
async function readLiveMenu(): Promise<MenuFile | null> {
  ensureStorageAvailable();
  if (useVercelBlob()) {
    const { blobs } = await list({ prefix: LIVE_MENU_BLOB_KEY });
    const exact = blobs.find((b) => b.pathname === LIVE_MENU_BLOB_KEY);
    if (!exact) return null;
    const res = await fetch(`${exact.url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as MenuFile;
  }
  try {
    const raw = await fs.readFile(LOCAL_LIVE_MENU_FILE, 'utf8');
    return JSON.parse(raw) as MenuFile;
  } catch {
    return null;
  }
}

async function writeLiveMenu(menu: MenuFile): Promise<void> {
  ensureStorageAvailable();
  const payload = `${JSON.stringify(menu, null, 2)}\n`;
  if (useVercelBlob()) {
    await put(LIVE_MENU_BLOB_KEY, payload, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json; charset=utf-8',
    });
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_LIVE_MENU_FILE, payload, 'utf8');
}

async function pushHistorySnapshot(snapshot: MenuFile): Promise<number> {
  ensureStorageAvailable();
  const key = `${HISTORY_BLOB_PREFIX}${snapshot.version}.json`;
  const payload = `${JSON.stringify(snapshot, null, 2)}\n`;

  if (useVercelBlob()) {
    await put(key, payload, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json; charset=utf-8',
    });
    const { blobs } = await list({ prefix: HISTORY_BLOB_PREFIX });
    const sorted = blobs
      .slice()
      .sort((a, b) => parseVersionFromKey(b.pathname) - parseVersionFromKey(a.pathname));
    const toDelete = sorted.slice(MAX_HISTORY_SNAPSHOTS);
    if (toDelete.length > 0) {
      await del(toDelete.map((b) => b.url));
    }
    return Math.min(sorted.length, MAX_HISTORY_SNAPSHOTS);
  }

  await fs.mkdir(LOCAL_HISTORY_DIR, { recursive: true });
  await fs.writeFile(
    path.join(LOCAL_HISTORY_DIR, `live_menu-${snapshot.version}.json`),
    payload,
    'utf8'
  );
  const files = (await fs.readdir(LOCAL_HISTORY_DIR))
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => parseVersionFromKey(b) - parseVersionFromKey(a));
  for (const stale of files.slice(MAX_HISTORY_SNAPSHOTS)) {
    await fs.rm(path.join(LOCAL_HISTORY_DIR, stale), { force: true });
  }
  return Math.min(files.length, MAX_HISTORY_SNAPSHOTS);
}

async function getHistoryCount(): Promise<number> {
  ensureStorageAvailable();
  if (useVercelBlob()) {
    const { blobs } = await list({ prefix: HISTORY_BLOB_PREFIX });
    return blobs.length;
  }
  try {
    const files = await fs.readdir(LOCAL_HISTORY_DIR);
    return files.filter((f) => f.endsWith('.json')).length;
  } catch {
    return 0;
  }
}

async function popLatestHistorySnapshot(): Promise<{
  snapshot: MenuFile | null;
  remainingCount: number;
}> {
  ensureStorageAvailable();
  if (useVercelBlob()) {
    const { blobs } = await list({ prefix: HISTORY_BLOB_PREFIX });
    const sorted = blobs
      .slice()
      .sort((a, b) => parseVersionFromKey(b.pathname) - parseVersionFromKey(a.pathname));
    if (sorted.length === 0) {
      return { snapshot: null, remainingCount: 0 };
    }
    const latest = sorted[0];
    const res = await fetch(`${latest.url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('تعذر قراءة النسخة السابقة من Vercel Blob.');
    }
    const snapshot = (await res.json()) as MenuFile;
    await del(latest.url);
    return { snapshot, remainingCount: Math.max(0, sorted.length - 1) };
  }

  try {
    const files = (await fs.readdir(LOCAL_HISTORY_DIR))
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => parseVersionFromKey(b) - parseVersionFromKey(a));
    if (files.length === 0) {
      return { snapshot: null, remainingCount: 0 };
    }
    const latestPath = path.join(LOCAL_HISTORY_DIR, files[0]);
    const raw = await fs.readFile(latestPath, 'utf8');
    await fs.rm(latestPath, { force: true });
    return {
      snapshot: JSON.parse(raw) as MenuFile,
      remainingCount: Math.max(0, files.length - 1),
    };
  } catch {
    return { snapshot: null, remainingCount: 0 };
  }
}

export async function getOrSeedLiveMenu(): Promise<MenuFile> {
  const existing = await readLiveMenu();
  if (existing) return existing;
  const seed = await readSeedMenu();
  await writeLiveMenu(seed);
  return seed;
}

// ── Route Handlers ────────────────────────────────────────
export async function handleAuthRequest(params: {
  method: string;
  cookieHeader: string | null | undefined;
  bodyText: string;
  isSecure: boolean;
}): Promise<ApiResult> {
  const { method, cookieHeader, bodyText, isSecure } = params;

  let creds: { username: string; password: string; secret: string };
  try {
    creds = getAuthConfig();
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'إعدادات السيرفر ناقصة' },
    };
  }

  if (method === 'GET') {
    const session = getSessionFromCookie(cookieHeader, creds.secret);
    if (!session) return { status: 401, body: { authenticated: false } };
    return { status: 200, body: { authenticated: true, username: session.username } };
  }

  if (method === 'POST') {
    let parsed: { username?: string; password?: string } = {};
    try {
      parsed = JSON.parse(bodyText || '{}') as { username?: string; password?: string };
    } catch {
      return { status: 400, body: { error: 'صيغة الطلب غير صالحة' } };
    }
    const userOk = (parsed.username ?? '').trim().toLowerCase() === creds.username.toLowerCase();
    const passOk = (parsed.password ?? '').trim() === creds.password;
    if (!userOk || !passOk) {
      return { status: 401, body: { error: 'اسم المستخدم أو كلمة المرور غير صحيحة' } };
    }
    const token = signToken(
      {
        username: creds.username,
        exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
      },
      creds.secret
    );
    return {
      status: 200,
      body: { authenticated: true, username: creds.username },
      setCookie: buildCookieHeader(token, SESSION_MAX_AGE_SECONDS, isSecure),
    };
  }

  if (method === 'DELETE') {
    return {
      status: 200,
      body: { authenticated: false },
      setCookie: buildCookieHeader('', 0, isSecure),
    };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

export async function handleMenuRequest(params: {
  method: string;
  cookieHeader: string | null | undefined;
  bodyText: string;
}): Promise<ApiResult> {
  const { method, cookieHeader, bodyText } = params;

  try {
    ensureStorageAvailable();
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'إعدادات التخزين ناقصة' },
    };
  }

  if (method === 'GET') {
    const menu = await getOrSeedLiveMenu();
    const historyCount = await getHistoryCount();
    return {
      status: 200,
      body: {
        menu,
        historyCount,
        storageMode: useVercelBlob() ? 'vercel-blob' : 'local-file',
      },
    };
  }

  if (method === 'POST') {
    let creds: { username: string; password: string; secret: string };
    try {
      creds = getAuthConfig();
    } catch (err) {
      return {
        status: 500,
        body: { error: err instanceof Error ? err.message : 'إعدادات السيرفر ناقصة' },
      };
    }

    const session = getSessionFromCookie(cookieHeader, creds.secret);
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
    const historyCount = await pushHistorySnapshot(current);

    const nextMenu: MenuFile = {
      ...payload,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: session.username,
    };

    await writeLiveMenu(nextMenu);
    return { status: 200, body: { menu: nextMenu, historyCount } };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

export async function handleRollbackRequest(params: {
  method: string;
  cookieHeader: string | null | undefined;
}): Promise<ApiResult> {
  const { method, cookieHeader } = params;
  if (method !== 'POST') {
    return { status: 405, body: { error: 'Method not allowed' } };
  }

  let creds: { username: string; password: string; secret: string };
  try {
    creds = getAuthConfig();
    ensureStorageAvailable();
  } catch (err) {
    return {
      status: 500,
      body: { error: err instanceof Error ? err.message : 'إعدادات السيرفر ناقصة' },
    };
  }

  const session = getSessionFromCookie(cookieHeader, creds.secret);
  if (!session) {
    return { status: 401, body: { error: 'غير مصرح — سجل الدخول أولاً' } };
  }

  const { snapshot, remainingCount } = await popLatestHistorySnapshot();
  if (!snapshot) {
    return { status: 400, body: { error: 'لا توجد نسخة سابقة للرجوع إليها' } };
  }

  const restored: MenuFile = {
    ...snapshot,
    updatedAt: new Date().toISOString(),
    updatedBy: session.username,
  };
  await writeLiveMenu(restored);

  return {
    status: 200,
    body: { menu: restored, historyCount: remainingCount },
  };
}
