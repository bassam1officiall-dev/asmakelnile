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
  type MenuFile,
} from '../types/liveMenu';
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from '../data/menuData';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { fetchPublicMenu, readCachedMenu } from '../data/menuRepository';

function buildStaticFallback(): MenuFile {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: 'static-fallback',
    settings: {
      isStoreOpen: true,
      closedNotice: 'المطعم مغلق حالياً للراحة اليومية — نفتح يومياً من 11:00 ص حتى 3:00 ص.',
      hours: { open: '11:00', close: '03:00' },
      announcementBanner: { enabled: false, text: '' },
      bridalTraysBanner: {
        enabled: true,
        startingPrice: 1000,
        text: RESTAURANT_CONFIG.bridalTrays.subtitle,
      },
      outOfStockBehavior: 'show_badge',
      primaryWhatsapp: RESTAURANT_CONFIG.whatsappNumber,
      phoneNumbers: RESTAURANT_CONFIG.phones.map((p) => p.number),
      addressLines: [RESTAURANT_CONFIG.location],
    },
    categories: MENU_CATEGORIES.map((cat) => ({
      ...cat,
      hidden: false,
      items: MENU_ITEMS.filter((i) => i.categoryId === cat.id),
    })),
  };
}

interface LiveMenuContextValue {
  liveMenu: MenuFile;
  categories: MenuCategory[];
  items: MenuItem[];
  historyCount: number;
  storageMode?: 'netlify-blobs' | 'local-file';
  isPreview: boolean;
  isSyncing: boolean;
  syncError: string | null;
  refreshLiveMenu: () => Promise<void>;
  applySavedMenu: (next: MenuFile, nextHistoryCount?: number) => void;
}

const LiveMenuContext = createContext<LiveMenuContextValue | null>(null);

export function LiveMenuProvider({ children }: { children: ReactNode }) {
  const [liveMenu, setLiveMenu] = useState<MenuFile>(
    () => readCachedMenu() ?? buildStaticFallback()
  );
  const [historyCount, setHistoryCount] = useState<number>(0);
  const [storageMode, setStorageMode] = useState<'netlify-blobs' | 'local-file' | undefined>(
    undefined
  );
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshLiveMenu = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const result = await fetchPublicMenu();
      setLiveMenu(result.menu);
      setHistoryCount(result.historyCount);
      setStorageMode(result.storageMode);
      setIsPreview(result.isPreview);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : 'تعذر تحميل المنيو — يتم عرض النسخة المحفوظة.'
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshLiveMenu();
  }, [refreshLiveMenu]);

  const applySavedMenu = useCallback((next: MenuFile, nextHistoryCount?: number) => {
    setLiveMenu(next);
    if (typeof nextHistoryCount === 'number') {
      setHistoryCount(nextHistoryCount);
    }
  }, []);

  const categories = useMemo(() => stripItemsFromCategories(liveMenu, false), [liveMenu]);
  const items = useMemo(() => flattenLiveMenuItems(liveMenu), [liveMenu]);

  const value = useMemo<LiveMenuContextValue>(
    () => ({
      liveMenu,
      categories,
      items,
      historyCount,
      storageMode,
      isPreview,
      isSyncing,
      syncError,
      refreshLiveMenu,
      applySavedMenu,
    }),
    [
      liveMenu,
      categories,
      items,
      historyCount,
      storageMode,
      isPreview,
      isSyncing,
      syncError,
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
