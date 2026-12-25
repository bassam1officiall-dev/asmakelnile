import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CustomerInfo, OrderType } from '../utils/whatsappFormatter';

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  categoryId: string;
  unitPrice: number;
  quantity: number;
  selectedLabel?: string; // e.g., "نص كيلو" or "وسط"
  weightKg?: number;
  cookingStyle?: string;
  sauce?: string;
  notes?: string;
}

interface CartState {
  items: CartItem[];
  orderType: OrderType;
  customer: CustomerInfo;
  addItem: (item: Omit<CartItem, 'cartKey'>) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
  setOrderType: (type: OrderType) => void;
  setCustomer: (patch: Partial<CustomerInfo>) => void;
}

function buildCartKey(item: Omit<CartItem, 'cartKey'>): string {
  return [
    item.itemId,
    item.selectedLabel ?? '',
    item.cookingStyle ?? '',
    item.sauce ?? '',
    (item.notes ?? '').trim().toLowerCase(),
  ].join('||');
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      orderType: 'delivery',
      customer: {
        name: '',
        phone: '',
        address: '',
        notes: '',
      },
      addItem: (incoming) =>
        set((state) => {
          const cartKey = buildCartKey(incoming);
          const existing = state.items.find((i) => i.cartKey === cartKey);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartKey === cartKey
                  ? { ...i, quantity: i.quantity + incoming.quantity }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { ...incoming, cartKey }],
          };
        }),
      updateQuantity: (cartKey, delta) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.cartKey === cartKey
                ? { ...i, quantity: i.quantity + delta }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      removeItem: (cartKey) =>
        set((state) => ({
          items: state.items.filter((i) => i.cartKey !== cartKey),
        })),
      clearCart: () => set({ items: [] }),
      setOrderType: (orderType) => set({ orderType }),
      setCustomer: (patch) =>
        set((state) => ({
          customer: { ...state.customer, ...patch },
        })),
    }),
    {
      name: 'asmak-elnile-cart-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        orderType: state.orderType,
        customer: state.customer,
      }),
    }
  )
);

export function selectCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function selectCartTotal(items: CartItem[]): number {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  return Math.round(total * 100) / 100;
}
