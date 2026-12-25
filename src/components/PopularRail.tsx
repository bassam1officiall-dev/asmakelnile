import { Flame, Plus } from 'lucide-react';
import { getItemStartingPrice, type MenuItem } from '../data/menuData';
import { formatEGP } from '../utils/whatsappFormatter';

interface PopularRailProps {
  items: MenuItem[];
  onSelectItem: (item: MenuItem) => void;
}

export function PopularRail({ items, onSelectItem }: PopularRailProps) {
  return (
    <section aria-labelledby="popular-heading" className="pt-4 pb-2">
      <div className="px-3.5 flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#D94E1F]/12 text-[#D94E1F]">
            <Flame className="w-3.5 h-3.5" />
          </span>
          <h2 id="popular-heading" className="font-display text-[15.5px] font-extrabold text-[#0A2239]">
            ترشيحات بتاع الغلابة
          </h2>
        </div>
        <span className="text-[11px] font-medium text-[#52657A]">الأكثر طلباً</span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-3.5 pb-1">
        {items.map((item) => {
          const startingPrice = getItemStartingPrice(item);
          const isFixed = item.mechanic === 'fixed_meal';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="group shrink-0 w-[166px] text-right rounded-2xl bg-white border border-[#E6EEF5] hover:border-[#0066B2]/45 active:scale-[0.98] transition p-3 flex flex-col justify-between cursor-pointer"
            >
              <div>
                <span className="inline-block rounded-full bg-[#D94E1F]/10 text-[#D94E1F] text-[10px] font-display font-bold px-2 py-0.5 mb-2">
                  {item.popularTag ?? 'الأكثر طلباً'}
                </span>
                <h3 className="font-display text-[13.5px] font-extrabold text-[#0A2239] leading-snug line-clamp-2 min-h-[38px]">
                  {item.name}
                </h3>
              </div>

              <div className="mt-3 pt-2 border-t border-[#F0F5FA] flex items-center justify-between gap-2">
                <div className="leading-none">
                  {!isFixed && (
                    <span className="block text-[10px] text-[#52657A] mb-0.5">يبدأ من</span>
                  )}
                  <span className="font-display text-[15px] font-black text-[#0066B2] tabular-nums">
                    {formatEGP(startingPrice)} <span className="text-[11px] font-bold">ج</span>
                  </span>
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0066B2] group-hover:bg-[#0A2239] text-white transition">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
