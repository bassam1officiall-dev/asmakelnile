import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { MenuCategory, MenuItem, OrderingMechanic } from '../data/menuData';
import type { LiveMenuCategory } from '../types/liveMenu';

interface AdminManageTabProps {
  categories: LiveMenuCategory[];
  onAddItem: (categoryId: string, item: MenuItem) => void;
  onAddCategory: (category: LiveMenuCategory) => void;
  onUpdateCategory: (categoryId: string, patch: Partial<LiveMenuCategory>) => void;
  onMoveCategory: (fromIndex: number, toIndex: number) => void;
  onDeleteCategory: (categoryId: string) => void;
}

export function AdminManageTab({
  categories,
  onAddItem,
  onAddCategory,
  onUpdateCategory,
  onMoveCategory,
  onDeleteCategory,
}: AdminManageTabProps) {
  const [itemName, setItemName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'fresh-fish');
  const [mechanic, setMechanic] = useState<OrderingMechanic>('fixed_meal');
  const [price, setPrice] = useState('');
  const [sides, setSides] = useState('');

  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatSubtitle, setNewCatSubtitle] = useState('');

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 0);
    if (!itemName.trim() || numericPrice <= 0) return;

    const includedSides = sides
      .split('+')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem: MenuItem = {
      id: `custom-${Date.now()}`,
      categoryId,
      name: itemName.trim(),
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
    setItemName('');
    setPrice('');
    setSides('');
  };

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    const title = newCatTitle.trim();
    if (!title) return;
    const id = `cat-${Date.now()}`;
    const newCat: LiveMenuCategory = {
      id,
      title,
      shortTitle: title.slice(0, 14),
      subtitle: newCatSubtitle.trim() || 'أصناف طازجة من أسماك النيل الحوامدية',
      iconName: 'utensils' as MenuCategory['iconName'],
      hidden: false,
      items: [],
    };
    onAddCategory(newCat);
    setNewCatTitle('');
    setNewCatSubtitle('');
  };

  return (
    <div className="space-y-4">
      {/* Add New Item */}
      <form
        onSubmit={handleAddItem}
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
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="مثال: صينية العيلة"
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
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-2.5 text-[12.5px] font-bold"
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
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-2.5 text-[12.5px] font-bold"
            >
              <option value="fixed_meal">سعر ثابت</option>
              <option value="by_weight">بالكيلو</option>
              <option value="size_only">أحجام</option>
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
                : 'سعر الحجم الصغير (ج.م) *'}
          </label>
          <input
            type="number"
            inputMode="numeric"
            required
            dir="ltr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="150"
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[14px] font-display font-bold text-right tabular-nums"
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
            placeholder="رز + سلطة + طحينة"
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[13px]"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] text-white font-display font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>إضافة الصنف</span>
        </button>
      </form>

      {/* Manage Categories */}
      <div className="space-y-2.5">
        <h2 className="font-display text-[15px] font-black text-[#0A2239] px-1">
          إدارة الأقسام (تعديل / إخفاء / ترتيب / حذف)
        </h2>

        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className={`rounded-2xl border p-3 space-y-2 ${
              cat.hidden
                ? 'bg-[#F8FAFC] border-[#CBD5E1] opacity-75'
                : 'bg-white border-[#E6EEF5]'
            }`}
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={cat.title}
                onChange={(e) =>
                  onUpdateCategory(cat.id, {
                    title: e.target.value,
                    shortTitle: e.target.value.slice(0, 14),
                  })
                }
                className="flex-1 min-h-[40px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 font-display text-[13.5px] font-extrabold text-[#0A2239]"
              />
              <span className="shrink-0 text-[11px] font-bold text-[#52657A] tabular-nums">
                {cat.items.length}
              </span>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMoveCategory(idx, idx - 1)}
                  className="h-9 px-2 rounded-lg bg-[#F1F5F9] disabled:opacity-40 text-[#0A2239] cursor-pointer"
                  aria-label="تحريك لأعلى"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => onMoveCategory(idx, idx + 1)}
                  className="h-9 px-2 rounded-lg bg-[#F1F5F9] disabled:opacity-40 text-[#0A2239] cursor-pointer"
                  aria-label="تحريك لأسفل"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateCategory(cat.id, { hidden: !cat.hidden })}
                  className={`min-h-[36px] px-2.5 rounded-lg text-[11.5px] font-display font-bold inline-flex items-center gap-1 cursor-pointer ${
                    cat.hidden
                      ? 'bg-[#0A2239] text-white'
                      : 'bg-[#EFF4F9] text-[#0A2239]'
                  }`}
                >
                  {cat.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{cat.hidden ? 'مخفي' : 'ظاهر'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        `هل أنت متأكد من حذف قسم "${cat.title}" (${cat.items.length} صنف)؟`
                      )
                    ) {
                      onDeleteCategory(cat.id);
                    }
                  }}
                  className="h-9 w-9 rounded-lg bg-[#D94E1F]/10 text-[#D94E1F] inline-flex items-center justify-center cursor-pointer"
                  aria-label={`حذف قسم ${cat.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Category */}
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl bg-[#F3F8FC] border border-[#DCE8F4] p-3.5 space-y-2.5"
        >
          <h3 className="font-display text-[13.5px] font-black text-[#0A2239]">
            إضافة قسم جديد
          </h3>
          <input
            type="text"
            required
            value={newCatTitle}
            onChange={(e) => setNewCatTitle(e.target.value)}
            placeholder="اسم القسم الجديد"
            className="w-full min-h-[40px] rounded-xl bg-white border border-[#D7E3EE] px-3 text-[13px]"
          />
          <input
            type="text"
            value={newCatSubtitle}
            onChange={(e) => setNewCatSubtitle(e.target.value)}
            placeholder="وصف مختصر للقسم (اختياري)"
            className="w-full min-h-[40px] rounded-xl bg-white border border-[#D7E3EE] px-3 text-[12.5px]"
          />
          <button
            type="submit"
            className="w-full min-h-[42px] rounded-xl bg-[#0A2239] text-white font-display font-bold text-[13px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة القسم</span>
          </button>
        </form>
      </div>
    </div>
  );
}
