import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import {
  selectCartCount,
  selectCartTotal,
  useCartStore,
} from '../store/useCartStore';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatEGP,
  generateOrderId,
} from '../utils/whatsappFormatter';

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CheckoutDrawer({ open, onClose }: CheckoutDrawerProps) {
  const items = useCartStore((s) => s.items);
  const orderType = useCartStore((s) => s.orderType);
  const customer = useCartStore((s) => s.customer);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const setOrderType = useCartStore((s) => s.setOrderType);
  const setCustomer = useCartStore((s) => s.setCustomer);

  const [error, setError] = useState<string>('');
  const [lastOrderId, setLastOrderId] = useState<string>('');

  const total = selectCartTotal(items);
  const count = selectCartCount(items);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleSubmitWhatsApp = () => {
    setError('');
    if (items.length === 0) {
      setError('السلة فارغة — أضف صنف واحد على الأقل لإتمام الطلب.');
      return;
    }
    if (customer.name.trim().length < 2) {
      setError('من فضلك أدخل اسمك الكريم.');
      return;
    }
    const cleanPhone = customer.phone.replace(/\s|-/g, '');
    if (cleanPhone.length < 10) {
      setError('من فضلك أدخل رقم موبايل مصري صحيح (11 رقم).');
      return;
    }
    if (orderType === 'delivery' && customer.address.trim().length < 5) {
      setError('من فضلك أدخل العنوان بالتفصيل (الشارع - علامة مميزة).');
      return;
    }

    const orderId = generateOrderId();
    setLastOrderId(orderId);

    const message = buildWhatsAppOrderMessage({
      orderId,
      orderType,
      customer,
      items,
      total,
    });
    const url = buildWhatsAppUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A2239]/60 backdrop-blur-[2px]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[480px] max-h-[92vh] flex flex-col rounded-t-[24px] bg-[#FAFBFD] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 pt-3 pb-3 bg-white border-b border-[#E6EEF5] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF4FC] text-[#0066B2]">
                  <ShoppingBag className="w-4.5 h-4.5" />
                </span>
                <div>
                  <h2
                    id="checkout-drawer-title"
                    className="font-display text-[17px] font-black text-[#0A2239] leading-tight"
                  >
                    سلة الطلبات
                  </h2>
                  <p className="text-[11.5px] text-[#52657A] tabular-nums">
                    {count > 0 ? `${count} قطعة • الإجمالي ${formatEGP(total)} ج.م` : 'السلة فارغة حالياً'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setError('');
                    }}
                    className="text-[11.5px] font-display font-bold text-[#D94E1F] hover:bg-[#D94E1F]/10 rounded-lg px-2.5 py-1.5 transition cursor-pointer"
                  >
                    تفريغ السلة
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق السلة"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0A2239] active:scale-95 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EBF4FC] text-[#0066B2]">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="font-display text-[16px] font-extrabold text-[#0A2239]">
                    سلتك فاضية يا باشا!
                  </h3>
                  <p className="mt-1 text-[13px] text-[#52657A]">
                    اختار من الأسماك الفريش والطواجن والوجبات واطلبها على واتساب في ثواني.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 min-h-[44px] rounded-xl bg-[#0066B2] text-white font-display font-bold text-[13.5px] px-6 cursor-pointer"
                  >
                    تصفح المنيو
                  </button>
                </div>
              ) : (
                <>
                  {/* Item list */}
                  <div className="space-y-2.5">
                    {items.map((item) => {
                      const lineTotal = item.unitPrice * item.quantity;
                      return (
                        <div
                          key={item.cartKey}
                          className="rounded-2xl bg-white border border-[#E6EEF5] p-3 flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-display text-[14px] font-extrabold text-[#0A2239] leading-snug">
                                {item.name}
                              </h3>
                              <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-[#2B4A66]">
                                {item.selectedLabel && (
                                  <span className="rounded-md bg-[#F3F8FC] border border-[#E2ECF5] px-1.5 py-0.5 font-medium">
                                    {item.selectedLabel}
                                  </span>
                                )}
                                {item.cookingStyle && (
                                  <span className="rounded-md bg-[#FFF8E1] border border-[#F5B700]/40 px-1.5 py-0.5 font-medium text-[#7A5900]">
                                    {item.cookingStyle}
                                  </span>
                                )}
                                {item.sauce && (
                                  <span className="rounded-md bg-[#FDEEE9] border border-[#D94E1F]/25 px-1.5 py-0.5 font-medium text-[#A93812]">
                                    {item.sauce}
                                  </span>
                                )}
                              </div>
                              {item.notes && (
                                <p className="mt-1 text-[11.5px] text-[#52657A]">
                                  ملاحظة: {item.notes}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`حذف ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:text-[#D94E1F] hover:bg-[#D94E1F]/10 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#F2F6FA]">
                            <div className="inline-flex items-center rounded-lg bg-[#F1F5F9] p-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, 1)}
                                aria-label="زيادة الكمية"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#0A2239] shadow-xs cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[26px] text-center font-display text-[13.5px] font-black text-[#0A2239] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartKey, -1)}
                                aria-label="تقليل الكمية"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-white text-[#0A2239] shadow-xs cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="font-display text-[14.5px] font-black text-[#0066B2] tabular-nums">
                              {formatEGP(lineTotal)} ج.م
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Order Type Toggle */}
                  <div>
                    <span className="block font-display text-[13.5px] font-extrabold text-[#0A2239] mb-2">
                      طريقة استلام الطلب
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOrderType('delivery')}
                        className={`min-h-[48px] rounded-xl border px-3 py-2 flex items-center justify-center gap-1.5 font-display text-[12.5px] font-extrabold transition cursor-pointer ${
                          orderType === 'delivery'
                            ? 'bg-[#0066B2] border-[#0066B2] text-white shadow-xs'
                            : 'bg-white border-[#E6EEF5] text-[#0A2239]'
                        }`}
                      >
                        <Truck className="w-4 h-4 shrink-0" />
                        <span>توصيل (دليفري)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOrderType('pickup')}
                        className={`min-h-[48px] rounded-xl border px-3 py-2 flex items-center justify-center gap-1.5 font-display text-[12.5px] font-extrabold transition cursor-pointer ${
                          orderType === 'pickup'
                            ? 'bg-[#0A2239] border-[#0A2239] text-white shadow-xs'
                            : 'bg-white border-[#E6EEF5] text-[#0A2239]'
                        }`}
                      >
                        <Store className="w-4 h-4 shrink-0" />
                        <span>استلام من الفرع</span>
                      </button>
                    </div>
                    <p className="mt-1.5 text-[11.5px] text-[#52657A]">
                      {orderType === 'delivery'
                        ? RESTAURANT_CONFIG.delivery.note
                        : RESTAURANT_CONFIG.delivery.pickupNote}
                    </p>
                  </div>

                  {/* Customer Info Form (auto-saved to localStorage) */}
                  <div className="rounded-2xl bg-white border border-[#E6EEF5] p-3.5 space-y-3">
                    <h3 className="font-display text-[14px] font-extrabold text-[#0A2239]">
                      بيانات التوصيل والتواصل
                    </h3>

                    <div>
                      <label htmlFor="cust-name" className="block text-[12px] font-semibold text-[#334155] mb-1">
                        الاسم *
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                        <input
                          id="cust-name"
                          type="text"
                          value={customer.name}
                          onChange={(e) => setCustomer({ name: e.target.value })}
                          placeholder="اكتب اسمك هنا"
                          className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none pr-9 pl-3 text-[13.5px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cust-phone" className="block text-[12px] font-semibold text-[#334155] mb-1">
                        رقم الموبايل *
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                        <input
                          id="cust-phone"
                          type="tel"
                          inputMode="tel"
                          dir="ltr"
                          value={customer.phone}
                          onChange={(e) => setCustomer({ phone: e.target.value })}
                          placeholder="01XXXXXXXXX"
                          className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none pr-9 pl-3 text-[13.5px] text-right tabular-nums"
                        />
                      </div>
                    </div>

                    {orderType === 'delivery' && (
                      <div>
                        <label htmlFor="cust-address" className="block text-[12px] font-semibold text-[#334155] mb-1">
                          العنوان بالتفصيل *
                        </label>
                        <div className="relative">
                          <MapPin className="pointer-events-none absolute right-3 top-3 w-4 h-4 text-[#64748B]" />
                          <textarea
                            id="cust-address"
                            rows={2}
                            value={customer.address}
                            onChange={(e) => setCustomer({ address: e.target.value })}
                            placeholder="الحوامدية - الشارع - علامة مميزة"
                            className="w-full rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none pr-9 pl-3 py-2.5 text-[13.5px] resize-none"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="cust-notes" className="block text-[12px] font-semibold text-[#334155] mb-1">
                        ملاحظات عامة <span className="text-[#64748B] font-normal">(اختياري)</span>
                      </label>
                      <input
                        id="cust-notes"
                        type="text"
                        value={customer.notes}
                        onChange={(e) => setCustomer({ notes: e.target.value })}
                        placeholder="أي طلب خاص للتوصيل أو التحضير..."
                        className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none px-3 text-[13px]"
                      />
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#D94E1F]/10 border border-[#D94E1F]/30 px-3.5 py-2.5 text-[12.5px] font-bold text-[#A93812]"
                    >
                      {error}
                    </div>
                  )}

                  {lastOrderId && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[12px] text-emerald-800">
                      تم تجهيز الطلب <strong>#{lastOrderId}</strong> وفتح واتساب. أرسل الرسالة لتأكيد طلبك فوراً!
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer Total + WhatsApp CTA */}
            {items.length > 0 && (
              <div className="px-4 pt-3 pb-safe bg-white border-t border-[#E6EEF5] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[12.5px] font-medium text-[#52657A] block">
                      الإجمالي النهائي
                    </span>
                    <span className="text-[11px] text-[#75889C]">
                      {orderType === 'delivery'
                        ? 'بدون رسوم التوصيل (تُؤكد حسب المنطقة)'
                        : 'بدون أي رسوم إضافية'}
                    </span>
                  </div>
                  <span className="font-display text-[22px] font-black text-[#0A2239] tabular-nums">
                    {formatEGP(total)} <span className="text-[13px] font-bold text-[#0066B2]">ج.م</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSubmitWhatsApp}
                  className="w-full min-h-[52px] rounded-xl bg-[#25D366] hover:bg-[#1fbb59] active:scale-[0.98] transition text-[#052911] font-display font-black text-[15px] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>إرسال الطلب عبر واتساب</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
