import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import {
  buildDefaultLiveMenuDocument,
  type LiveMenuDocument,
} from '../types/liveMenu';

export const LIVE_MENU_CACHE_KEY = 'asmak-elnile-live-menu-cache-v1';
const MENU_COLLECTION = 'menus';
const LIVE_MENU_DOC_ID = 'live_menu';

export interface MenuRepository {
  readonly mode: 'firebase' | 'local';
  fetchLiveMenu: () => Promise<LiveMenuDocument>;
  saveLiveMenu: (docData: LiveMenuDocument, updatedBy: string) => Promise<LiveMenuDocument>;
  resetToDefault: (updatedBy: string) => Promise<LiveMenuDocument>;
}

export function readCachedLiveMenu(): LiveMenuDocument | null {
  try {
    const raw = localStorage.getItem(LIVE_MENU_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveMenuDocument;
    if (
      parsed &&
      typeof parsed.version === 'number' &&
      Array.isArray(parsed.categories) &&
      parsed.settings
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeCachedLiveMenu(data: LiveMenuDocument): void {
  try {
    localStorage.setItem(LIVE_MENU_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

class LocalMenuRepository implements MenuRepository {
  readonly mode = 'local' as const;

  async fetchLiveMenu(): Promise<LiveMenuDocument> {
    const cached = readCachedLiveMenu();
    if (cached) return cached;
    const seed = buildDefaultLiveMenuDocument();
    writeCachedLiveMenu(seed);
    return seed;
  }

  async saveLiveMenu(docData: LiveMenuDocument, updatedBy: string): Promise<LiveMenuDocument> {
    const next: LiveMenuDocument = {
      ...docData,
      version: docData.version + 1,
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    writeCachedLiveMenu(next);
    return next;
  }

  async resetToDefault(updatedBy: string): Promise<LiveMenuDocument> {
    const current = readCachedLiveMenu();
    const base = buildDefaultLiveMenuDocument();
    const next: LiveMenuDocument = {
      ...base,
      version: (current?.version ?? 0) + 1,
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    writeCachedLiveMenu(next);
    return next;
  }
}

class FirestoreMenuRepository implements MenuRepository {
  readonly mode = 'firebase' as const;

  private getDocRef() {
    if (!db) {
      throw new Error('Firestore is not initialized.');
    }
    return doc(db, MENU_COLLECTION, LIVE_MENU_DOC_ID);
  }

  async fetchLiveMenu(): Promise<LiveMenuDocument> {
    const ref = this.getDocRef();
    const snapshot = await getDoc(ref);
    if (snapshot.exists()) {
      const data = snapshot.data() as LiveMenuDocument;
      writeCachedLiveMenu(data);
      return data;
    }
    // First-time fallback if collection isn't seeded yet
    const cached = readCachedLiveMenu();
    return cached ?? buildDefaultLiveMenuDocument();
  }

  async saveLiveMenu(docData: LiveMenuDocument, updatedBy: string): Promise<LiveMenuDocument> {
    const ref = this.getDocRef();
    const next: LiveMenuDocument = {
      ...docData,
      version: docData.version + 1,
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    await setDoc(ref, next);
    writeCachedLiveMenu(next);
    return next;
  }

  async resetToDefault(updatedBy: string): Promise<LiveMenuDocument> {
    const ref = this.getDocRef();
    const existing = await getDoc(ref);
    const currentVersion = existing.exists()
      ? ((existing.data() as LiveMenuDocument).version ?? 0)
      : 0;
    const base = buildDefaultLiveMenuDocument();
    const next: LiveMenuDocument = {
      ...base,
      version: currentVersion + 1,
      updatedAt: new Date().toISOString(),
      updatedBy,
    };
    await setDoc(ref, next);
    writeCachedLiveMenu(next);
    return next;
  }
}

export const menuRepository: MenuRepository = isFirebaseConfigured
  ? new FirestoreMenuRepository()
  : new LocalMenuRepository();
