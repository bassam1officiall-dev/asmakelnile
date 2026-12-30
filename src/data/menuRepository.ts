import type { MenuFile } from '../types/liveMenu';

export const MENU_CACHE_KEY = 'asmak-elnile-live-menu-cache-v3';
export const MENU_PREVIEW_KEY = 'asmak-elnile-menu-preview-draft-v1';

export interface MenuApiResponse {
  menu: MenuFile;
  historyCount: number;
  storageMode?: 'netlify-blobs' | 'local-file';
}

export interface AuthStatusResponse {
  authenticated: boolean;
  username?: string;
  error?: string;
}

function isValidMenuFile(value: unknown): value is MenuFile {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<MenuFile>;
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.updatedAt === 'string' &&
    typeof candidate.updatedBy === 'string' &&
    Array.isArray(candidate.categories) &&
    Boolean(candidate.settings)
  );
}

export function readCachedMenu(): MenuFile | null {
  try {
    const raw = localStorage.getItem(MENU_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidMenuFile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCachedMenu(menu: MenuFile): void {
  try {
    localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(menu));
  } catch {
    // Ignore storage quota errors
  }
}

export function savePreviewDraft(menu: MenuFile): void {
  try {
    localStorage.setItem(MENU_PREVIEW_KEY, JSON.stringify(menu));
  } catch {
    // Ignore storage quota errors
  }
}

export function readPreviewDraft(): MenuFile | null {
  try {
    const raw = localStorage.getItem(MENU_PREVIEW_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidMenuFile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearPreviewDraft(): void {
  try {
    localStorage.removeItem(MENU_PREVIEW_KEY);
  } catch {
    // Ignore
  }
}

export async function checkAuthSession(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    return { authenticated: false };
  }
  return (await res.json()) as AuthStatusResponse;
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = (await res.json()) as AuthStatusResponse;
  if (!res.ok) {
    throw new Error(data.error || 'اسم المستخدم أو كلمة المرور غير صحيحة');
  }
  return data;
}

export async function logoutAdmin(): Promise<void> {
  await fetch('/api/auth', {
    method: 'DELETE',
    credentials: 'include',
  });
}

export async function fetchPublicMenu(): Promise<{
  menu: MenuFile;
  historyCount: number;
  storageMode?: 'netlify-blobs' | 'local-file';
  isPreview: boolean;
}> {
  const isPreviewMode =
    new URLSearchParams(window.location.search).get('preview') === '1';

  if (isPreviewMode) {
    const draft = readPreviewDraft();
    if (draft) {
      return { menu: draft, historyCount: 0, isPreview: true };
    }
  }

  try {
    const res = await fetch('/api/menu', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as MenuApiResponse;
    if (!isValidMenuFile(data.menu)) {
      throw new Error('صيغة المنيو المستلمة غير صالحة');
    }
    writeCachedMenu(data.menu);
    return {
      menu: data.menu,
      historyCount: data.historyCount ?? 0,
      storageMode: data.storageMode,
      isPreview: false,
    };
  } catch {
    // Offline fallback: localStorage cache first, then static /menu.json
    const cached = readCachedMenu();
    if (cached) {
      return { menu: cached, historyCount: 0, isPreview: false };
    }
    const fallbackRes = await fetch('/menu.json', { cache: 'no-cache' });
    if (!fallbackRes.ok) {
      throw new Error('تعذر تحميل المنيو — لا يوجد اتصال بالإنترنت ولا نسخة محفوظة.');
    }
    const fallbackMenu = (await fallbackRes.json()) as MenuFile;
    if (!isValidMenuFile(fallbackMenu)) {
      throw new Error('ملف المنيو الاحتياطي غير صالح');
    }
    writeCachedMenu(fallbackMenu);
    return { menu: fallbackMenu, historyCount: 0, isPreview: false };
  }
}

export async function saveLiveMenu(menu: MenuFile): Promise<MenuApiResponse> {
  const res = await fetch('/api/menu', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(menu),
  });
  const data = (await res.json()) as Partial<MenuApiResponse> & { error?: string };
  if (res.status === 401) {
    throw new Error('انتهت الجلسة — سجل الدخول مرة أخرى.');
  }
  if (!res.ok || !data.menu) {
    throw new Error(data.error || `تعذر حفظ المنيو (HTTP ${res.status})`);
  }
  writeCachedMenu(data.menu);
  clearPreviewDraft();
  return {
    menu: data.menu,
    historyCount: data.historyCount ?? 0,
  };
}

export async function rollbackLiveMenu(): Promise<MenuApiResponse> {
  const res = await fetch('/api/menu/rollback', {
    method: 'POST',
    credentials: 'include',
  });
  const data = (await res.json()) as Partial<MenuApiResponse> & { error?: string };
  if (res.status === 401) {
    throw new Error('انتهت الجلسة — سجل الدخول مرة أخرى.');
  }
  if (!res.ok || !data.menu) {
    throw new Error(data.error || 'لا توجد نسخة سابقة للرجوع إليها.');
  }
  writeCachedMenu(data.menu);
  return {
    menu: data.menu,
    historyCount: data.historyCount ?? 0,
  };
}
