import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  flattenLiveMenuItems,
  stripItemsFromCategories,
  type LiveMenu,
} from '../types/liveMenu.ts';
import type { MenuCategory, MenuItem } from '../data/menuData.ts';
import { getMissingFirebaseEnvVar } from '../lib/firebase.ts';
import { loadMenu, readCachedMenu } from '../data/menuRepository.ts';

interface LiveMenuContextValue {
  liveMenu: LiveMenu | null;
  categories: MenuCategory[];
  items: MenuItem[];
  historyCount: number;
  storageMode: 'firestore';
  isPreview: boolean;
  isOfflineFallback: boolean;
  isLoading: boolean;
  isSyncing: boolean;
  syncError: string | null;
  missingEnvVar: string | null;
  refreshLiveMenu: () => Promise<void>;
  applySavedMenu: (next: LiveMenu, nextHistoryCount?: number) => void;
}

const LiveMenuContext = createContext<LiveMenuContextValue | null>(null);

export function LiveMenuProvider({ children }: { children: ReactNode }) {
  const missingEnvVar = getMissingFirebaseEnvVar();

  const [liveMenu, setLiveMenu] = useState<LiveMenu | null>(() => readCachedMenu());
  const [historyCount, setHistoryCount] = useState<number>(0);
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(() => !readCachedMenu() && !missingEnvVar);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(
    missingEnvVar ? `إعدادات Firebase ناقصة: ${missingEnvVar}` : null
  );

  const refreshLiveMenu = useCallback(async () => {
    if (missingEnvVar) {
      setSyncError(`إعدادات Firebase ناقصة: ${missingEnvVar}`);
      setIsLoading(false);
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    try {
      const result = await loadMenu();
      setLiveMenu(result.menu);
      setHistoryCount(result.historyCount);
      setIsPreview(Boolean(result.isPreview));
      setIsOfflineFallback(Boolean(result.isOfflineFallback));
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'المنيو لسه متعملش استيراد'
      );
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, [missingEnvVar]);

  useEffect(() => {
    void refreshLiveMenu();
  }, [refreshLiveMenu]);

  const applySavedMenu = useCallback((next: LiveMenu, nextHistoryCount?: number) => {
    setLiveMenu(next);
    setIsOfflineFallback(false);
    setSyncError(null);
    if (typeof nextHistoryCount === 'number') {
      setHistoryCount(nextHistoryCount);
    }
  }, []);

  const categories = useMemo(
    () => (liveMenu ? stripItemsFromCategories(liveMenu, false) : []),
    [liveMenu]
  );
  const items = useMemo(
    () => (liveMenu ? flattenLiveMenuItems(liveMenu) : []),
    [liveMenu]
  );

  const value = useMemo<LiveMenuContextValue>(
    () => ({
      liveMenu,
      categories,
      items,
      historyCount,
      storageMode: 'firestore',
      isPreview,
      isOfflineFallback,
      isLoading,
      isSyncing,
      syncError,
      missingEnvVar,
      refreshLiveMenu,
      applySavedMenu,
    }),
    [
      liveMenu,
      categories,
      items,
      historyCount,
      isPreview,
      isOfflineFallback,
      isLoading,
      isSyncing,
      syncError,
      missingEnvVar,
      refreshLiveMenu,
      applySavedMenu,
    ]
  );

  return (
    <LiveMenuContext.Provider value={value}>
      {children}
    </LiveMenuContext.Provider>
  );
}

export function useLiveMenu(): LiveMenuContextValue {
  const ctx = useContext(LiveMenuContext);
  if (!ctx) {
    throw new Error('useLiveMenu must be used inside LiveMenuProvider');
  }
  return ctx;
}
