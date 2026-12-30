import { useMemo, useState } from 'react';
import { Minus, Plus, Search, Star, X } from 'lucide-react';
import { SIZE_LABELS, type MenuItem, type SizePrices } from '../data/menuData';
import type { LiveMenuCategory } from '../types/liveMenu';
import { matchesArabicQuery } from '../utils/arabicSearch';

interface AdminPricesTabProps {
  categories: LiveMenuCategory[];
  onUpdateItem: (categoryId: string, itemId: string, patch: Partial<MenuItem>) => void;
}

export function AdminPricesTab({ categories, onUpdateItem }: AdminPricesTabProps) {
  const [search, setSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('all');

  const filteredCategories = useMemo(() => {
    const q = search.trim();
    return categories
      .filter((c) => selectedCatId === 'all' || c.id === selectedCatId)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (!q) return true;
          return matchesArabicQuery(
            `${item.name} ${cat.title} ${(item.keywords ?? []).join(' ')}`,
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
    const next = Math.max(0, current + delta);
    onUpdateItem(catId, item.id, { [field]: next });
  };

  const adjustSizePrice = (
    catId: string,
    item: MenuItem,
    sizeKey: keyof SizePrices,
    value: number
  ) => {
    if (!item.sizes) return;
    onUpdateItem(catId, item.id, {
      sizes: {
        ...item.sizes,
        [sizeKey]: Math.max(0, value),
      },
    });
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
          placeholder="ابحث لتعديل السعر أو إيقاف صنف..."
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

      {/* Items List */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6EEF5] p-8 text-center text-[13px] text-[#52657A]">
          لا توجد أصناف مطابقة للبحث.
        </div>
      ) : (
        filteredCategories.map((cat) => (
          <section key={cat.id} className="space-y-2">
            <div className="flex items-center justify-between px-1 pt-1">
              <h2 className="font-display text-[14.5px] font-black text-[#0A2239]">
                {cat.title}
              </h2>
              <span className="text-[11px] text-[#52657A] font-display font-bold tabular-nums">
                {cat.items.length} صنف
              </span>
            </div>

            {cat.items.map((item) => {
              const available = item.isAvailable;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3 transition ${
                    available
                      ? 'bg-white border-[#E6EEF5]'
                      : 'bg-[#FFF7F4] border-[#D94E1F]/35'
                  }`}
                >
                  {/* Top row: Name + Availability Toggle + Popular */}
                  <div className="flex items-start justify-between gap-2 mb-2.5">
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

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateItem(cat.id, item.id, { isPopular: !item.isPopular })
                        }
                        aria-label="تمييز كالأكثر طلباً"
                        title="الأكثر طلباً"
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
                        className={`min-h-[36px] rounded-xl px-2.5 text-[11.5px] font-display font-extrabold border transition cursor-pointer ${
                          available
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-[#D94E1F] border-[#D94E1F] text-white'
                        }`}
                      >
                        {available ? 'متاح' : 'خلص النهاردة'}
                      </button>
                    </div>
                  </div>

                  {/* Inline Price Controls */}
                  {item.mechanic === 'by_weight' && (
                    <div className="flex items-center justify-between gap-2 bg-[#FAFBFD] border border-[#E6EEF5] rounded-xl p-2">
                      <span className="text-[11.5px] font-bold text-[#52657A]">سعر الكيلو</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustSinglePrice(cat.id, item, 'pricePerKg', -10)}
                          className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 active:scale-95 cursor-pointer"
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
                          className="w-20 min-h-[36px] rounded-lg bg-white border border-[#0066B2]/40 text-center font-display text-[14px] font-black text-[#0066B2] tabular-nums outline-none focus:border-[#0066B2]"
                        />
                        <button
                          type="button"
                          onClick={() => adjustSinglePrice(cat.id, item, 'pricePerKg', 10)}
                          className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> 10
                        </button>
                      </div>
                    </div>
                  )}

                  {item.mechanic === 'fixed_meal' && (
                    <div className="flex items-center justify-between gap-2 bg-[#FAFBFD] border border-[#E6EEF5] rounded-xl p-2">
                      <span className="text-[11.5px] font-bold text-[#52657A]">السعر الثابت</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustSinglePrice(cat.id, item, 'fixedPrice', -10)}
                          className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 active:scale-95 cursor-pointer"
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
                          className="w-20 min-h-[36px] rounded-lg bg-white border border-[#0066B2]/40 text-center font-display text-[14px] font-black text-[#0066B2] tabular-nums outline-none focus:border-[#0066B2]"
                        />
                        <button
                          type="button"
                          onClick={() => adjustSinglePrice(cat.id, item, 'fixedPrice', 10)}
                          className="h-9 px-2 rounded-lg bg-white border border-[#D7E3EE] text-[#0A2239] font-display text-[11px] font-black flex items-center gap-0.5 active:scale-95 cursor-pointer"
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
                </div>
              );
            })}
          </section>
        ))
      )}
    </div>
  );
}
