export interface PhoneContact {
  number: string;
  display: string;
  label: string;
  isPrimary?: boolean;
  isWhatsApp?: boolean;
}

export const RESTAURANT_CONFIG = {
  brandName: 'أسماك النيل — الحوامدية',
  shortName: 'أسماك النيل',
  badge: 'بتاع الغلابة • هيخلي السي فود ببلاش',
  tagline: 'لو كان البحر بيتكلم كانت الحكاوي هتبقا علينا',
  location: 'الحوامدية - شارع الجمهورية - أمام مقلة الشعب',
  city: 'الحوامدية، الجيزة',
  logoUrl: '/logo.jpg',
  currency: 'ج.م',
  currencyShort: 'ج',
  whatsappNumber: '201115503415',
  primaryPhone: '01115503415',
  hours: {
    openLabel: 'مفتوح الآن',
    schedule: 'يومياً من 11:00 ص حتى 3:00 ص',
    openHour: 11,
    closeHour: 3, // 3 AM next day
  },
  delivery: {
    note: 'توصيل سريع داخل الحوامدية والمناطق المجاورة — تُحدد رسوم التوصيل حسب المنطقة عند تأكيد الطلب.',
    pickupNote: 'استلام مباشر من الفرع جاهز وساخن بدون رسوم توصيل.',
    estimatedMinutes: '35 - 50 دقيقة',
  },
  bridalTrays: {
    title: 'يوجد صواني للعرسان والتوصيل لحد باب البيت',
    highlight: 'تبدأ من 1000 جنيه وبس',
    subtitle: 'تشكيلة ملكية من الجمبري والفيليه والسبيط والأسماك الفريش بتجهيز فاخر ومناسب للعزومات والمناسبات.',
    ctaLabel: 'احجز صينية العرسان على واتساب',
    whatsappMessage:
      'السلام عليكم، أرغب في الاستفسار والحجز لـ *صينية العرسان* من أسماك النيل الحوامدية (تبدأ من 1000 جنيه). برجاء إرسال التفاصيل والأنواع المتاحة.',
  },
  phones: [
    {
      number: '01115503415',
      display: '0111 550 3415',
      label: 'الخط الأساسي + واتساب',
      isPrimary: true,
      isWhatsApp: true,
    },
    {
      number: '01103777477',
      display: '0110 377 7477',
      label: 'خدمة الطلبات والدليفري',
    },
    {
      number: '01026862416',
      display: '0102 686 2416',
      label: 'فودافون — طلبات واستفسارات',
    },
    {
      number: '01277418424',
      display: '0127 741 8424',
      label: 'أورنج — طلبات واستفسارات',
    },
  ] as PhoneContact[],
  social: {
    facebookFollowers: '49K',
    facebookUrl: 'https://www.facebook.com/asmakelnile11/',
    googleMapsUrl: 'https://share.google/2FvoJ4Xz5Osj3nwkQ',
  },
} as const;

export function isRestaurantOpen(date = new Date()): boolean {
  const hour = date.getHours();
  // Open from 11:00 to 03:00 next day
  return hour >= RESTAURANT_CONFIG.hours.openHour || hour < RESTAURANT_CONFIG.hours.closeHour;
}
