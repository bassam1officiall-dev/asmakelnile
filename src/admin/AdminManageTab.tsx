import { useState, type FormEvent } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { MenuItem, OrderingMechanic } from '../data/menuData';
import type { LiveMenuCategory } from '../types/liveMenu';

interface AdminManageTabProps {
  categories: LiveMenuCategory[];
  onAddItem: (categoryId: string, item: MenuItem) => void;
  onDeleteItem: (categoryId: string, itemId: string) => void;
  onResetAll: () => Promise<void>;
  isResetting: boolean;
}

export function AdminManageTab({
  categories,
  onAddItem,
  onDeleteItem,
  onResetAll,
  isResetting,
}: AdminManageTabProps) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'fresh-fish');
  const [mechanic, setMechanic] = useState<OrderingMechanic>('fixed_meal');
  const [price, setPrice] = useState('');
  const [sides, setSides] = useState('');
  const [expandedCat, setExpandedCat] = useState<string>(categories[0]?.id ?? '');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 0);
    if (!name.trim() || numericPrice <= 0) return;

    const id = `custom-${Date.now()}`;
    const includedSides = sides
      .split('+')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: MenuItem = {
      id,
      categoryId,
      name: name.trim(),
      mechanic,
      isAvailable: true,
      ...(includedSides.length > 0 ? { includedSides } : {}),
      ...(mechanic === 'by_weight'
        ? { pricePerKg: numericPrice }
        : mechanic === 'fixed_meal'
          ? { fixedPrice: numericPrice }
          : {
              sizes: {
                small: numericPrice,
                medium: numericPrice + 20,
                large: numericPrice + 40,
              },
            }),
    };

    onAddItem(categoryId, newItem);
    setName('');
    setPrice('');
    setSides('');
    setExpandedCat(categoryId);
  };

  return (
    <div className="space-y-4">
      {/* Add New Item Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-3"
      >
        <h2 className="font-display text-[15px] font-black text-[#0A2239]">
          إضافة صنف جديد
        </h2>

        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            اسم الصنف *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: صينية العيلة أو سمك جديد"
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-3 text-[13px]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[12px] font-bold text-[#52657A] mb-1">
              القسم
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-2.5 text-[12.5px] font-bold"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#52657A] mb-1">
              طريقة التسعير
            </label>
            <select
              value={mechanic}
              onChange={(e) => setMechanic(e.target.value as OrderingMechanic)}
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-2.5 text-[12.5px] font-bold"
            >
              <option value="fixed_meal">سعر ثابت</option>
              <option value="by_weight">بالكيلو</option>
              <option value="size_only">أحجام (صغير/وسط/كبير)</option>
              <option value="size_and_sauce">أحجام + صوص</option>
              <option value="size_and_cooking">أحجام + تسوية</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            {mechanic === 'by_weight'
              ? 'سعر الكيلو (ج.م) *'
              : mechanic === 'fixed_meal'
                ? 'السعر (ج.م) *'
                : 'سعر الصغير (ج.م) *'}
          </label>
          <input
            type="number"
            inputMode="numeric"
            required
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="150"
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-3 text-[14px] font-display font-bold text-right tabular-nums"
          />
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            المكونات / الإضافات <span className="font-normal">(افصل بعلامة +)</span>
          </label>
          <input
            type="text"
            value={sides}
            onChange={(e) => setSides(e.target.value)}
            placeholder="مثال: رز صيادية + سلطة + طحينة"
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-3 text-[13px]"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] text-white font-display font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>إضافة الصنف للقائمة</span>
        </button>
      </form>

      {/* Existing items quick delete */}
      <div className="space-y-2">
        <h3 className="font-display text-[14px] font-black text-[#0A2239] px-1">
          حذف الأصناف الحالية
        </h3>
        {categories.map((cat) => {
          const isOpen = expandedCat === cat.id;
          return (
            <div key={cat.id} className="rounded-2xl bg-white border border-[#E6EEF5] overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedCat(isOpen ? '' : cat.id)}
                className="w-full px-3.5 py-3 flex items-center justify-between text-right cursor-pointer hover:bg-[#FAFBFD]"
              >
                <span className="font-display text-[13.5px] font-extrabold text-[#0A2239]">
                  {cat.title}
                </span>
                <span className="text-[11px] font-display font-bold text-[#52657A] tabular-nums">
                  {cat.items.length} صنف {isOpen ? '▲' : '▼'}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-[#E6EEF5] divide-y divide-[#F1F5F9]">
                  {cat.items.map((item) => (
                    <div
                      key={item.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-[13px] font-semibold text-[#0A2239] truncate">
                        {item.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف "${item.name}"؟`)) {
                            onDeleteItem(cat.id, item.id);
                          }
                        }}
                        aria-label={`حذف ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#D94E1F] hover:bg-[#D94E1F]/10 transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Seed / Reset to Default */}
      <div className="rounded-2xl bg-[#FFF8E1] border border-[#F5B700]/45 p-4 space-y-2">
        <h3 className="font-display text-[14px] font-black text-[#6B4E00]">
          استعادة البيانات الأصلية (Seed / Reset)
        </h3>
        <p className="text-[12px] text-[#7A5900] leading-relaxed">
          يرفع نسخة المنيو الكاملة (94 صنفاً) من الكود إلى قاعدة البيانات فوراً — مفيد عند تشغيل Firebase لأول مرة.
        </p>
        <button
          type="button"
          disabled={isResetting}
          onClick={() => {
            if (window.confirm('هل تريد استعادة جميع الأصناف والأسعار الافتراضية؟')) {
              void onResetAll();
            }
          }}
          className="w-full min-h-[44px] rounded-xl bg-[#0A2239] hover:bg-[#133658] disabled:opacity-60 text-[#F5B700] font-display font-extrabold text-[13px] flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isResetting ? 'جاري الاستعادة...' : 'استعادة ونشر المنيو الافتراضي'}</span>
        </button>
      </div>
    </div>
  );
}
