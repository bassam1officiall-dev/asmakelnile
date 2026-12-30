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
  buildDefaultLiveMenuDocument,
  flattenLiveMenuItems,
  stripItemsFromCategories,
  type LiveMenuDocument,
} from '../types/liveMenu';
import type { MenuCategory, MenuItem } from '../data/menuData';
import { menuRepository, readCachedLiveMenu } from '../services/menuRepository';

interface LiveMenuContextValue {
  liveMenu: LiveMenuDocument;
  categories: MenuCategory[];
  items: MenuItem[];
  sourceMode: 'firebase' | 'local';
  isSyncing: boolean;
  syncError: string | null;
  refreshLiveMenu: () => Promise<void>;
  applySavedMenu: (next: LiveMenuDocument) => void;
}

const LiveMenuContext = createContext<LiveMenuContextValue | null>(null);

export function LiveMenuProvider({ children }: { children: ReactNode }) {
  // Instant first paint from cache or static seed
  const [liveMenu, setLiveMenu] = useState<LiveMenuDocument>(
    () => readCachedLiveMenu() ?? buildDefaultLiveMenuDocument()
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshLiveMenu = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const fresh = await menuRepository.fetchLiveMenu();
      setLiveMenu(fresh);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'تعذر مزامنة المنيو المباشر — يتم عرض النسخة المحفوظة.'
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshLiveMenu();
  }, [refreshLiveMenu]);

  const applySavedMenu = useCallback((next: LiveMenuDocument) => {
    setLiveMenu(next);
  }, []);

  const categories = useMemo(() => stripItemsFromCategories(liveMenu), [liveMenu]);
  const items = useMemo(() => flattenLiveMenuItems(liveMenu), [liveMenu]);

  const value = useMemo<LiveMenuContextValue>(
    () => ({
      liveMenu,
      categories,
      items,
      sourceMode: menuRepository.mode,
      isSyncing,
      syncError,
      refreshLiveMenu,
      applySavedMenu,
    }),
    [liveMenu, categories, items, isSyncing, syncError, refreshLiveMenu, applySavedMenu]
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
