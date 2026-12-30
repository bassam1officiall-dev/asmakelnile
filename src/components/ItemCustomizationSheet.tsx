import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChefHat, Minus, Plus, Scale, ShoppingBag, X } from 'lucide-react';
import {
  calculateWeightPrice,
  formatWeightLabel,
  getCookingExtraPrice,
  DEFAULT_SAUCE_OPTIONS,
  FRESH_FISH_COOKING_OPTIONS,
  SIZE_LABELS,
  WEIGHT_OPTIONS,
  type MenuItem,
  type SizePrices,
} from '../data/menuData';
import { useCartStore } from '../store/useCartStore';
import { formatEGP } from '../utils/whatsappFormatter';

interface ItemCustomizationSheetProps {
  item: MenuItem | null;
  onClose: () => void;
}

function buildWeightOption(value: number) {
  const label = formatWeightLabel(value);
  return {
    value,
    label,
    shortLabel: label,
  };
}

function getWeightOptionsForItem(target: MenuItem | null) {
  if (!target) return WEIGHT_OPTIONS.filter((o) => o.value !== 0.125);

  let rawValues: number[];
  if (target.allowedWeights && target.allowedWeights.length > 0) {
    rawValues = target.allowedWeights.filter((v) => typeof v === 'number' && v > 0);
  } else {
    rawValues = WEIGHT_OPTIONS.map((o) => o.value).filter((v) => v !== 0.125);
  }

  // Respect allowQuarterKg explicitly
  if (target.allowQuarterKg === false) {
    rawValues = rawValues.filter((v) => v !== 0.25);
  } else if (target.categoryId === 'fresh-fish' && !target.allowQuarterKg) {
    rawValues = rawValues.filter((v) => v !== 0.25);
  } else if (target.allowQuarterKg === true && !rawValues.includes(0.25)) {
    rawValues = [0.25, ...rawValues];
  }

  // De-duplicate while preserving admin's exact order
  const unique: number[] = [];
  for (const v of rawValues) {
    if (!unique.includes(v)) unique.push(v);
  }

  return unique.map(buildWeightOption);
}

export function ItemCustomizationSheet({ item, onClose }: ItemCustomizationSheetProps) {
  const addItem = useCartStore((s) => s.addItem);

  const [selectedWeight, setSelectedWeight] = useState<number>(1);
  const [selectedSize, setSelectedSize] = useState<keyof SizePrices>('small');
  const [selectedCooking, setSelectedCooking] = useState<string>('');
  const [selectedSauce, setSelectedSauce] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  // Reset selections when a new item opens
  useEffect(() => {
    if (!item) return;
    if (item.mechanic === 'by_weight') {
      const available = getWeightOptionsForItem(item);
      const hasHalf = available.some((o) => o.value === 0.5);
      setSelectedWeight(hasHalf ? 0.5 : (available[0]?.value ?? 1));
    } else {
      setSelectedWeight(1);
    }
    setSelectedSize('small');
    setQuantity(1);
    setNotes('');

    const cookingList =
      item.cookingOptions && item.cookingOptions.length > 0
        ? item.cookingOptions
        : item.mechanic === 'by_weight' || item.mechanic === 'size_and_cooking'
          ? FRESH_FISH_COOKING_OPTIONS
          : [];
    setSelectedCooking(cookingList[0] ?? '');

    const sauceList =
      item.sauceOptions && item.sauceOptions.length > 0
        ? item.sauceOptions
        : item.mechanic === 'size_and_sauce'
          ? DEFAULT_SAUCE_OPTIONS
          : [];
    setSelectedSauce(sauceList[0] ?? '');
  }, [item]);

  // Prevent background scroll when sheet is open
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);

  const computeUnitPrice = (target: MenuItem): number => {
    const cookingExtra =
      target.mechanic === 'by_weight' || target.mechanic === 'size_and_cooking'
        ? getCookingExtraPrice(target, selectedCooking)
        : 0;
    let base = 0;
    if (target.mechanic === 'by_weight') {
      base = calculateWeightPrice(target, selectedWeight);
    } else if (target.mechanic === 'fixed_meal') {
      base = target.fixedPrice ?? 0;
    } else if (target.sizes) {
      base = target.sizes[selectedSize] ?? target.sizes.small;
    }
    return Math.round((base + cookingExtra) * 100) / 100;
  };

  const handleAdd = () => {
    if (!item) return;
    const unitPrice = computeUnitPrice(item);

    let selectedLabel: string | undefined;
    let weightKg: number | undefined;

    if (item.mechanic === 'by_weight') {
      const opt = buildWeightOption(selectedWeight);
      selectedLabel = opt.shortLabel;
      weightKg = selectedWeight;
    } else if (item.mechanic === 'fixed_meal') {
      selectedLabel = 'وجبة كاملة';
    } else if (item.sizes) {
      selectedLabel = SIZE_LABELS[selectedSize];
    }

    const needsCooking =
      (item.mechanic === 'by_weight' || item.mechanic === 'size_and_cooking') &&
      Boolean(selectedCooking);

    const needsSauce = item.mechanic === 'size_and_sauce' && Boolean(selectedSauce);

    addItem({
      itemId: item.id,
      name: item.name,
      categoryId: item.categoryId,
      unitPrice,
      quantity,
      selectedLabel,
      weightKg,
      cookingStyle: needsCooking ? selectedCooking : undefined,
      sauce: needsSauce ? selectedSauce : undefined,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  const weightOptions = getWeightOptionsForItem(item);

  const cookingList =
    item && (item.mechanic === 'by_weight' || item.mechanic === 'size_and_cooking')
      ? item.cookingOptions && item.cookingOptions.length > 0
        ? item.cookingOptions
        : FRESH_FISH_COOKING_OPTIONS
      : [];

  const sauceList =
    item && item.mechanic === 'size_and_sauce'
      ? item.sauceOptions && item.sauceOptions.length > 0
        ? item.sauceOptions
        : DEFAULT_SAUCE_OPTIONS
      : [];

  const unitPrice = item ? computeUnitPrice(item) : 0;
  const lineTotal = Math.round(unitPrice * quantity * 100) / 100;

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-item-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A2239]/55 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[480px] max-h-[88vh] flex flex-col rounded-t-[24px] bg-[#FAFBFD] shadow-2xl overflow-hidden"
          >
            {/* Grab handle */}
            <div className="flex justify-center pt-2.5 pb-1 bg-white">
              <div className="h-1.5 w-11 rounded-full bg-[#D5E1EC]" />
            </div>

            {/* Header */}
            <div className="px-4 pt-1.5 pb-3 bg-white border-b border-[#E6EEF5] flex items-start justify-between gap-3">
              <div>
                <h2
                  id="sheet-item-title"
                  className="font-display text-[18px] font-black text-[#0A2239] leading-snug"
                >
                  {item.name}
                </h2>
                {item.mechanic === 'by_weight' && item.pricePerKg !== undefined && (
                  <p className="mt-0.5 text-[12.5px] text-[#52657A] tabular-nums">
                    سعر الكيلو:{' '}
                    <strong className="text-[#0066B2] font-display font-extrabold">
                      {formatEGP(item.pricePerKg)} ج.م
                    </strong>
                  </p>
                )}
                {item.includedSides && item.includedSides.length > 0 && (
                  <p className="mt-1 text-[11.5px] text-[#2B4A66] bg-[#F3F8FC] border border-[#E2ECF5] rounded-lg px-2 py-1 inline-block">
                    <strong className="font-display text-[#0066B2]">شامل: </strong>
                    {item.includedSides.join(' + ')}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0A2239] active:scale-95 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Weight Selector (Mechanic A) */}
              {item.mechanic === 'by_weight' && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-display text-[14px] font-extrabold text-[#0A2239]">
                      <Scale className="w-4 h-4 text-[#0066B2]" />
                      اختر الوزن
                    </span>
                    <span className="text-[11px] font-bold text-[#D94E1F] bg-[#D94E1F]/10 rounded-full px-2 py-0.5">
                      مطلوب
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {weightOptions.map((opt) => {
                      const active = selectedWeight === opt.value;
                      const calcPrice = calculateWeightPrice(item, opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelectedWeight(opt.value)}
                          className={`min-h-[54px] rounded-xl border p-2.5 text-right transition cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#EBF4FC] border-[#0066B2] ring-1 ring-[#0066B2]'
                              : 'bg-white border-[#E6EEF5] hover:border-[#B9D2E8]'
                          }`}
                        >
                          <div>
                            <span
                              className={`block font-display text-[13px] font-extrabold ${
                                active ? 'text-[#0066B2]' : 'text-[#0A2239]'
                              }`}
                            >
                              {opt.shortLabel}
                            </span>
                            <span className="text-[11px] text-[#52657A] tabular-nums">
                              {opt.value} كجم
                            </span>
                          </div>
                          <span className="font-display text-[13.5px] font-black text-[#0A2239] tabular-nums whitespace-nowrap">
                            {formatEGP(calcPrice)} ج
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector (Mechanics B, C, D) */}
              {item.sizes && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-display text-[14px] font-extrabold text-[#0A2239]">
                      اختر الحجم
                    </span>
                    <span className="text-[11px] font-bold text-[#D94E1F] bg-[#D94E1F]/10 rounded-full px-2 py-0.5">
                      مطلوب
                    </span>
                  </div>

                  <div
                    className={`grid gap-2 ${
                      item.sizes.xlarge !== undefined && item.sizes.xlarge > 0
                        ? 'grid-cols-2'
                        : 'grid-cols-3'
                    }`}
                  >
                    {(['small', 'medium', 'large', 'xlarge'] as Array<keyof SizePrices>)
                      .filter((key) => {
                        const val = item.sizes![key];
                        if (key === 'xlarge') return val !== undefined && val > 0;
                        return val !== undefined;
                      })
                      .map((key) => {
                        const active = selectedSize === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedSize(key)}
                            className={`min-h-[62px] rounded-xl border p-2.5 text-center transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                              active
                                ? 'bg-[#0066B2] border-[#0066B2] text-white shadow-sm'
                                : 'bg-white border-[#E6EEF5] text-[#0A2239] hover:border-[#0066B2]/40'
                            }`}
                          >
                            <span className="font-display text-[13px] font-extrabold">
                              {SIZE_LABELS[key]}
                            </span>
                            <span
                              className={`font-display text-[14px] font-black tabular-nums ${
                                active ? 'text-[#F5B700]' : 'text-[#0066B2]'
                              }`}
                            >
                              {formatEGP(item.sizes![key]!)} ج
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Cooking Style Selector */}
              {cookingList.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-display text-[14px] font-extrabold text-[#0A2239]">
                      <ChefHat className="w-4 h-4 text-[#0066B2]" />
                      طريقة التسوية
                    </span>
                    <span className="text-[11px] font-bold text-[#D94E1F] bg-[#D94E1F]/10 rounded-full px-2 py-0.5">
                      مطلوب
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {cookingList.map((style) => {
                      const active = selectedCooking === style;
                      const extra = getCookingExtraPrice(item, style);
                      return (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setSelectedCooking(style)}
                          className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[13px] font-display font-bold transition cursor-pointer ${
                            active
                              ? 'bg-[#0A2239] border-[#0A2239] text-white'
                              : 'bg-white border-[#E6EEF5] text-[#0A2239] hover:border-[#0066B2]/40'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-[#F5B700]" />}
                          <span>{style}</span>
                          {extra > 0 && (
                            <span
                              className={`text-[11px] font-black tabular-nums rounded-md px-1.5 py-0.5 ${
                                active
                                  ? 'bg-[#F5B700]/20 text-[#F5B700]'
                                  : 'bg-[#EBF4FC] text-[#0066B2]'
                              }`}
                            >
                              +{formatEGP(extra)} ج
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sauce Selector (Mechanic B) */}
              {sauceList.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-display text-[14px] font-extrabold text-[#0A2239]">
                      اختر الصوص
                    </span>
                    <span className="text-[11px] font-bold text-[#D94E1F] bg-[#D94E1F]/10 rounded-full px-2 py-0.5">
                      مطلوب
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {sauceList.map((sauce) => {
                      const active = selectedSauce === sauce;
                      const isRed = sauce.includes('أحمر');
                      return (
                        <button
                          key={sauce}
                          type="button"
                          onClick={() => setSelectedSauce(sauce)}
                          className={`min-h-[48px] rounded-xl border px-3 py-2 font-display text-[13px] font-extrabold transition cursor-pointer flex items-center justify-center gap-2 ${
                            active
                              ? isRed
                                ? 'bg-[#D94E1F] border-[#D94E1F] text-white'
                                : 'bg-[#0A2239] border-[#0A2239] text-white'
                              : 'bg-white border-[#E6EEF5] text-[#0A2239] hover:border-[#0066B2]/40'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              active
                                ? 'bg-white'
                                : isRed
                                  ? 'bg-[#D94E1F]'
                                  : 'bg-[#F5E8C7] border border-[#C9B382]'
                            }`}
                          />
                          <span>{sauce}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Notes field */}
              <div>
                <label
                  htmlFor="item-notes"
                  className="block font-display text-[13.5px] font-extrabold text-[#0A2239] mb-1.5"
                >
                  ملاحظات للمطبخ <span className="text-[#52657A] font-medium text-[11.5px]">(اختياري)</span>
                </label>
                <textarea
                  id="item-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: بدون شطة، زيادة ليمون، تسوية خفيفة..."
                  className="w-full rounded-xl bg-white border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none p-3 text-[13px] text-[#0F1E2E] placeholder:text-[#8699AD] resize-none transition"
                />
              </div>
            </div>

            {/* Sticky Footer CTA */}
            <div className="px-4 pt-3 pb-safe bg-white border-t border-[#E6EEF5] flex items-center gap-3">
              {/* Quantity Stepper */}
              <div className="inline-flex items-center rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="زيادة الكمية"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0A2239] shadow-xs active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="min-w-[30px] text-center font-display text-[15px] font-black text-[#0A2239] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="تقليل الكمية"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0A2239] shadow-xs active:scale-95 transition cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-h-[48px] inline-flex items-center justify-between gap-2 rounded-xl bg-[#0066B2] hover:bg-[#0A2239] active:scale-[0.98] transition text-white px-4 font-display font-extrabold text-[14px] cursor-pointer shadow-sm"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4" />
                  <span>إضافة للسلة</span>
                </span>
                <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[13.5px] font-black tabular-nums">
                  {formatEGP(lineTotal)} ج
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
