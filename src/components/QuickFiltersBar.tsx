import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  Fish,
  Flame,
  Search,
  Shell,
  Soup,
  Utensils,
  Wheat,
  X,
  Sandwich,
  UtensilsCrossed,
} from 'lucide-react';
import type { MenuCategory } from '../data/menuData';

interface QuickFiltersBarProps {
  categories: MenuCategory[];
  activeCategoryId: string;
  onSelectCategory: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  resultsCount: number;
}

function CategoryIcon({ name, className }: { name: MenuCategory['iconName']; className?: string }) {
  switch (name) {
    case 'fish':
      return <Fish className={className} />;
    case 'shell':
      return <Shell className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'pot':
      return <UtensilsCrossed className={className} />;
    case 'wheat':
      return <Wheat className={className} />;
    case 'soup':
      return <Soup className={className} />;
    case 'sandwich':
      return <Sandwich className={className} />;
    case 'bowl':
      return <Utensils className={className} />;
  }
}

export function QuickFiltersBar({
  categories,
  activeCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  resultsCount,
}: QuickFiltersBarProps) {
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeEl = pillRefs.current[activeCategoryId];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeCategoryId]);

  return (
    <div className="sticky top-0 z-30 bg-[#FAFBFD]/95 backdrop-blur-sm border-b border-[#E6EEF5]">
      {/* Instant Arabic Search */}
      <div className="px-3.5 pt-2.5 pb-2">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute right-3 w-4 h-4 text-[#52657A]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث عن جمبري، بلطي، طاجن، ساندوتش..."
            aria-label="ابحث في المنيو"
            className="w-full min-h-[44px] rounded-xl bg-white border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none pr-9 pl-10 text-[13.5px] text-[#0F1E2E] placeholder:text-[#75889C] transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute left-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#52657A] hover:bg-[#E6EEF5] active:scale-95 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {searchQuery.trim() && (
          <p className="mt-1.5 text-[11.5px] text-[#52657A] font-medium tabular-nums">
            {resultsCount > 0
              ? `تم العثور على ${resultsCount} صنف مطابق`
              : 'لا توجد أصناف مطابقة — جرّب كلمة أخرى مثل جمبري أو بلطي'}
          </p>
        )}
      </div>

      {/* Category Pills Scroll Bar */}
      {!searchQuery.trim() && (
        <nav
          aria-label="أقسام المنيو"
          className="flex gap-1.5 overflow-x-auto no-scrollbar px-3.5 pb-2.5"
        >
          {categories.map((cat) => {
            const isActive = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                ref={(el) => {
                  pillRefs.current[cat.id] = el;
                }}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`relative shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 min-h-[38px] text-[12.5px] font-display font-bold transition cursor-pointer select-none ${
                  isActive
                    ? 'text-white'
                    : 'text-[#0A2239] bg-white border border-[#E6EEF5] hover:border-[#0066B2]/40'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-category-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#0066B2] shadow-xs"
                  />
                )}
                <CategoryIcon
                  name={cat.iconName}
                  className={`relative z-10 w-3.5 h-3.5 ${
                    isActive ? 'text-[#F5B700]' : 'text-[#0066B2]'
                  }`}
                />
                <span className="relative z-10 whitespace-nowrap">{cat.shortTitle}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
