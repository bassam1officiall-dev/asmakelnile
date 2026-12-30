import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Save,
  Settings,
  Tag,
} from 'lucide-react';
import seedMenuJson from '../../seed/menu.json';
import {
  importSeedMenu,
  logoutAdmin,
  rollback,
  saveMenu,
  savePreviewDraft,
  subscribeAuthState,
} from '../data/menuRepository.ts';
import { useLiveMenu } from '../context/LiveMenuContext.tsx';
import type {
  LiveMenu,
  LiveMenuCategory,
  MenuFileSettings,
} from '../types/liveMenu.ts';
import type { MenuItem } from '../data/menuData.ts';
import { MosaicTrim } from '../components/MosaicTrim.tsx';
import { AdminAuthGate } from './AdminAuthGate.tsx';
import { AdminPricesTab } from './AdminPricesTab.tsx';
import { AdminSettingsTab } from './AdminSettingsTab.tsx';
import { AdminManageTab } from './AdminManageTab.tsx';

type AdminTab = 'items' | 'categories' | 'settings';

interface AdminPanelProps {
  onGoHome: () => void;
}

export function AdminPanel({ onGoHome }: AdminPanelProps) {
  const { liveMenu, historyCount, missingEnvVar, applySavedMenu } = useLiveMenu();
  const [adminUser, setAdminUser] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  const [draft, setDraft] = useState<LiveMenu | null>(liveMenu);
  const [activeTab, setActiveTab] = useState<AdminTab>('items');
  const [dirtyCount, setDirtyCount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveUnconfirmed, setSaveUnconfirmed] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  useEffect(() => {
    if (missingEnvVar) {
      setAuthChecked(true);
      return;
    }
    const unsub = subscribeAuthState((user) => {
      setAdminUser(user ? (user.email ?? user.uid) : null);
      setAuthChecked(true);
    });
    return () => unsub();
  }, [missingEnvVar]);

  useEffect(() => {
    if (dirtyCount === 0 && liveMenu) {
      setDraft(liveMenu);
    }
  }, [liveMenu, dirtyCount]);

  if (missingEnvVar) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFBFD] text-center">
        <div className="rounded-2xl bg-white border border-[#D94E1F]/40 p-6 max-w-sm space-y-2">
          <AlertTriangle className="w-8 h-8 text-[#D94E1F] mx-auto" />
          <p className="font-display font-black text-[#0A2239]">
            إعدادات Firebase ناقصة: {missingEnvVar}
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutAdmin();
    setAdminUser(null);
    setDirtyCount(0);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFD] font-display font-bold text-[#0A2239]">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminAuthGate
        onAuthenticated={(email) => setAdminUser(email)}
        onGoHome={onGoHome}
      />
    );
  }

  const handleImportSeed = async () => {
    if (liveMenu) {
      const ok = window.confirm(
        'المنيو موجود بالفعل في Firestore! هل أنت متأكد من استبداله بنسخة seed/menu.json؟'
      );
      if (!ok) return;
    }
    setIsSaving(true);
    setNotice(null);
    setSaveUnconfirmed(false);
    try {
      const imported = await importSeedMenu(seedMenuJson as LiveMenu);
      setDraft(imported.menu);
      applySavedMenu(imported.menu, imported.historyCount);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: 'تم استيراد المحتوى الحالي (94 صنفاً في 12 قسماً) بنجاح إلى Firestore.',
      });
    } catch (err) {
      setSaveUnconfirmed(true);
      setNotice({
        type: 'warn',
        text: err instanceof Error ? err.message : 'تعذر استيراد المحتوى الحالي.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!draft) {
    return (
      <div className="min-h-screen flex justify-center bg-[#F1F5F9]">
        <div className="w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col">
          <header className="bg-[#0A2239] text-white px-4 py-4 flex items-center justify-between">
            <h1 className="font-display text-[17px] font-black">إدارة أسماك النيل الحوامدية</h1>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-full bg-white/10 hover:bg-[#D94E1F] px-3 py-1.5 text-[11.5px] font-display font-bold cursor-pointer"
            >
              خروج
            </button>
          </header>
          <MosaicTrim />
          <main className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4">
            <p className="font-display text-[17px] font-black text-[#0A2239]">
              المنيو لسه متعملش استيراد
            </p>
            <p className="text-[13px] text-[#52657A]">
              اضغط الزر بالأسفل لاستيراد المحتوى الحالي (94 صنفاً في 12 قسماً) مرة واحدة إلى Firestore.
            </p>
            {notice && (
              <p className="rounded-xl bg-[#D94E1F]/10 border border-[#D94E1F]/30 px-3 py-2 text-[12px] font-bold text-[#A93812]">
                {notice.text}
              </p>
            )}
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleImportSeed()}
              className="min-h-[48px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] text-white font-display font-extrabold text-[14px] px-5 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4.5 h-4.5" />
              <span>{isSaving ? 'جاري الاستيراد...' : 'استيراد المحتوى الحالي'}</span>
            </button>
          </main>
        </div>
      </div>
    );
  }

  const handleUpdateItem = (
    categoryId: string,
    itemId: string,
    patch: Partial<MenuItem>
  ) => {
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id !== categoryId
                ? cat
                : {
                    ...cat,
                    items: cat.items.map((item) =>
                      item.id !== itemId ? item : { ...item, ...patch }
                    ),
                  }
            ),
          }
    );
    setDirtyCount((c) => c + 1);
  };

  const handleDeleteItem = (categoryId: string, itemId: string) => {
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id !== categoryId
                ? cat
                : { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
            ),
          }
    );
    setDirtyCount((c) => c + 1);
  };

  const handleMoveItem = (categoryId: string, fromIndex: number, toIndex: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        categories: prev.categories.map((cat) => {
          if (cat.id !== categoryId) return cat;
          const items = [...cat.items];
          const [moved] = items.splice(fromIndex, 1);
          items.splice(toIndex, 0, moved);
          return { ...cat, items };
        }),
      };
    });
    setDirtyCount((c) => c + 1);
  };

  const handleDuplicateItem = (categoryId: string, item: MenuItem) => {
    const copy: MenuItem = {
      ...item,
      id: `${item.id}-copy-${Date.now()}`,
      name: `${item.name} (نسخة)`,
      ...(item.includedSides ? { includedSides: [...item.includedSides] } : {}),
      ...(item.cookingOptions ? { cookingOptions: [...item.cookingOptions] } : {}),
      ...(item.cookingExtraPrices ? { cookingExtraPrices: { ...item.cookingExtraPrices } } : {}),
      ...(item.sauceOptions ? { sauceOptions: [...item.sauceOptions] } : {}),
      ...(item.allowedWeights ? { allowedWeights: [...item.allowedWeights] } : {}),
      ...(item.weightPrices ? { weightPrices: { ...item.weightPrices } } : {}),
      ...(item.keywords ? { keywords: [...item.keywords] } : {}),
      ...(item.sizes ? { sizes: { ...item.sizes } } : {}),
    };
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) => {
              if (cat.id !== categoryId) return cat;
              const idx = cat.items.findIndex((i) => i.id === item.id);
              const nextItems = [...cat.items];
              nextItems.splice(idx + 1, 0, copy);
              return { ...cat, items: nextItems };
            }),
          }
    );
    setDirtyCount((c) => c + 1);
    setNotice({
      type: 'ok',
      text: `تم تكرار "${item.name}" — اضغط حفظ ونشر لاعتماده.`,
    });
  };

  const handleMoveItemToCategory = (
    fromCatId: string,
    itemId: string,
    toCatId: string
  ) => {
    if (fromCatId === toCatId) return;
    setDraft((prev) => {
      if (!prev) return prev;
      const fromCat = prev.categories.find((c) => c.id === fromCatId);
      const itemToMove = fromCat?.items.find((i) => i.id === itemId);
      if (!itemToMove) return prev;
      const updatedItem: MenuItem = { ...itemToMove, categoryId: toCatId };
      return {
        ...prev,
        categories: prev.categories.map((cat) => {
          if (cat.id === fromCatId) {
            return { ...cat, items: cat.items.filter((i) => i.id !== itemId) };
          }
          if (cat.id === toCatId) {
            return { ...cat, items: [updatedItem, ...cat.items] };
          }
          return cat;
        }),
      };
    });
    setDirtyCount((c) => c + 1);
    setNotice({ type: 'ok', text: 'تم نقل الصنف للقسم الجديد — اضغط حفظ ونشر.' });
  };

  const handleBulkUpdateCategory = (
    categoryId: string,
    matcher: (item: MenuItem) => boolean,
    patch: Partial<MenuItem>,
    label: string
  ) => {
    const targetCat = draft.categories.find((c) => c.id === categoryId);
    const count = targetCat ? targetCat.items.filter(matcher).length : 0;
    if (
      count === 0 ||
      !window.confirm(`تطبيق نفس ${label} على ${count} صنف داخل "${targetCat?.title}"؟`)
    ) {
      return;
    }
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id !== categoryId
                ? cat
                : {
                    ...cat,
                    items: cat.items.map((item) =>
                      matcher(item) ? { ...item, ...patch } : item
                    ),
                  }
            ),
          }
    );
    setDirtyCount((c) => c + 1);
    setNotice({
      type: 'ok',
      text: `تم تطبيق ${label} على ${count} صنف — اضغط حفظ ونشر.`,
    });
  };

  const handleAddItem = (categoryId: string, newItem: MenuItem) => {
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id !== categoryId ? cat : { ...cat, items: [newItem, ...cat.items] }
            ),
          }
    );
    setDirtyCount((c) => c + 1);
    setNotice({
      type: 'ok',
      text: `تمت إضافة "${newItem.name}" — اضغط حفظ ونشر لتفعيله.`,
    });
  };

  const handleAddCategory = (newCat: LiveMenuCategory) => {
    setDraft((prev) => (!prev ? prev : { ...prev, categories: [...prev.categories, newCat] }));
    setDirtyCount((c) => c + 1);
  };

  const handleUpdateCategory = (
    categoryId: string,
    patch: Partial<LiveMenuCategory>
  ) => {
    setDraft((prev) =>
      !prev
        ? prev
        : {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id !== categoryId ? cat : { ...cat, ...patch }
            ),
          }
    );
    setDirtyCount((c) => c + 1);
  };

  const handleMoveCategory = (fromIndex: number, toIndex: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const cats = [...prev.categories];
      const [moved] = cats.splice(fromIndex, 1);
      cats.splice(toIndex, 0, moved);
      return { ...prev, categories: cats };
    });
    setDirtyCount((c) => c + 1);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setDraft((prev) =>
      !prev
        ? prev
        : { ...prev, categories: prev.categories.filter((c) => c.id !== categoryId) }
    );
    setDirtyCount((c) => c + 1);
  };

  const handleUpdateSettings = (patch: Partial<MenuFileSettings>) => {
    setDraft((prev) =>
      !prev ? prev : { ...prev, settings: { ...prev.settings, ...patch } }
    );
    setDirtyCount((c) => c + 1);
  };

  const handlePreview = () => {
    savePreviewDraft(draft);
    window.open('/?preview=1', '_blank', 'noopener,noreferrer');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setNotice(null);
    setSaveUnconfirmed(false);
    try {
      const saved = await saveMenu(draft);
      setDraft(saved.menu);
      applySavedMenu(saved.menu, saved.historyCount);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: `تم حفظ ونشر المنيو فوراً (إصدار #${saved.menu.version})`,
      });
    } catch (err) {
      setSaveUnconfirmed(true);
      setNotice({
        type: 'warn',
        text: err instanceof Error ? err.message : 'الحفظ مش متأكد',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRollback = async () => {
    if (!window.confirm('هل تريد الرجوع لآخر نسخة محفوظة؟')) return;
    setIsSaving(true);
    setNotice(null);
    setSaveUnconfirmed(false);
    try {
      const result = await rollback();
      setDraft(result.menu);
      applySavedMenu(result.menu, result.historyCount);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: `تم الرجوع بنجاح إلى الإصدار #${result.menu.version}`,
      });
    } catch (err) {
      setSaveUnconfirmed(true);
      setNotice({
        type: 'warn',
        text: err instanceof Error ? err.message : 'لا توجد نسخة سابقة للرجوع إليها.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formattedDate = new Date(draft.updatedAt).toLocaleString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="min-h-screen flex justify-center bg-[#F1F5F9]">
      <div className="w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5] pb-28">
        {/* Header */}
        <header className="bg-[#0A2239] text-white px-4 pt-3.5 pb-3">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11.5px] font-display font-bold"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>معاينة المنيو</span>
            </a>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-[#D94E1F] px-3 py-1.5 text-[11.5px] font-display font-bold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>تسجيل خروج</span>
            </button>
          </div>

          <h1 className="font-display text-[17.5px] font-black leading-tight">
            إدارة أسماك النيل الحوامدية
          </h1>
        </header>

        {/* Status Bar (turns red if save is unconfirmed) */}
        <div
          className={`px-4 py-2 text-[11.5px] font-display font-bold tabular-nums flex items-center justify-between gap-2 ${
            saveUnconfirmed
              ? 'bg-[#D94E1F] text-white'
              : 'bg-[#07192B] text-[#CBE0F5]'
          }`}
        >
          <span className="truncate">
            آخر حفظ: نسخة {draft.version} — {formattedDate} — بواسطة {draft.updatedBy}
          </span>
        </div>
        <MosaicTrim />

        {/* Tabs */}
        <div className="sticky top-0 z-30 bg-[#FAFBFD]/95 backdrop-blur-sm border-b border-[#E6EEF5] px-3.5 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 bg-[#EFF4F9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('items')}
              className={`min-h-[38px] rounded-lg font-display text-[12px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === 'items'
                  ? 'bg-white text-[#0066B2] shadow-xs'
                  : 'text-[#52657A]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>الأصناف</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`min-h-[38px] rounded-lg font-display text-[12px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-white text-[#0066B2] shadow-xs'
                  : 'text-[#52657A]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>الأقسام</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`min-h-[38px] rounded-lg font-display text-[12px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white text-[#0066B2] shadow-xs'
                  : 'text-[#52657A]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>الإعدادات</span>
            </button>
          </div>
        </div>

        {/* Status Notice */}
        {notice && (
          <div
            className={`mx-3.5 mt-3 rounded-xl px-3.5 py-2.5 text-[12px] font-display font-bold flex items-center gap-2 shadow-sm ${
              notice.type === 'ok'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#D94E1F] text-white'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 p-3.5">
          {activeTab === 'items' && (
            <AdminPricesTab
              categories={draft.categories}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              onDuplicateItem={handleDuplicateItem}
              onMoveItem={handleMoveItem}
              onMoveItemToCategory={handleMoveItemToCategory}
              onBulkUpdateCategory={handleBulkUpdateCategory}
            />
          )}
          {activeTab === 'categories' && (
            <AdminManageTab
              categories={draft.categories}
              onAddItem={handleAddItem}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onMoveCategory={handleMoveCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab
              settings={draft.settings}
              onChange={handleUpdateSettings}
            />
          )}
        </main>

        {/* Sticky Bottom Actions */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[480px] px-3.5 pb-safe bg-gradient-to-t from-[#FAFBFD] via-[#FAFBFD] to-transparent pt-3 flex gap-2">
          <button
            type="button"
            disabled={isSaving || historyCount === 0}
            onClick={() => void handleRollback()}
            title="رجوع لآخر نسخة"
            aria-label="رجوع لآخر نسخة"
            className="min-h-[52px] rounded-2xl bg-white border border-[#D7E3EE] disabled:opacity-40 text-[#0A2239] font-display font-bold text-[12px] px-3 inline-flex items-center justify-center gap-1 shadow-sm cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>رجوع</span>
          </button>

          <button
            type="button"
            onClick={handlePreview}
            title="معاينة المنيو"
            aria-label="معاينة المنيو"
            className="min-h-[52px] rounded-2xl bg-white border border-[#0066B2] text-[#0066B2] font-display font-extrabold text-[12px] px-3 inline-flex items-center justify-center gap-1 shadow-sm cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4" />
            <span>معاينة</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className={`flex-1 min-h-[52px] rounded-2xl font-display font-black text-[14px] flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer ${
              dirtyCount > 0
                ? 'bg-[#25D366] hover:bg-[#1fbb59] text-[#052911]'
                : 'bg-[#0A2239] hover:bg-[#133658] text-white'
            }`}
          >
            <Save className="w-4.5 h-4.5" />
            <span>
              {isSaving
                ? 'جاري الحفظ...'
                : dirtyCount > 0
                  ? `حفظ ونشر (${dirtyCount})`
                  : 'حفظ ونشر'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
