import type { MenuCategory, MenuItem } from '../data/menuData';
import { MenuItemCard } from './MenuItemCard';

interface MenuSectionProps {
  category: MenuCategory;
  items: MenuItem[];
  onCustomize: (item: MenuItem) => void;
}

export function MenuSection({ category, items, onCustomize }: MenuSectionProps) {
  if (items.length === 0) return null;

  return (
    <section
      id={`section-${category.id}`}
      data-category-id={category.id}
      className="scroll-mt-[126px] px-3.5 pt-5 pb-1"
    >
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[18px] font-black text-[#0A2239] leading-tight">
              {category.title}
            </h2>
            {category.badge && (
              <span className="rounded-full bg-[#F5B700]/22 border border-[#F5B700]/55 text-[#7A5900] text-[10.5px] font-display font-extrabold px-2 py-0.5">
                {category.badge}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[12px] text-[#52657A]">{category.subtitle}</p>
        </div>

        <span className="shrink-0 text-[11px] font-display font-bold text-[#52657A] bg-[#EFF4F9] rounded-full px-2.5 py-0.5 tabular-nums">
          {items.length} صنف
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {items.map((item) => (
          <MenuItemCard key={item.id} item={item} onCustomize={onCustomize} />
        ))}
      </div>
    </section>
  );
}
