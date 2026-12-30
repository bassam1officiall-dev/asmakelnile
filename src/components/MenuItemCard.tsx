import { Check, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import type { MenuItem } from '../data/menuData';
import { selectCartCount, useCartStore } from '../store/useCartStore';
import { formatEGP } from '../utils/whatsappFormatter';

interface MenuItemCardProps {
  item: MenuItem;
  onCustomize: (item: MenuItem) => void;
}

export function MenuItemCard({ item, onCustomize }: MenuItemCardProps) {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);

  // Quantity currently in cart for this itemId
  const matchingItems = items.filter((i) => i.itemId === item.id);
  const qtyInCart = selectCartCount(matchingItems);

  // Direct cart key for fixed meals without notes
  const fixedDirectKey =
    item.mechanic === 'fixed_meal'
      ? matchingItems.find((i) => !i.notes?.trim())?.cartKey
      : undefined;

  const handleQuickAddFixed = () => {
    if (!item.fixedPrice) return;
    addItem({
      itemId: item.id,
      name: item.name,
      categoryId: item.categoryId,
      unitPrice: item.fixedPrice,
      quantity: 1,
      selectedLabel: 'وجبة كاملة',
    });
  };

  const isSoldOut = !item.isAvailable;

  return (
    <article
      className={`group rounded-2xl border transition p-3.5 flex flex-col justify-between gap-2.5 ${
        isSoldOut
          ? 'bg-[#FFF9F7] border-[#EED9D2] opacity-80'
          : 'bg-white border-[#E6EEF5] hover:border-[#0066B2]/35'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-1.5">
            <h3 className="font-display text-[15px] font-extrabold text-[#0A2239] leading-snug">
              {item.name}
            </h3>
            {isSoldOut && (
              <span className="inline-flex items-center rounded-full bg-[#D94E1F] text-white text-[10px] font-display font-bold px-2 py-0.5">
                خلص النهاردة
              </span>
            )}
            {!isSoldOut && item.isPopular && (
              <span className="inline-flex items-center rounded-full bg-[#D94E1F]/10 text-[#D94E1F] text-[10px] font-display font-bold px-2 py-0.5">
                الأكثر طلباً
              </span>
            )}
            {qtyInCart > 0 && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0066B2]/10 text-[#0066B2] text-[10px] font-display font-bold px-2 py-0.5 tabular-nums">
                <Check className="w-3 h-3" />
                {qtyInCart} في السلة
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-1 text-[12px] text-[#52657A] leading-relaxed">
              {item.description}
            </p>
          )}

          {item.includedSides && item.includedSides.length > 0 && (
            <div className="mt-2 inline-flex items-center flex-wrap gap-1 rounded-lg bg-[#F3F8FC] border border-[#E2ECF5] px-2 py-1 text-[11px] text-[#2B4A66] font-medium">
              <span className="font-display font-bold text-[#0066B2]">شامل:</span>
              <span>{item.includedSides.join(' + ')}</span>
            </div>
          )}

          {/* Price display tailored to ordering mechanic */}
          <div className="mt-2.5">
            {item.mechanic === 'by_weight' && item.pricePerKg !== undefined && (
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11.5px] font-medium text-[#52657A]">سعر الكيلو:</span>
                <span className="font-display text-[16px] font-black text-[#0066B2] tabular-nums">
                  {formatEGP(item.pricePerKg)} <span className="text-[11.5px] font-bold">ج.م</span>
                </span>
              </div>
            )}

            {item.mechanic === 'fixed_meal' && item.fixedPrice !== undefined && (
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[17px] font-black text-[#0A2239] tabular-nums">
                  {formatEGP(item.fixedPrice)} <span className="text-[12px] font-bold text-[#0066B2]">ج.م</span>
                </span>
              </div>
            )}

            {item.sizes && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFBFD] border border-[#E6EEF5] px-2 py-0.5 text-[11.5px] tabular-nums">
                  <span className="text-[#52657A]">صغير</span>
                  <strong className="font-display font-extrabold text-[#0A2239]">
                    {formatEGP(item.sizes.small)} ج
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFBFD] border border-[#E6EEF5] px-2 py-0.5 text-[11.5px] tabular-nums">
                  <span className="text-[#52657A]">وسط</span>
                  <strong className="font-display font-extrabold text-[#0A2239]">
                    {formatEGP(item.sizes.medium)} ج
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFBFD] border border-[#E6EEF5] px-2 py-0.5 text-[11.5px] tabular-nums">
                  <span className="text-[#52657A]">كبير</span>
                  <strong className="font-display font-extrabold text-[#0A2239]">
                    {formatEGP(item.sizes.large)} ج
                  </strong>
                </span>
                {item.sizes.xlarge !== undefined && item.sizes.xlarge > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFBFD] border border-[#E6EEF5] px-2 py-0.5 text-[11.5px] tabular-nums">
                    <span className="text-[#52657A]">كبير جداً</span>
                    <strong className="font-display font-extrabold text-[#0A2239]">
                      {formatEGP(item.sizes.xlarge)} ج
                    </strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Button Area */}
        <div className="shrink-0 flex flex-col items-end justify-end self-end">
          {isSoldOut ? (
            <span className="min-h-[42px] inline-flex items-center rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] font-display font-bold text-[12px] px-3 cursor-not-allowed">
              غير متاح
            </span>
          ) : item.mechanic === 'fixed_meal' ? (
            fixedDirectKey && qtyInCart > 0 ? (
              <div className="inline-flex items-center rounded-xl bg-[#0066B2] text-white p-0.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => updateQuantity(fixedDirectKey, 1)}
                  aria-label={`زيادة كمية ${item.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="min-w-[24px] text-center font-display text-[14px] font-black tabular-nums">
                  {qtyInCart}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(fixedDirectKey, -1)}
                  aria-label={`تقليل كمية ${item.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleQuickAddFixed}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#0066B2] hover:bg-[#0A2239] active:scale-95 transition text-white font-display font-bold text-[12.5px] px-3.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => onCustomize(item)}
              aria-label={`اختيار وتخصيص ${item.name}`}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#EBF4FC] hover:bg-[#0066B2] text-[#0066B2] hover:text-white border border-[#CFE2F3] hover:border-[#0066B2] active:scale-95 transition font-display font-bold text-[12.5px] px-3 cursor-pointer"
            >
              {item.mechanic === 'size_only' ? (
                <Plus className="w-4 h-4" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5" />
              )}
              <span>{item.mechanic === 'by_weight' ? 'اختر الوزن' : 'اختر'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Secondary note button for fixed meals */}
      {item.mechanic === 'fixed_meal' && (
        <div className="pt-2 border-t border-[#F2F6FA] flex items-center justify-between">
          <span className="text-[11px] text-[#52657A]">جاهزة كاملة مع الإضافات</span>
          <button
            type="button"
            onClick={() => onCustomize(item)}
            className="text-[11.5px] font-display font-bold text-[#0066B2] hover:underline cursor-pointer"
          >
            إضافة ملاحظة للمطبخ
          </button>
        </div>
      )}
    </article>
  );
}
