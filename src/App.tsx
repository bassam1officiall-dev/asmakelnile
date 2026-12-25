import { useEffect, useMemo, useRef, useState } from 'react';
import { SearchX } from 'lucide-react';
import { BridalTraysBanner } from './components/BridalTraysBanner';
import { CallSupportModal } from './components/CallSupportModal';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { FloatingCartBar } from './components/FloatingCartBar';
import { Footer } from './components/Footer';
import { HeaderHero } from './components/HeaderHero';
import { ItemCustomizationSheet } from './components/ItemCustomizationSheet';
import { MenuSection } from './components/MenuSection';
import { PopularRail } from './components/PopularRail';
import { QuickFiltersBar } from './components/QuickFiltersBar';
import {
  getPopularItems,
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuItem,
} from './data/menuData';
import { selectCartCount, useCartStore } from './store/useCartStore';
import { matchesArabicQuery } from './utils/arabicSearch';

export function App() {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(MENU_CATEGORIES[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);

  const cartItems = useCartStore((s) => s.items);
  const hasCartItems = selectCartCount(cartItems) > 0;

  const isScrollingByClick = useRef(false);

  const popularItems = useMemo(() => getPopularItems(), []);

  // Filtered categories & items based on Arabic-normalized search
  const filteredByCategory = useMemo(() => {
    const query = searchQuery.trim();
    return MENU_CATEGORIES.map((category) => {
      const items = MENU_ITEMS.filter((item) => {
        if (!item.isAvailable || item.categoryId !== category.id) return false;
        if (!query) return true;
        const searchable = [
          item.name,
          category.title,
          item.description ?? '',
          ...(item.keywords ?? []),
          ...(item.includedSides ?? []),
        ].join(' ');
        return matchesArabicQuery(searchable, query);
      });
      return { category, items };
    });
  }, [searchQuery]);

  const totalMatches = useMemo(
    () => filteredByCategory.reduce((sum, group) => sum + group.items.length, 0),
    [filteredByCategory]
  );

  // Scroll Spy to auto-highlight active category pill
  useEffect(() => {
    if (searchQuery.trim()) return;

    const sectionEls = MENU_CATEGORIES.map((cat) =>
      document.getElementById(`section-${cat.id}`)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sectionEls.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingByClick.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catId = visible[0].target.getAttribute('data-category-id');
          if (catId) setActiveCategoryId(catId);
        }
      },
      {
        rootMargin: '-140px 0px -55% 0px',
        threshold: [0.05, 0.25],
      }
    );

    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [searchQuery]);

  const handleSelectCategory = (id: string) => {
    setActiveCategoryId(id);
    const el = document.getElementById(`section-${id}`);
    if (el) {
      isScrollingByClick.current = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        isScrollingByClick.current = false;
      }, 650);
    }
  };

  return (
    <div className="min-h-screen flex justify-center">
      {/* Centered Mobile-First App Shell (480px max width on desktop) */}
      <div
        className={`w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5] ${
          hasCartItems ? 'pb-24' : 'pb-0'
        }`}
      >
        <HeaderHero onOpenCallModal={() => setIsCallModalOpen(true)} />

        <QuickFiltersBar
          categories={MENU_CATEGORIES}
          activeCategoryId={activeCategoryId}
          onSelectCategory={handleSelectCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          resultsCount={totalMatches}
        />

        <main className="flex-1">
          {!searchQuery.trim() && (
            <>
              <PopularRail
                items={popularItems}
                onSelectItem={(item) => setSelectedItem(item)}
              />
              <BridalTraysBanner />
            </>
          )}

          {totalMatches === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EBF4FC] text-[#0066B2]">
                <SearchX className="w-7 h-7" />
              </div>
              <h2 className="font-display text-[17px] font-extrabold text-[#0A2239]">
                مفيش صنف بالاسم ده
              </h2>
              <p className="mt-1 text-[13px] text-[#52657A]">
                جرّب تبحث بكلمة أبسط زي: جمبري، بلطي، فليه، طاجن أو ساندوتش
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 min-h-[42px] rounded-xl bg-[#0066B2] text-white font-display font-bold text-[13px] px-5 cursor-pointer"
              >
                عرض كل المنيو
              </button>
            </div>
          ) : (
            <div className="space-y-2 pb-4">
              {filteredByCategory.map(({ category, items }) => (
                <MenuSection
                  key={category.id}
                  category={category}
                  items={items}
                  onCustomize={(item) => setSelectedItem(item)}
                />
              ))}
            </div>
          )}
        </main>

        <Footer />
      </div>

      {/* Floating Cart Bar */}
      <FloatingCartBar onOpenCart={() => setIsCartOpen(true)} />

      {/* Item Customization Bottom Sheet */}
      <ItemCustomizationSheet
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      {/* Smart WhatsApp Checkout Drawer */}
      <CheckoutDrawer
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Quick Call Modal */}
      <CallSupportModal
        open={isCallModalOpen}
        onClose={() => setIsCallModalOpen(false)}
      />
    </div>
  );
}

export default App;
