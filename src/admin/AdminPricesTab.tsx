import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Minus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { SIZE_LABELS, type MenuItem, type SizePrices } from '../data/menuData';
import type { LiveMenuCategory } from '../types/liveMenu';
import { matchesArabicQuery } from '../utils/arabicSearch';

interface AdminPricesTabProps {
  categories: LiveMenuCategory[];
  onUpdateItem: (categoryId: string, itemId: string, patch: Partial<MenuItem>) => void;
  onDeleteItem: (categoryId: string, itemId: string) => void;
  onMoveItem: (categoryId: string, fromIndex: number, toIndex: number) => void;
}

export function AdminPricesTab({
  categories,
  onUpdateItem,
  onDeleteItem,
  onMoveItem,
}: AdminPricesTabProps) {
  const [search, setSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('all');
  const [expandedItemId, setExpandedItemId] = useState<string>('');
  const [newCookingText, setNewCookingText] = useState<Record<string, string>>({});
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

  const addCookingOption = (catId: string, item: MenuItem) => {
    const text = (newCookingText[item.id] ?? '').trim();
    if (!text) return;
    const list = item.cookingOptions ?? [];
    if (list.includes(text)) return;
    onUpdateItem(catId, item.id, { cookingOptions: [...list, text] });
    setNewCookingText((prev) => ({ ...prev, [item.id]: '' }));
  };

  const removeCookingOption = (catId: string, item: MenuItem, idx: number) => {
    const list = item.cookingOptions ?? [];
    onUpdateItem(catId, item.id, {
      cookingOptions: list.filter((_, i) => i !== idx),
    });
  };

  const moveCookingOption = (
    catId: string,
    item: MenuItem,
    idx: number,
    dir: -1 | 1
  ) => {
    const list = [...(item.cookingOptions ?? [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    onUpdateItem(catId, item.id, { cookingOptions: list });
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
          placeholder="ابحث عن صنف لتعديل السعر أو التفاصيل..."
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
                          aria-label="تعديل التفاصيل"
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
                      <div className="grid grid-cols-3 gap-1.5">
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

                    {/* Expanded full editor */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-[#E6EEF5] space-y-3">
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

                        {/* Quarter kg toggle for weight items */}
                        {item.mechanic === 'by_weight' && (
                          <div className="flex items-center justify-between rounded-xl bg-[#FAFBFD] border border-[#E6EEF5] px-3 py-2">
                            <span className="text-[12px] font-bold text-[#0A2239]">
                              السماح بوزن ربع كيلو
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateItem(cat.id, item.id, {
                                  allowQuarterKg: !item.allowQuarterKg,
                                })
                              }
                              className={`min-h-[32px] rounded-full px-3 text-[11.5px] font-display font-bold cursor-pointer ${
                                item.allowQuarterKg
                                  ? 'bg-[#0066B2] text-white'
                                  : 'bg-[#E6EEF5] text-[#52657A]'
                              }`}
                            >
                              {item.allowQuarterKg ? 'مسموح' : 'غير مسموح'}
                            </button>
                          </div>
                        )}

                        {/* Cooking options add / remove / reorder */}
                        {(item.mechanic === 'by_weight' ||
                          item.mechanic === 'size_and_cooking') && (
                          <div className="space-y-2">
                            <span className="block text-[11.5px] font-bold text-[#52657A]">
                              طرق التسوية
                            </span>
                            <div className="space-y-1.5">
                              {(item.cookingOptions ?? []).map((opt, optIdx) => (
                                <div
                                  key={`${opt}-${optIdx}`}
                                  className="flex items-center justify-between gap-2 rounded-lg bg-[#FAFBFD] border border-[#E6EEF5] px-2.5 py-1.5"
                                >
                                  <span className="text-[12.5px] font-semibold text-[#0A2239]">
                                    {opt}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => moveCookingOption(cat.id, item, optIdx, -1)}
                                      className="h-7 w-7 rounded-md bg-white border border-[#E2E8F0] inline-flex items-center justify-center cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveCookingOption(cat.id, item, optIdx, 1)}
                                      className="h-7 w-7 rounded-md bg-white border border-[#E2E8F0] inline-flex items-center justify-center cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeCookingOption(cat.id, item, optIdx)}
                                      className="h-7 w-7 rounded-md text-[#D94E1F] hover:bg-[#D94E1F]/10 inline-flex items-center justify-center cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={newCookingText[item.id] ?? ''}
                                onChange={(e) =>
                                  setNewCookingText((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                placeholder="إضافة طريقة تسوية جديدة..."
                                className="flex-1 min-h-[38px] rounded-xl bg-white border border-[#D7E3EE] px-3 text-[12.5px]"
                              />
                              <button
                                type="button"
                                onClick={() => addCookingOption(cat.id, item)}
                                className="min-h-[38px] rounded-xl bg-[#0066B2] text-white px-3 text-[12px] font-display font-bold cursor-pointer"
                              >
                                إضافة
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Move & Delete Item */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
                          <div className="flex items-center gap-1.5">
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
