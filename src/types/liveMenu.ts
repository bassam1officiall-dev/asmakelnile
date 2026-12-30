import type { MenuCategory, MenuItem } from '../data/menuData.ts';

export type OutOfStockBehavior = 'hide' | 'show_badge';

export interface MenuSettings {
  isStoreOpen: boolean;
  closedNotice: string;
  hours: {
    open: string;
    close: string;
  };
  announcementBanner: {
    enabled: boolean;
    text: string;
  };
  bridalTraysBanner: {
    enabled: boolean;
    startingPrice: number;
    text: string;
  };
  outOfStockBehavior: OutOfStockBehavior;
  primaryWhatsapp: string;
  phoneNumbers: string[];
  addressLines: string[];
}

export interface LiveMenuCategory extends MenuCategory {
  hidden?: boolean;
  items: MenuItem[];
}

export interface LiveMenu {
  version: number;
  updatedAt: string;
  updatedBy: string;
  settings: MenuSettings;
  categories: LiveMenuCategory[];
}

export interface HistoryEntry {
  version: number;
  updatedAt: string;
  updatedBy: string;
  menu: LiveMenu;
}

// Convenience aliases for existing imports across the UI
export type MenuFileSettings = MenuSettings;
export type MenuFile = LiveMenu;
export type LiveMenuSettings = MenuSettings;
export type LiveMenuDocument = LiveMenu;

export function flattenLiveMenuItems(doc: LiveMenu): MenuItem[] {
  return doc.categories.flatMap((cat) => cat.items);
}

export function stripItemsFromCategories(
  doc: LiveMenu,
  includeHidden = false
): MenuCategory[] {
  return doc.categories
    .filter((cat) => includeHidden || !cat.hidden)
    .map(({ items: _items, hidden: _hidden, ...cat }) => cat);
}
