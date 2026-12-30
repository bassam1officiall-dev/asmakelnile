import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  GripVertical,
  Minus,
  Plus,
  Scale,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_SAUCE_OPTIONS,
  FRESH_FISH_COOKING_OPTIONS,
  SHELLFISH_COOKING_OPTIONS,
  SIZE_LABELS,
  WEIGHT_OPTIONS,
  type MenuItem,
  type OrderingMechanic,
  type SizePrices,
} from '../data/menuData.ts';
import type { LiveMenuCategory } from '../types/liveMenu.ts';
import { matchesArabicQuery } from '../utils/arabicSearch.ts';
import { formatEGP } from '../utils/whatsappFormatter.ts';
import { EditableListEditor } from './EditableListEditor.tsx';
import { CookingOptionsEditor } from './CookingOptionsEditor.tsx';

const WEIGHT_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
const COOKING_PRESETS = Array.from(
  new Set([
    ...FRESH_FISH_COOKING_OPTIONS,
    ...SHELLFISH_COOKING_OPTIONS,
    'زيت وليمون',
    'مقفول رده',
    'مقفول زيت ولمون',
    'مقلي جزل',
    'مقلي سنجاري',
    'مشوي سنجاري',
    'مدفون بالرز',
    'اسكندراني',
    'توم',
    'كرفس',
    'طاجن أبيض',
    'طاجن أحمر',
    'محشي',
    'نيا',
  ])
);
const SAUCE_PRESETS = [...DEFAULT_SAUCE_OPTIONS, 'زبدة وليمون', 'سادة'];
const SIDES_PRESETS = ['أرز صيادية', 'عيش', 'سلطة', 'طحينة', 'شوربة سي فود', 'ملوخية'];

function getWeightLabel(value: number): string {
  const known = WEIGHT_OPTIONS.find((w) => w.value === value);
  return known ? known.shortLabel : `${value} كيلو`;
}

function getEffectiveWeights(item: MenuItem): number[] {
  if (item.allowedWeights && item.allowedWeights.length > 0) {
    return item.allowedWeights;
  }
  const base = WEIGHT_OPTIONS.map((o) => o.value);
  if (item.allowQuarterKg === false || (item.categoryId === 'fresh-fish' && !item.allowQuarterKg)) {
    return base.filter((v) => v !== 0.25);
  }
  return base;
}

interface AdminPricesTabProps {
  categories: LiveMenuCategory[];
  onUpdateItem: (categoryId: string, itemId: string, patch: Partial<MenuItem>) => void;
  onDeleteItem: (categoryId: string, itemId: string) => void;
  onDuplicateItem: (categoryId: string, item: MenuItem) => void;
  onMoveItem: (categoryId: string, fromIndex: number, toIndex: number) => void;
  onMoveItemToCategory: (fromCatId: string, itemId: string, toCatId: string) => void;
  onBulkUpdateCategory: (
    categoryId: string,
    matcher: (item: MenuItem) => boolean,
    patch: Partial<MenuItem>,
    label: string
  ) => void;
}

export function AdminPricesTab({
  categories,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onMoveItem,
  onMoveItemToCategory,
  onBulkUpdateCategory,
}: AdminPricesTabProps) {
  const [search, setSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [expandedItemId, setExpandedItemId] = useState<string>('');
  const [customWeightInput, setCustomWeightInput] = useState<Record<string, string>>({});
  const [dragState, setDragState] = useState<{ catId: string; index: number } | null>(null);

  const filteredCategories = useMemo(() => {
    const q = search.trim();
    return categories
      .filter((c) => selectedCatId === 'all' || c.id === selectedCatId)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (!q) return true;
          return matchesArabicQuery(
            `${item.name} ${cat.title} ${item.description ?? ''} ${(item.keywords ?? []).join(' ')}`,
            q
          );
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, search, selectedCatId]);

  const adjustSinglePrice = (
    catId: string,
    item: MenuItem,
    field: 'pricePerKg' | 'fixedPrice',
    delta: number
  ) => {
    const current = item[field] ?? 0;
    onUpdateItem(catId, item.id, { [field]: Math.max(0, current + delta) });
  };

  const adjustSizePrice = (
    catId: string,
    item: MenuItem,
    sizeKey: keyof SizePrices,
    value: number
  ) => {
    if (!item.sizes) return;
    onUpdateItem(catId, item.id, {
      sizes: { ...item.sizes, [sizeKey]: Math.max(0, value) },
    });
  };

  const handleMechanicChange = (
    catId: string,
    item: MenuItem,
    nextMechanic: OrderingMechanic
  ) => {
    const fallbackPrice =
      item.fixedPrice ?? item.pricePerKg ?? item.sizes?.small ?? 100;
    const patch: Partial<MenuItem> = { mechanic: nextMechanic };

    if (nextMechanic === 'fixed_meal' && item.fixedPrice === undefined) {
      patch.fixedPrice = fallbackPrice;
    } else if (nextMechanic === 'by_weight') {
      if (item.pricePerKg === undefined) patch.pricePerKg = fallbackPrice;
      if (!item.allowedWeights || item.allowedWeights.length === 0) {
        patch.allowedWeights = getEffectiveWeights(item);
      }
      if (!item.cookingOptions || item.cookingOptions.length === 0) {
        patch.cookingOptions = [...FRESH_FISH_COOKING_OPTIONS];
      }
    } else if (
      nextMechanic === 'size_only' ||
      nextMechanic === 'size_and_cooking' ||
      nextMechanic === 'size_and_sauce'
    ) {
      if (!item.sizes) {
        patch.sizes = {
          small: fallbackPrice,
          medium: fallbackPrice + 20,
          large: fallbackPrice + 40,
        };
      }
      if (
        nextMechanic === 'size_and_cooking' &&
        (!item.cookingOptions || item.cookingOptions.length === 0)
      ) {
        patch.cookingOptions = [...FRESH_FISH_COOKING_OPTIONS];
      }
      if (
        nextMechanic === 'size_and_sauce' &&
        (!item.sauceOptions || item.sauceOptions.length === 0)
      ) {
        patch.sauceOptions = [...DEFAULT_SAUCE_OPTIONS];
      }
    }

    onUpdateItem(catId, item.id, patch);
  };

  const toggleWeight = (catId: string, item: MenuItem, weight: number) => {
    const current = getEffectiveWeights(item);
    const exists = current.includes(weight);
    const next = exists
      ? current.filter((w) => w !== weight)
      : [...current, weight].sort((a, b) => a - b);
    onUpdateItem(catId, item.id, {
      allowedWeights: next,
      allowQuarterKg: next.includes(0.25),
    });
  };

  const addCustomWeight = (catId: string, item: MenuItem) => {
    const raw = (customWeightInput[item.id] ?? '').trim().replace(',', '.');
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const rounded = Math.round(parsed * 100) / 100;
    const current = getEffectiveWeights(item);
    if (!current.includes(rounded)) {
      const next = [...current, rounded];
      onUpdateItem(catId, item.id, {
        allowedWeights: next,
        allowQuarterKg: next.includes(0.25),
      });
    }
    setCustomWeightInput((prev) => ({ ...prev, [item.id]: '' }));
  };

  const moveWeight = (catId: string, item: MenuItem, idx: number, dir: -1 | 1) => {
    const current = [...getEffectiveWeights(item)];
    const target = idx + dir;
    if (target < 0 || target >= current.length) return;
    const [moved] = current.splice(idx, 1);
    current.splice(target, 0, moved);
    onUpdateItem(catId, item.id, { allowedWeights: current });
  };

  const setCustomWeightPrice = (
    catId: string,
    item: MenuItem,
    weight: number,
    rawVal: string
  ) => {
    const key = String(weight);
    const nextPrices: Record<string, number> = { ...(item.weightPrices ?? {}) };
    const cleaned = rawVal.trim();
    if (!cleaned) {
      delete nextPrices[key];
    } else {
      const parsed = Number(cleaned);
      if (Number.isFinite(parsed) && parsed > 0) {
        nextPrices[key] = Math.round(parsed * 100) / 100;
      } else {
        delete nextPrices[key];
      }
    }
    onUpdateItem(catId, item.id, { weightPrices: nextPrices });
  };

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52657A]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن صنف لتعديل السعر أو الأوزان أو التسوية..."
          className="w-full min-h-[44px] rounded-xl bg-white border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none pr-9 pl-10 text-[13.5px]"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="مسح البحث"
            className="absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#52657A] hover:bg-[#E6EEF5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedCatId('all')}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-display font-bold border transition cursor-pointer ${
            selectedCatId === 'all'
              ? 'bg-[#0066B2] border-[#0066B2] text-white'
              : 'bg-white border-[#E6EEF5] text-[#0A2239]'
          }`}
        >
          الكل
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCatId(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-display font-bold border transition cursor-pointer ${
              selectedCatId === cat.id
                ? 'bg-[#0066B2] border-[#0066B2] text-white'
                : 'bg-white border-[#E6EEF5] text-[#0A2239]'
            }`}
          >
            {cat.shortTitle}
          </button>
        ))}
      </div>

      {/* Tree of categories & items */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6EEF5] p-8 text-center text-[13px] text-[#52657A]">
          لا توجد أصناف مطابقة للبحث.
        </div>
      ) : (
        filteredCategories.map((cat) => {
          const isFiltering = Boolean(search.trim());
          return (
            <section key={cat.id} className="space-y-2">
              <div className="flex items-center justify-between px-1 pt-1">
                <h2 className="font-display text-[14.5px] font-black text-[#0A2239]">
                  {cat.title} {cat.hidden ? '(مخفي)' : ''}
                </h2>
                <span className="text-[11px] text-[#52657A] font-display font-bold tabular-nums">
                  {cat.items.length} صنف
                </span>
              </div>

              {cat.items.map((item, idx) => {
                const isExpanded = expandedItemId === item.id;
                const available = item.isAvailable;
                const activeWeights = getEffectiveWeights(item);
                const quarterAllowed = activeWeights.includes(0.25);

                return (
                  <div
                    key={item.id}
                    draggable={!isFiltering}
                    onDragStart={() => setDragState({ catId: cat.id, index: idx })}
                    onDragOver={(e) => {
                      if (!isFiltering && dragState && dragState.catId === cat.id) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={() => {
                      if (
                        !isFiltering &&
                        dragState &&
                        dragState.catId === cat.id &&
                        dragState.index !== idx
                      ) {
                        onMoveItem(cat.id, dragState.index, idx);
                      }
                      setDragState(null);
                    }}
                    onDragEnd={() => setDragState(null)}
                    className={`rounded-2xl border p-3 transition ${
                      available
                        ? 'bg-white border-[#E6EEF5]'
                        : 'bg-[#FFF7F4] border-[#D94E1F]/35'
                    }`}
                  >
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-1.5 min-w-0 flex-1">
                        {!isFiltering && (
                          <span
                            className="mt-1 text-[#94A3B8] cursor-grab active:cursor-grabbing shrink-0"
                            title="اسحب لإعادة الترتيب"
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-[14px] font-extrabold text-[#0A2239] leading-snug">
                            {item.name}
                          </h3>
                          <span className="text-[10.5px] text-[#52657A]">
                            {item.mechanic === 'by_weight'
                              ? 'بالكيلو'
                              : item.mechanic === 'fixed_meal'
                                ? 'سعر ثابت'
                                : 'متعدد الأحجام'}
                            {item.mechanic === 'by_weight' &&
                              (quarterAllowed ? ' • يقبل ربع كيلو' : ' • بدون ربع كيلو')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(cat.id, item.id, { isPopular: !item.isPopular })
                          }
                          aria-label="الأكثر طلباً"
                          className={`h-9 w-9 rounded-xl inline-flex items-center justify-center border transition cursor-pointer ${
                            item.isPopular
                              ? 'bg-[#FFF8E1] border-[#F5B700] text-[#B88200]'
                              : 'bg-[#FAFBFD] border-[#E6EEF5] text-[#94A3B8]'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${item.isPopular ? 'fill-current' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(cat.id, item.id, { isAvailable: !available })
                          }
                          className={`min-h-[36px] rounded-xl px-2.5 text-[11px] font-display font-extrabold border transition cursor-pointer ${
                            available
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-[#D94E1F] border-[#D94E1F] text-white'
                          }`}
                        >
                          {available ? 'متاح' : 'خلص'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedItemId(isExpanded ? '' : item.id)}
                          aria-label="تعديل كل التفاصيل"
                          className="h-9 w-9 rounded-xl inline-flex items-center justify-center bg-[#F1F5F9] text-[#0A2239] cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Quick Price Row */}
                    {item.mechanic === 'by_weight' && (
                      <div className="flex items-center justify-between gap-2 bg-[#FAFBFD] border border-[#E6EEF5] rounded-xl p-2">
                        <span className="text-[11.5px] font-bold text-[#52657A]">سعر الكيلو</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustSinglePrice(cat.id, item, 'pricePerKg', -10)}
                            className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" /> 10
                          </button>
                          <input
                            type="number"
                            inputMode="numeric"
                            dir="ltr"
                            value={item.pricePerKg ?? 0}
                            onChange={(e) =>
                              onUpdateItem(cat.id, item.id, {
                                pricePerKg: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-[74px] min-h-[36px] rounded-lg bg-white border border-[#0066B2]/40 text-center font-display text-[14px] font-black text-[#0066B2] tabular-nums outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustSinglePrice(cat.id, item, 'pricePerKg', 10)}
                            className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> 10
                          </button>
                        </div>
                      </div>
                    )}

                    {item.mechanic === 'fixed_meal' && (
                      <div className="flex items-center justify-between gap-2 bg-[#FAFBFD] border border-[#E6EEF5] rounded-xl p-2">
                        <span className="text-[11.5px] font-bold text-[#52657A]">السعر</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustSinglePrice(cat.id, item, 'fixedPrice', -10)}
                            className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" /> 10
                          </button>
                          <input
                            type="number"
                            inputMode="numeric"
                            dir="ltr"
                            value={item.fixedPrice ?? 0}
                            onChange={(e) =>
                              onUpdateItem(cat.id, item.id, {
                                fixedPrice: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-[74px] min-h-[36px] rounded-lg bg-white border border-[#0066B2]/40 text-center font-display text-[14px] font-black text-[#0066B2] tabular-nums outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustSinglePrice(cat.id, item, 'fixedPrice', 10)}
                            className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> 10
                          </button>
                        </div>
                      </div>
                    )}

                    {item.sizes && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {(['small', 'medium', 'large', 'xlarge'] as Array<keyof SizePrices>)
                          .filter((k) => item.sizes![k] !== undefined)
                          .map((sizeKey) => (
                            <label
                              key={sizeKey}
                              className="rounded-xl bg-[#FAFBFD] border border-[#E6EEF5] p-1.5 text-center"
                            >
                              <span className="block text-[10.5px] font-bold text-[#52657A] mb-1">
                                {SIZE_LABELS[sizeKey]}
                              </span>
                              <input
                                type="number"
                                inputMode="numeric"
                                dir="ltr"
                                value={item.sizes![sizeKey] ?? 0}
                                onChange={(e) =>
                                  adjustSizePrice(
                                    cat.id,
                                    item,
                                    sizeKey,
                                    Number(e.target.value) || 0
                                  )
                                }
                                className="w-full min-h-[34px] rounded-lg bg-white border border-[#D7E3EE] focus:border-[#0066B2] text-center font-display text-[13.5px] font-black text-[#0A2239] tabular-nums outline-none"
                              />
                            </label>
                          ))}
                      </div>
                    )}

                    {/* Expanded 100% Full Editor */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-[#E6EEF5] space-y-3">
                        {/* Name & Description */}
                        <div className="space-y-2">
                          <div>
                            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
                              اسم الصنف
                            </label>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                onUpdateItem(cat.id, item.id, { name: e.target.value })
                              }
                              className="w-full min-h-[40px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[13px]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
                              الوصف
                            </label>
                            <textarea
                              rows={2}
                              value={item.description ?? ''}
                              onChange={(e) =>
                                onUpdateItem(cat.id, item.id, { description: e.target.value })
                              }
                              className="w-full rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] p-2.5 text-[12.5px] resize-none"
                            />
                          </div>
                        </div>

                        {/* Mechanic + Category Transfer */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
                              نوع التسعير
                            </label>
                            <select
                              value={item.mechanic}
                              onChange={(e) =>
                                handleMechanicChange(
                                  cat.id,
                                  item,
                                  e.target.value as OrderingMechanic
                                )
                              }
                              className="w-full min-h-[40px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-2 text-[12px] font-bold"
                            >
                              <option value="fixed_meal">سعر ثابت</option>
                              <option value="by_weight">بالكيلو</option>
                              <option value="size_only">أحجام فقط</option>
                              <option value="size_and_cooking">أحجام + تسوية</option>
                              <option value="size_and_sauce">أحجام + صوص</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
                              نقل لقسم آخر
                            </label>
                            <select
                              value={item.categoryId}
                              onChange={(e) => {
                                const targetCat = e.target.value;
                                if (targetCat !== cat.id) {
                                  onMoveItemToCategory(cat.id, item.id, targetCat);
                                }
                              }}
                              className="w-full min-h-[40px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-2 text-[12px] font-bold"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Popular Tag */}
                        <div>
                          <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
                            نص البادج (popularTag)
                          </label>
                          <input
                            type="text"
                            value={item.popularTag ?? ''}
                            onChange={(e) =>
                              onUpdateItem(cat.id, item.id, {
                                popularTag: e.target.value || undefined,
                              })
                            }
                            placeholder="مثال: الأكثر مبيعاً / يبدأ من 30 ج"
                            className="w-full min-h-[38px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[12.5px]"
                          />
                        </div>

                        {/* Toggle optional XLARGE size */}
                        {item.sizes && (
                          <div className="flex items-center justify-between rounded-xl bg-[#FAFBFD] border border-[#E6EEF5] px-3 py-2">
                            <span className="text-[12px] font-bold text-[#0A2239]">
                              مقاس كبير جداً (xlarge)
                            </span>
                            {item.sizes.xlarge !== undefined ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const { xlarge: _x, ...rest } = item.sizes!;
                                  onUpdateItem(cat.id, item.id, { sizes: rest });
                                }}
                                className="min-h-[32px] rounded-full bg-[#D94E1F]/12 text-[#D94E1F] px-3 text-[11.5px] font-display font-bold cursor-pointer"
                              >
                                حذف xlarge
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateItem(cat.id, item.id, {
                                    sizes: {
                                      ...item.sizes!,
                                      xlarge: (item.sizes!.large || 100) + 20,
                                    },
                                  })
                                }
                                className="min-h-[32px] rounded-full bg-[#0066B2] text-white px-3 text-[11.5px] font-display font-bold cursor-pointer"
                              >
                                + إضافة xlarge
                              </button>
                            )}
                          </div>
                        )}

                        {/* FULL WEIGHT CONTROL (for by_weight items) */}
                        {item.mechanic === 'by_weight' && (
                          <div className="space-y-2.5 rounded-xl bg-[#F3F8FC] border border-[#CFE2F3] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-display font-black text-[#0A2239]">
                                <Scale className="w-4 h-4 text-[#0066B2]" />
                                إدارة الأوزان
                              </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onBulkUpdateCategory(
                                        cat.id,
                                        (target) => target.mechanic === 'by_weight',
                                        {
                                          allowedWeights: [...activeWeights],
                                          allowQuarterKg: quarterAllowed,
                                          ...(item.weightPrices
                                            ? { weightPrices: { ...item.weightPrices } }
                                            : {}),
                                        },
                                        'الأوزان وأسعارها'
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#0A2239] text-[#F5B700] px-2.5 py-1 text-[10.5px] font-display font-bold cursor-pointer"
                                  >
                                <Copy className="w-3 h-3" />
                                <span>تطبيق على القسم</span>
                              </button>
                            </div>

                            {/* Quarter kg toggle */}
                            <div className="flex items-center justify-between rounded-lg bg-white border border-[#DCE8F4] px-3 py-2">
                              <span className="text-[12px] font-bold text-[#0A2239]">
                                السماح بطلب ربع كيلو (0.25)
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleWeight(cat.id, item, 0.25)}
                                className={`min-h-[32px] rounded-full px-3 text-[11.5px] font-display font-extrabold cursor-pointer ${
                                  quarterAllowed
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-[#E6EEF5] text-[#52657A]'
                                }`}
                              >
                                {quarterAllowed ? 'مفعّل' : 'مخفي'}
                              </button>
                            </div>

                            {/* Quick Presets */}
                            <div className="flex flex-wrap gap-1.5">
                              {WEIGHT_PRESETS.map((w) => {
                                const active = activeWeights.includes(w);
                                return (
                                  <button
                                    key={w}
                                    type="button"
                                    onClick={() => toggleWeight(cat.id, item, w)}
                                    className={`min-h-[32px] rounded-full px-2.5 text-[11px] font-display font-bold border tabular-nums cursor-pointer ${
                                      active
                                        ? 'bg-[#0066B2] border-[#0066B2] text-white'
                                        : 'bg-white border-[#CBD5E1] text-[#334155]'
                                    }`}
                                  >
                                    {active ? '✓ ' : '+ '}
                                    {getWeightLabel(w)}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Active weights with independent custom price input + reorder + remove */}
                            <div className="space-y-1.5">
                              {activeWeights.map((w, wIdx) => {
                                const autoCalc = Math.round((item.pricePerKg ?? 0) * w * 100) / 100;
                                const customPrice = item.weightPrices?.[String(w)];
                                return (
                                  <div
                                    key={w}
                                    className="flex items-center justify-between gap-1.5 rounded-lg bg-white border border-[#DCE8F4] px-2.5 py-1.5"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <span className="block text-[12px] font-bold text-[#0A2239] tabular-nums">
                                        {getWeightLabel(w)} ({w} كجم)
                                      </span>
                                      <span className="block text-[10px] text-[#52657A]">
                                        {customPrice !== undefined && customPrice > 0
                                          ? 'سعر مستقل مخصص'
                                          : `محسوب تلقائي: ${formatEGP(autoCalc)} ج.م`}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <input
                                        type="number"
                                        inputMode="numeric"
                                        dir="ltr"
                                        min="0"
                                        value={customPrice !== undefined ? customPrice : ''}
                                        onChange={(e) =>
                                          setCustomWeightPrice(cat.id, item, w, e.target.value)
                                        }
                                        placeholder={formatEGP(autoCalc)}
                                        aria-label={`سعر ${getWeightLabel(w)}`}
                                        className="w-[66px] min-h-[34px] rounded-md bg-[#FAFBFD] border border-[#0066B2]/40 focus:border-[#0066B2] text-center font-display text-[13px] font-black text-[#0066B2] tabular-nums outline-none"
                                      />
                                      <span className="text-[10.5px] font-bold text-[#52657A]">ج</span>
                                      <button
                                        type="button"
                                        disabled={wIdx === 0}
                                        onClick={() => moveWeight(cat.id, item, wIdx, -1)}
                                        className="h-7 w-7 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={wIdx === activeWeights.length - 1}
                                        onClick={() => moveWeight(cat.id, item, wIdx, 1)}
                                        className="h-7 w-7 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => toggleWeight(cat.id, item, w)}
                                        className="h-7 w-7 rounded-md text-[#D94E1F] hover:bg-[#D94E1F]/10 inline-flex items-center justify-center cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Custom decimal weight input */}
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                inputMode="decimal"
                                dir="ltr"
                                value={customWeightInput[item.id] ?? ''}
                                onChange={(e) =>
                                  setCustomWeightInput((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                placeholder="وزن مخصص مثل 0.35 أو 4"
                                className="flex-1 min-h-[38px] rounded-xl bg-white border border-[#D7E3EE] px-3 text-[12.5px] text-right"
                              />
                              <button
                                type="button"
                                onClick={() => addCustomWeight(cat.id, item)}
                                className="min-h-[38px] rounded-xl bg-[#0066B2] text-white px-3 text-[12px] font-display font-bold cursor-pointer shrink-0"
                              >
                                + وزن
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Cooking Options + Optional Extra Price */}
                        {(item.mechanic === 'by_weight' ||
                          item.mechanic === 'size_and_cooking') && (
                          <CookingOptionsEditor
                            options={item.cookingOptions ?? []}
                            extraPrices={item.cookingExtraPrices ?? {}}
                            presets={COOKING_PRESETS}
                            onChange={(nextOptions, nextExtraPrices) =>
                              onUpdateItem(cat.id, item.id, {
                                cookingOptions: nextOptions,
                                cookingExtraPrices: nextExtraPrices,
                              })
                            }
                            onBulkApply={() =>
                              onBulkUpdateCategory(
                                cat.id,
                                (target) =>
                                  target.mechanic === 'by_weight' ||
                                  target.mechanic === 'size_and_cooking',
                                {
                                  cookingOptions: [...(item.cookingOptions ?? [])],
                                  cookingExtraPrices: { ...(item.cookingExtraPrices ?? {}) },
                                },
                                'طرق التسوية وأسعارها الإضافية'
                              )
                            }
                          />
                        )}

                        {/* Sauce Options */}
                        {item.mechanic === 'size_and_sauce' && (
                          <EditableListEditor
                            label="خيارات الصوص"
                            items={item.sauceOptions ?? []}
                            presets={SAUCE_PRESETS}
                            placeholder="إضافة صوص جديد..."
                            onChange={(next) =>
                              onUpdateItem(cat.id, item.id, { sauceOptions: next })
                            }
                          />
                        )}

                        {/* Included Sides */}
                        <EditableListEditor
                          label="المقبلات / الإضافات المشمولة"
                          items={item.includedSides ?? []}
                          presets={SIDES_PRESETS}
                          placeholder="مثال: سلطة، طحينة..."
                          onChange={(next) =>
                            onUpdateItem(cat.id, item.id, { includedSides: next })
                          }
                        />

                        {/* Search Keywords */}
                        <EditableListEditor
                          label="كلمات البحث (Keywords)"
                          items={item.keywords ?? []}
                          placeholder="مثال: بلطى، سمك..."
                          onChange={(next) =>
                            onUpdateItem(cat.id, item.id, { keywords: next })
                          }
                        />

                        {/* Footer Actions: Reorder / Duplicate / Delete */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                          <div className="flex items-center gap-1">
                            {!isFiltering && (
                              <>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => onMoveItem(cat.id, idx, idx - 1)}
                                  className="min-h-[36px] px-2.5 rounded-lg bg-[#F1F5F9] disabled:opacity-40 text-[#0A2239] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" /> أعلى
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === cat.items.length - 1}
                                  onClick={() => onMoveItem(cat.id, idx, idx + 1)}
                                  className="min-h-[36px] px-2.5 rounded-lg bg-[#F1F5F9] disabled:opacity-40 text-[#0A2239] text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" /> أسفل
                                </button>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onDuplicateItem(cat.id, item)}
                              className="min-h-[36px] px-3 rounded-lg bg-[#EBF4FC] text-[#0066B2] text-[12px] font-display font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" /> تكرار
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`حذف "${item.name}"؟`)) {
                                  onDeleteItem(cat.id, item.id);
                                }
                              }}
                              className="min-h-[36px] px-3 rounded-lg bg-[#D94E1F]/10 text-[#D94E1F] text-[12px] font-display font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          );
        })
      )}
    </div>
  );
}
