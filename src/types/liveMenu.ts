import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategory,
  type MenuItem,
} from '../data/menuData';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';

export type OutOfStockBehavior = 'hide' | 'show_badge';

export interface LiveMenuSettings {
  isStoreOpen: boolean;
  closedNotice: string;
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
}

export interface LiveMenuCategory extends MenuCategory {
  items: MenuItem[];
}

export interface LiveMenuDocument {
  version: number;
  updatedAt: string;
  updatedBy: string;
  settings: LiveMenuSettings;
  categories: LiveMenuCategory[];
}

export function buildDefaultLiveMenuDocument(): LiveMenuDocument {
  const categories: LiveMenuCategory[] = MENU_CATEGORIES.map((cat) => ({
    ...cat,
    items: MENU_ITEMS.filter((item) => item.categoryId === cat.id).map((item) => ({
      ...item,
    })),
  }));

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: 'default-seed',
    settings: {
      isStoreOpen: true,
      closedNotice: 'المطعم مغلق حالياً للراحة اليومية — نفتح يومياً من 11:00 ص حتى 3:00 ص.',
      announcementBanner: {
        enabled: false,
        text: 'وصول أسماك طازجة يومياً من السويس — اطلب الآن عبر واتساب!',
      },
      bridalTraysBanner: {
        enabled: true,
        startingPrice: 1000,
        text: RESTAURANT_CONFIG.bridalTrays.subtitle,
      },
      outOfStockBehavior: 'show_badge',
      primaryWhatsapp: RESTAURANT_CONFIG.whatsappNumber,
      phoneNumbers: RESTAURANT_CONFIG.phones.map((p) => p.number),
    },
    categories,
  };
}

export function flattenLiveMenuItems(doc: LiveMenuDocument): MenuItem[] {
  return doc.categories.flatMap((cat) => cat.items);
}

export function stripItemsFromCategories(doc: LiveMenuDocument): MenuCategory[] {
  return doc.categories.map(({ items: _items, ...cat }) => cat);
}
