import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '../lib/firebase.ts';
import type { HistoryEntry, LiveMenu, MenuFile } from '../types/liveMenu.ts';

export const MENU_CACHE_KEY = 'asmak-elnile-live-menu-cache-v4';
export const MENU_PREVIEW_KEY = 'asmak-elnile-menu-preview-draft-v1';

const LIVE_MENU_COLLECTION = 'menus';
const LIVE_MENU_DOC_ID = 'live_menu';
const HISTORY_SUBCOLLECTION = 'history';
const MAX_HISTORY_SNAPSHOTS = 20;

export interface MenuApiResponse {
  menu: LiveMenu;
  historyCount: number;
  storageMode?: 'firestore';
  isPreview?: boolean;
  isOfflineFallback?: boolean;
}

export interface AuthStatusResponse {
  authenticated: boolean;
  username?: string;
  error?: string;
}

function getLiveMenuRef() {
  return doc(getFirebaseDb(), LIVE_MENU_COLLECTION, LIVE_MENU_DOC_ID);
}

function getHistoryColRef() {
  return collection(
    getFirebaseDb(),
    LIVE_MENU_COLLECTION,
    LIVE_MENU_DOC_ID,
    HISTORY_SUBCOLLECTION
  );
}

function isValidMenuFile(value: unknown): value is LiveMenu {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<LiveMenu>;
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.updatedAt === 'string' &&
    typeof candidate.updatedBy === 'string' &&
    Array.isArray(candidate.categories) &&
    Boolean(candidate.settings)
  );
}

export function readCachedMenu(): LiveMenu | null {
  try {
    const raw = localStorage.getItem(MENU_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidMenuFile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeCachedMenu(menu: LiveMenu): void {
  try {
    localStorage.setItem(MENU_CACHE_KEY, JSON.stringify(menu));
  } catch {
    // Ignore storage quota errors
  }
}

export function savePreviewDraft(menu: LiveMenu): void {
  try {
    localStorage.setItem(MENU_PREVIEW_KEY, JSON.stringify(menu));
  } catch {
    // Ignore storage quota errors
  }
}

export function readPreviewDraft(): LiveMenu | null {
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

// ── Firebase Auth wrappers (same function names used by UI) ──
export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(getFirebaseAuth(), callback);
}

export async function checkAuthSession(): Promise<AuthStatusResponse> {
  const auth = getFirebaseAuth();
  const current = auth.currentUser;
  if (current) {
    return { authenticated: true, username: current.email ?? current.uid };
  }
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (user) {
        resolve({ authenticated: true, username: user.email ?? user.uid });
      } else {
        resolve({ authenticated: false });
      }
    });
  });
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<AuthStatusResponse> {
  try {
    const cred = await signInWithEmailAndPassword(
      getFirebaseAuth(),
      email.trim(),
      password
    );
    return {
      authenticated: true,
      username: cred.user.email ?? cred.user.uid,
    };
  } catch {
    throw new Error('الإيميل أو كلمة المرور غير صحيحة');
  }
}

export async function logoutAdmin(): Promise<void> {
  await signOut(getFirebaseAuth());
}

// ── History Helpers ───────────────────────────────────────
async function countHistoryEntries(): Promise<number> {
  try {
    const snap = await getDocs(getHistoryColRef());
    return snap.size;
  } catch {
    return 0;
  }
}

async function pruneHistoryToLimit(): Promise<number> {
  const q = query(getHistoryColRef(), orderBy('version', 'desc'));
  const snap = await getDocs(q);
  const docs = snap.docs;
  if (docs.length > MAX_HISTORY_SNAPSHOTS) {
    const stale = docs.slice(MAX_HISTORY_SNAPSHOTS);
    await Promise.all(stale.map((d) => deleteDoc(d.ref)));
  }
  return Math.min(docs.length, MAX_HISTORY_SNAPSHOTS);
}

// ── Public & Admin Firestore Operations ───────────────────
export async function loadMenu(): Promise<MenuApiResponse> {
  const isPreviewMode =
    new URLSearchParams(window.location.search).get('preview') === '1';

  if (isPreviewMode) {
    const draft = readPreviewDraft();
    if (draft) {
      return {
        menu: draft,
        historyCount: 0,
        storageMode: 'firestore',
        isPreview: true,
        isOfflineFallback: false,
      };
    }
  }

  try {
    const snap = await getDoc(getLiveMenuRef());
    if (!snap.exists()) {
      const cached = readCachedMenu();
      if (cached) {
        return {
          menu: cached,
          historyCount: 0,
          storageMode: 'firestore',
          isPreview: false,
          isOfflineFallback: true,
        };
      }
      throw new Error('المنيو لسه متعملش استيراد');
    }

    const menu = snap.data() as LiveMenu;
    if (!isValidMenuFile(menu)) {
      throw new Error('صيغة مستند المنيو في Firestore غير صالحة');
    }

    writeCachedMenu(menu);
    const isAdminSignedIn = Boolean(getFirebaseAuth().currentUser);
    const historyCount = isAdminSignedIn ? await countHistoryEntries() : 0;

    return {
      menu,
      historyCount,
      storageMode: 'firestore',
      isPreview: false,
      isOfflineFallback: false,
    };
  } catch (err) {
    if (err instanceof Error && err.message === 'المنيو لسه متعملش استيراد') {
      throw err;
    }
    const cached = readCachedMenu();
    if (cached) {
      return {
        menu: cached,
        historyCount: 0,
        storageMode: 'firestore',
        isPreview: false,
        isOfflineFallback: true,
      };
    }
    throw err instanceof Error ? err : new Error('تعذر تحميل المنيو من Firestore');
  }
}

export const fetchPublicMenu = loadMenu;

export async function saveMenu(menu: MenuFile): Promise<MenuApiResponse> {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('غير مصرح — سجل الدخول أولاً');
  }

  const db = getFirebaseDb();
  const liveRef = getLiveMenuRef();
  const currentSnap = await getDocFromServer(liveRef);
  const currentMenu = currentSnap.exists() ? (currentSnap.data() as LiveMenu) : null;
  const nextVersion = (currentMenu?.version ?? 0) + 1;
  const nowIso = new Date().toISOString();
  const updatedBy = user.email ?? user.uid;

  const nextMenu: LiveMenu = {
    ...menu,
    version: nextVersion,
    updatedAt: nowIso,
    updatedBy,
  };

  const batch = writeBatch(db);
  if (currentMenu) {
    const historyEntry: HistoryEntry = {
      version: currentMenu.version,
      updatedAt: currentMenu.updatedAt,
      updatedBy: currentMenu.updatedBy,
      menu: currentMenu,
    };
    const historyRef = doc(
      db,
      LIVE_MENU_COLLECTION,
      LIVE_MENU_DOC_ID,
      HISTORY_SUBCOLLECTION,
      String(currentMenu.version)
    );
    batch.set(historyRef, historyEntry);
  }
  batch.set(liveRef, nextMenu);

  await batch.commit();

  // Mandatory read-after-write verification from server
  const verifySnap = await getDocFromServer(liveRef);
  const verified = verifySnap.exists() ? (verifySnap.data() as LiveMenu) : null;
  if (!verified || verified.version !== nextVersion) {
    throw new Error('الحفظ مش متأكد — تعذر تأكيد النسخة الجديدة من السيرفر');
  }

  const historyCount = await pruneHistoryToLimit();
  writeCachedMenu(verified);
  clearPreviewDraft();

  return {
    menu: verified,
    historyCount,
    storageMode: 'firestore',
  };
}

export const saveLiveMenu = saveMenu;

export async function rollback(): Promise<MenuApiResponse> {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('غير مصرح — سجل الدخول أولاً');
  }

  const db = getFirebaseDb();
  const liveRef = getLiveMenuRef();

  const latestQuery = query(getHistoryColRef(), orderBy('version', 'desc'), limit(1));
  const latestSnap = await getDocs(latestQuery);
  if (latestSnap.empty) {
    throw new Error('لا توجد نسخة سابقة للرجوع إليها');
  }

  const entryDoc = latestSnap.docs[0];
  const entry = entryDoc.data() as HistoryEntry;

  const currentSnap = await getDocFromServer(liveRef);
  const currentMenu = currentSnap.exists() ? (currentSnap.data() as LiveMenu) : null;
  const nextVersion = (currentMenu?.version ?? entry.version) + 1;
  const updatedBy = user.email ?? user.uid;

  const restoredMenu: LiveMenu = {
    ...entry.menu,
    version: nextVersion,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };

  const batch = writeBatch(db);
  if (currentMenu) {
    const backupEntry: HistoryEntry = {
      version: currentMenu.version,
      updatedAt: currentMenu.updatedAt,
      updatedBy: currentMenu.updatedBy,
      menu: currentMenu,
    };
    const backupRef = doc(
      db,
      LIVE_MENU_COLLECTION,
      LIVE_MENU_DOC_ID,
      HISTORY_SUBCOLLECTION,
      String(currentMenu.version)
    );
    batch.set(backupRef, backupEntry);
  }
  batch.set(liveRef, restoredMenu);
  batch.delete(entryDoc.ref);

  await batch.commit();

  const verifySnap = await getDocFromServer(liveRef);
  const verified = verifySnap.exists() ? (verifySnap.data() as LiveMenu) : null;
  if (!verified || verified.version !== nextVersion) {
    throw new Error('الحفظ مش متأكد — تعذر تأكيد الرجوع للنسخة السابقة');
  }

  const historyCount = await pruneHistoryToLimit();
  writeCachedMenu(verified);

  return {
    menu: verified,
    historyCount,
    storageMode: 'firestore',
  };
}

export const rollbackLiveMenu = rollback;

export async function importSeedMenu(seedData: LiveMenu): Promise<MenuApiResponse> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error('غير مصرح — سجل الدخول أولاً');
  }

  const liveRef = getLiveMenuRef();
  const initialMenu: LiveMenu = {
    ...seedData,
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: 'initial-import',
  };

  await setDoc(liveRef, initialMenu);

  const verifySnap = await getDocFromServer(liveRef);
  const verified = verifySnap.exists() ? (verifySnap.data() as LiveMenu) : null;
  if (!verified || verified.version !== 1) {
    throw new Error('الحفظ مش متأكد — تعذر تأكيد الاستيراد من السيرفر');
  }

  writeCachedMenu(verified);
  return {
    menu: verified,
    historyCount: await countHistoryEntries(),
    storageMode: 'firestore',
  };
}
