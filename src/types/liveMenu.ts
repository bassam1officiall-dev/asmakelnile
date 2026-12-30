import type { MenuCategory, MenuItem } from '../data/menuData';

export type OutOfStockBehavior = 'hide' | 'show_badge';

export interface MenuFileSettings {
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

export interface MenuFile {
  version: number;
  updatedAt: string;
  updatedBy: string;
  settings: MenuFileSettings;
  categories: LiveMenuCategory[];
}

export interface AdminConfig {
  username: string;
  passwordHash: string;
  repoOwner: string;
  repoName: string;
  branch: string;
  menuPath: string;
}

// Convenience aliases for existing imports
export type LiveMenuSettings = MenuFileSettings;
export type LiveMenuDocument = MenuFile;

export function flattenLiveMenuItems(doc: MenuFile): MenuItem[] {
  return doc.categories.flatMap((cat) => cat.items);
}

export function stripItemsFromCategories(
  doc: MenuFile,
  includeHidden = false
): MenuCategory[] {
  return doc.categories
    .filter((cat) => includeHidden || !cat.hidden)
    .map(({ items: _items, hidden: _hidden, ...cat }) => cat);
}
