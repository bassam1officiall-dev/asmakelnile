import type { AdminConfig, MenuFile } from '../types/liveMenu';

export const MENU_CACHE_KEY = 'asmak-elnile-menu-json-cache-v2';
export const MENU_PREVIEW_KEY = 'asmak-elnile-menu-preview-draft-v1';
export const GITHUB_TOKEN_KEY = 'asmak-elnile-github-pat-v1';
export const ADMIN_SESSION_KEY = 'asmak-elnile-admin-user-v1';

export interface GitHubMenuPayload {
  menu: MenuFile;
  sha: string;
}

export interface PublishResult {
  menu: MenuFile;
  sha: string;
  commitUrl: string;
  commitMessage: string;
}

export class MenuConflictError extends Error {
  readonly latestMenu: MenuFile;
  readonly latestSha: string;

  constructor(message: string, latestMenu: MenuFile, latestSha: string) {
    super(message);
    this.name = 'MenuConflictError';
    this.latestMenu = latestMenu;
    this.latestSha = latestSha;
  }
}

interface GitHubContentGetResponse {
  content: string;
  sha: string;
  encoding?: string;
}

interface GitHubContentPutResponse {
  content: { sha: string };
  commit: { html_url: string };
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

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64ToUtf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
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

export function readStoredGitHubToken(): string | null {
  try {
    const token = localStorage.getItem(GITHUB_TOKEN_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

export function saveGitHubToken(token: string): void {
  try {
    localStorage.setItem(GITHUB_TOKEN_KEY, token.trim());
  } catch {
    // Ignore
  }
}

export function clearGitHubToken(): void {
  try {
    localStorage.removeItem(GITHUB_TOKEN_KEY);
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export async function fetchAdminConfig(): Promise<AdminConfig> {
  let res: Response;
  try {
    res = await fetch('/admin.config.json', { cache: 'no-store' });
  } catch {
    throw new Error('ملف الإعدادات مش موجود — تعذر الوصول إلى /admin.config.json');
  }

  if (!res.ok) {
    throw new Error(`ملف الإعدادات مش موجود (HTTP ${res.status})`);
  }

  const contentType = res.headers.get('content-type') ?? '';
  const text = await res.text();
  if (!contentType.includes('json') && text.trim().startsWith('<')) {
    throw new Error('ملف الإعدادات مش موجود — السيرفر رجّع صفحة HTML بدل JSON');
  }

  let data: Partial<AdminConfig>;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, '')) as Partial<AdminConfig>;
  } catch {
    throw new Error('ملف الإعدادات تالف أو صيغة JSON غير صحيحة');
  }

  if (
    !data.username ||
    !data.password ||
    !data.repoOwner ||
    !data.repoName ||
    !data.branch ||
    !data.menuPath
  ) {
    throw new Error('ملف الإعدادات مش مكتمل — تأكد من وجود username و password وبيانات الريبو');
  }

  return {
    username: data.username.trim(),
    password: data.password.trim(),
    repoOwner: data.repoOwner.trim(),
    repoName: data.repoName.trim(),
    branch: data.branch.trim(),
    menuPath: data.menuPath.trim(),
  };
}

export async function fetchPublicMenu(): Promise<{ menu: MenuFile; isPreview: boolean }> {
  const isPreviewMode =
    new URLSearchParams(window.location.search).get('preview') === '1';

  if (isPreviewMode) {
    const draft = readPreviewDraft();
    if (draft) {
      return { menu: draft, isPreview: true };
    }
  }

  try {
    const res = await fetch('/menu.json', { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const parsed: unknown = await res.json();
    if (!isValidMenuFile(parsed)) {
      throw new Error('صيغة ملف menu.json غير صالحة');
    }
    writeCachedMenu(parsed);
    return { menu: parsed, isPreview: false };
  } catch (err) {
    const cached = readCachedMenu();
    if (cached) {
      return { menu: cached, isPreview: false };
    }
    throw err instanceof Error
      ? err
      : new Error('تعذر تحميل المنيو من public/menu.json ولا توجد نسخة محفوظة محلياً');
  }
}

export async function fetchMenuFromGitHub(
  token: string,
  config: AdminConfig
): Promise<GitHubMenuPayload> {
  const url = `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/contents/${config.menuPath}?ref=${encodeURIComponent(config.branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
    cache: 'no-store',
  });

  if (res.status === 401 || res.status === 403) {
    throw new Error('التوكن غير صالح أو لا يملك صلاحية Contents على الريبو.');
  }
  if (!res.ok) {
    throw new Error(`تعذر قراءة الملف من GitHub (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as GitHubContentGetResponse;
  const jsonText = decodeBase64ToUtf8(data.content);
  const parsed: unknown = JSON.parse(jsonText);
  if (!isValidMenuFile(parsed)) {
    throw new Error('محتوى public/menu.json على GitHub غير صالح.');
  }

  return { menu: parsed, sha: data.sha };
}

export async function publishMenuToGitHub(params: {
  menu: MenuFile;
  expectedSha: string;
  token: string;
  config: AdminConfig;
  updatedBy: string;
}): Promise<PublishResult> {
  const { menu, expectedSha, token, config, updatedBy } = params;

  // 1. Check remote SHA first so we never silently overwrite another admin's changes
  const remote = await fetchMenuFromGitHub(token, config);
  if (remote.sha !== expectedSha) {
    throw new MenuConflictError(
      'تم تعديل المنيو من جهاز آخر قبل حفظك! تم جلب أحدث نسخة — راجع التغييرات ثم أعد الحفظ.',
      remote.menu,
      remote.sha
    );
  }

  // 2. Prepare incremented snapshot
  const nowIso = new Date().toISOString();
  const dateOnly = nowIso.slice(0, 10);
  const nextMenu: MenuFile = {
    ...menu,
    version: remote.menu.version + 1,
    updatedAt: nowIso,
    updatedBy,
  };

  const commitMessage = `menu: update prices — ${dateOnly}`;
  const encodedContent = encodeUtf8ToBase64(`${JSON.stringify(nextMenu, null, 2)}\n`);

  const url = `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/contents/${config.menuPath}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: commitMessage,
      content: encodedContent,
      sha: expectedSha,
      branch: config.branch,
    }),
  });

  if (res.status === 409) {
    const latest = await fetchMenuFromGitHub(token, config);
    throw new MenuConflictError(
      'تعارض في الإصدار (SHA قديم) — تم تحديث النسخة من GitHub. راجع تعديلاتك وأعد النشر.',
      latest.menu,
      latest.sha
    );
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error('التوكن غير صالح أو انتهت صلاحيته أو تنقصه صلاحية Contents: Read and write.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`فشل النشر على GitHub (HTTP ${res.status}): ${errText}`);
  }

  const putData = (await res.json()) as GitHubContentPutResponse;
  writeCachedMenu(nextMenu);
  clearPreviewDraft();

  return {
    menu: nextMenu,
    sha: putData.content.sha,
    commitUrl: putData.commit.html_url,
    commitMessage,
  };
}
