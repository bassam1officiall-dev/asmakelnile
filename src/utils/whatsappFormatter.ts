import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import type { CartItem } from '../store/useCartStore';

export type OrderType = 'delivery' | 'pickup';

export interface CustomerInfo {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `AN-${num}`;
}

export function formatEGP(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2);
}

export function buildWhatsAppOrderMessage(params: {
  orderId: string;
  orderType: OrderType;
  customer: CustomerInfo;
  items: CartItem[];
  total: number;
}): string {
  const { orderId, orderType, customer, items, total } = params;
  const typeLabel =
    orderType === 'delivery'
      ? 'توصيل لحد باب البيت (دليفري)'
      : 'استلام من الفرع (تيك أواي)';

  const lines: string[] = [
    `*طلب جديد — ${RESTAURANT_CONFIG.brandName}*`,
    `رقم الطلب: #${orderId}`,
    `نوع الطلب: ${typeLabel}`,
    '━━━━━━━━━━━━━━━━',
    `الاسم: ${customer.name.trim()}`,
    `الموبايل: ${customer.phone.trim()}`,
  ];

  if (orderType === 'delivery' && customer.address.trim()) {
    lines.push(`العنوان: ${customer.address.trim()}`);
  }

  lines.push('━━━━━━━━━━━━━━━━', '*الأصناف المطلوبة:*');

  items.forEach((item, index) => {
    const details: string[] = [];
    if (item.selectedLabel) details.push(item.selectedLabel);
    if (item.cookingStyle) details.push(`التسوية: ${item.cookingStyle}`);
    if (item.sauce) details.push(`الصوص: ${item.sauce}`);

    const detailText = details.length ? ` (${details.join(' | ')})` : '';
    const lineTotal = formatEGP(item.unitPrice * item.quantity);

    lines.push(`${index + 1}. ${item.name}${detailText}`);
    lines.push(`   الكمية: ${item.quantity} × ${formatEGP(item.unitPrice)} ج = *${lineTotal} ج*`);

    if (item.notes?.trim()) {
      lines.push(`   ملاحظة: ${item.notes.trim()}`);
    }
  });

  lines.push('━━━━━━━━━━━━━━━━');
  lines.push(`*الإجمالي: ${formatEGP(total)} جنيه مصري*`);

  if (orderType === 'delivery') {
    lines.push('_(رسوم التوصيل تُؤكد حسب المنطقة عند التواصل)_');
  } else {
    lines.push('_(استلام من الفرع: الحوامدية - شارع الجمهورية - أمام مقلة الشعب)_');
  }

  if (customer.notes.trim()) {
    lines.push('', `ملاحظات عامة: ${customer.notes.trim()}`);
  }

  lines.push('', 'شكراً لاختياركم أسماك النيل — بتاع الغلابة');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${RESTAURANT_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
