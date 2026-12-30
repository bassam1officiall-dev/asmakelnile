import { useEffect, useMemo, useRef, useState } from 'react';
import { SearchX } from 'lucide-react';
import { AdminPanel } from './admin/AdminPanel';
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
import { useLiveMenu } from './context/LiveMenuContext';
import { POPULAR_ITEM_IDS, type MenuItem } from './data/menuData';
import { selectCartCount, useCartStore } from './store/useCartStore';
import { matchesArabicQuery } from './utils/arabicSearch';

function isAdminPath(): boolean {
  return window.location.pathname.replace(/\/+$/, '') === '/admin';
}

export function App() {
  const [route, setRoute] = useState<'menu' | 'admin'>(() =>
    isAdminPath() ? 'admin' : 'menu'
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(isAdminPath() ? 'admin' : 'menu');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (target: 'menu' | 'admin') => {
    const nextPath = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route === 'admin') {
    return <AdminPanel onGoHome={() => navigate('menu')} />;
  }

  return <PublicMenu onOpenAdmin={() => navigate('admin')} />;
}

function PublicMenu({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const {
    liveMenu,
    categories,
    items,
    isPreview,
    isOfflineFallback,
    isLoading,
    missingEnvVar,
    syncError,
  } = useLiveMenu();
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id ?? 'offers'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState<boolean>(false);

  const cartItems = useCartStore((s) => s.items);
  const hasCartItems = selectCartCount(cartItems) > 0;

  const isScrollingByClick = useRef(false);

  const popularItems = useMemo(() => {
    if (!liveMenu) return [];
    const behavior = liveMenu.settings.outOfStockBehavior;
    const markedPopular = items.filter((item) => item.isPopular);
    const pool =
      markedPopular.length > 0
        ? markedPopular
        : POPULAR_ITEM_IDS.map((id) => items.find((i) => i.id === id)).filter(
            (i): i is MenuItem => Boolean(i)
          );
    return behavior === 'hide' ? pool.filter((item) => item.isAvailable) : pool;
  }, [items, liveMenu]);

  // Filtered categories & items based on Arabic-normalized search + outOfStockBehavior
  const filteredByCategory = useMemo(() => {
    if (!liveMenu) return [];
    const query = searchQuery.trim();
    const hideOutOfStock = liveMenu.settings.outOfStockBehavior === 'hide';

    return categories.map((category) => {
      const catItems = items.filter((item) => {
        if (item.categoryId !== category.id) return false;
        if (hideOutOfStock && !item.isAvailable) return false;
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
      return { category, items: catItems };
    });
  }, [categories, items, searchQuery, liveMenu]);

  const totalMatches = useMemo(
    () => filteredByCategory.reduce((sum, group) => sum + group.items.length, 0),
    [filteredByCategory]
  );

  // Scroll Spy to auto-highlight active category pill
  useEffect(() => {
    if (searchQuery.trim()) return;

    const sectionEls = categories
      .map((cat) => document.getElementById(`section-${cat.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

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
  }, [categories, searchQuery]);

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

  if (missingEnvVar) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFBFD] text-center">
        <div className="rounded-2xl bg-white border border-[#D94E1F]/40 p-6 max-w-sm space-y-2">
          <p className="font-display text-[16px] font-black text-[#0A2239]">
            إعدادات Firebase ناقصة: {missingEnvVar}
          </p>
        </div>
      </div>
    );
  }

  if (isLoading && !liveMenu) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFD] font-display font-bold text-[#0A2239]">
        جاري تحميل المنيو...
      </div>
    );
  }

  if (!liveMenu) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#FAFBFD] text-center space-y-3">
        <h1 className="font-display text-[20px] font-black text-[#0A2239]">
          المنيو بيتحدث
        </h1>
        <p className="text-[13px] text-[#52657A]">
          {syncError || 'يرجى المحاولة بعد قليل.'}
        </p>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="text-[12px] font-display font-bold text-[#0066B2] underline cursor-pointer"
        >
          دخول الإدارة
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center">
      {/* Centered Mobile-First App Shell (480px max width on desktop) */}
      <div
        className={`w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5] ${
          hasCartItems ? 'pb-24' : 'pb-0'
        }`}
      >
        {isOfflineFallback && (
          <div className="bg-amber-500 text-[#0A2239] px-4 py-1.5 text-[11.5px] font-display font-extrabold text-center tabular-nums">
            أوفلاين — آخر تحديث{' '}
            {new Date(liveMenu.updatedAt).toLocaleString('ar-EG', {
              hour: '2-digit',
              minute: '2-digit',
              day: 'numeric',
              month: 'short',
            })}
          </div>
        )}

        {isPreview && (
          <div className="bg-[#0066B2] text-white px-4 py-2 text-[12px] font-display font-bold flex items-center justify-between gap-2">
            <span>وضع المعاينة — البيانات غير منشورة بعد</span>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] cursor-pointer"
            >
              إنهاء المعاينة
            </button>
          </div>
        )}

        <HeaderHero
          onOpenCallModal={() => setIsCallModalOpen(true)}
          isStoreOpen={liveMenu.settings.isStoreOpen}
          closedNotice={liveMenu.settings.closedNotice}
          announcement={liveMenu.settings.announcementBanner}
        />

        <QuickFiltersBar
          categories={categories}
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
                onSelectItem={(item) => {
                  if (item.isAvailable) setSelectedItem(item);
                }}
              />
              <BridalTraysBanner
                enabled={liveMenu.settings.bridalTraysBanner.enabled}
                startingPrice={liveMenu.settings.bridalTraysBanner.startingPrice}
                text={liveMenu.settings.bridalTraysBanner.text}
              />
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
              {filteredByCategory.map(({ category, items: catItems }) => (
                <MenuSection
                  key={category.id}
                  category={category}
                  items={catItems}
                  onCustomize={(item) => {
                    if (item.isAvailable) setSelectedItem(item);
                  }}
                />
              ))}
            </div>
          )}
        </main>

        <Footer onOpenAdmin={onOpenAdmin} />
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
