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
  isPreview: boolean;
  isSyncing: boolean;
  syncError: string | null;
  refreshLiveMenu: () => Promise<void>;
  applySavedMenu: (next: MenuFile) => void;
}

const LiveMenuContext = createContext<LiveMenuContextValue | null>(null);

export function LiveMenuProvider({ children }: { children: ReactNode }) {
  const [liveMenu, setLiveMenu] = useState<MenuFile>(
    () => readCachedMenu() ?? buildStaticFallback()
  );
  const [isPreview, setIsPreview] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshLiveMenu = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const { menu, isPreview: previewFlag } = await fetchPublicMenu();
      setLiveMenu(menu);
      setIsPreview(previewFlag);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : 'تعذر قراءة menu.json — يتم عرض النسخة المحفوظة.'
      );
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void refreshLiveMenu();
  }, [refreshLiveMenu]);

  const applySavedMenu = useCallback((next: MenuFile) => {
    setLiveMenu(next);
  }, []);

  const categories = useMemo(() => stripItemsFromCategories(liveMenu, false), [liveMenu]);
  const items = useMemo(() => flattenLiveMenuItems(liveMenu), [liveMenu]);

  const value = useMemo<LiveMenuContextValue>(
    () => ({
      liveMenu,
      categories,
      items,
      isPreview,
      isSyncing,
      syncError,
      refreshLiveMenu,
      applySavedMenu,
    }),
    [liveMenu, categories, items, isPreview, isSyncing, syncError, refreshLiveMenu, applySavedMenu]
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
