import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Save,
  Settings,
  Tag,
} from 'lucide-react';
import {
  checkAuthSession,
  logoutAdmin,
  rollbackLiveMenu,
  saveLiveMenu,
  savePreviewDraft,
} from '../data/menuRepository';
import { useLiveMenu } from '../context/LiveMenuContext';
import type {
  LiveMenuCategory,
  MenuFile,
  MenuFileSettings,
} from '../types/liveMenu';
import type { MenuItem } from '../data/menuData';
import { MosaicTrim } from '../components/MosaicTrim';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminPricesTab } from './AdminPricesTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminManageTab } from './AdminManageTab';

type AdminTab = 'items' | 'categories' | 'settings';

interface AdminPanelProps {
  onGoHome: () => void;
}

export function AdminPanel({ onGoHome }: AdminPanelProps) {
  const { liveMenu, historyCount, storageMode, applySavedMenu } = useLiveMenu();
  const [adminUser, setAdminUser] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  const [draft, setDraft] = useState<MenuFile>(liveMenu);
  const [activeTab, setActiveTab] = useState<AdminTab>('items');
  const [dirtyCount, setDirtyCount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  useEffect(() => {
    void checkAuthSession()
      .then((res) => {
        setAdminUser(res.authenticated ? (res.username ?? 'admin') : null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (dirtyCount === 0) {
      setDraft(liveMenu);
    }
  }, [liveMenu, dirtyCount]);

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
        onAuthenticated={(user) => setAdminUser(user)}
        onGoHome={onGoHome}
      />
    );
  }

  const handleUpdateItem = (
    categoryId: string,
    itemId: string,
    patch: Partial<MenuItem>
  ) => {
    setDraft((prev) => ({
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
    }));
    setDirtyCount((c) => c + 1);
  };

  const handleDeleteItem = (categoryId: string, itemId: string) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id !== categoryId
          ? cat
          : { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
      ),
    }));
    setDirtyCount((c) => c + 1);
  };

  const handleMoveItem = (categoryId: string, fromIndex: number, toIndex: number) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) => {
        if (cat.id !== categoryId) return cat;
        const items = [...cat.items];
        const [moved] = items.splice(fromIndex, 1);
        items.splice(toIndex, 0, moved);
        return { ...cat, items };
      }),
    }));
    setDirtyCount((c) => c + 1);
  };

  const handleAddItem = (categoryId: string, newItem: MenuItem) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id !== categoryId ? cat : { ...cat, items: [newItem, ...cat.items] }
      ),
    }));
    setDirtyCount((c) => c + 1);
    setNotice({
      type: 'ok',
      text: `تمت إضافة "${newItem.name}" — اضغط حفظ ونشر لتفعيله.`,
    });
  };

  const handleAddCategory = (newCat: LiveMenuCategory) => {
    setDraft((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    setDirtyCount((c) => c + 1);
  };

  const handleUpdateCategory = (
    categoryId: string,
    patch: Partial<LiveMenuCategory>
  ) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id !== categoryId ? cat : { ...cat, ...patch }
      ),
    }));
    setDirtyCount((c) => c + 1);
  };

  const handleMoveCategory = (fromIndex: number, toIndex: number) => {
    setDraft((prev) => {
      const cats = [...prev.categories];
      const [moved] = cats.splice(fromIndex, 1);
      cats.splice(toIndex, 0, moved);
      return { ...prev, categories: cats };
    });
    setDirtyCount((c) => c + 1);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
    setDirtyCount((c) => c + 1);
  };

  const handleUpdateSettings = (patch: Partial<MenuFileSettings>) => {
    setDraft((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    setDirtyCount((c) => c + 1);
  };

  const handlePreview = () => {
    savePreviewDraft(draft);
    window.open('/?preview=1', '_blank', 'noopener,noreferrer');
  };

  const handleSave = async () => {
    setIsSaving(true);
    setNotice(null);
    try {
      const saved = await saveLiveMenu(draft);
      setDraft(saved.menu);
      applySavedMenu(saved.menu, saved.historyCount);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: `تم حفظ ونشر المنيو فوراً (إصدار #${saved.menu.version})`,
      });
    } catch (err) {
      setNotice({
        type: 'warn',
        text: err instanceof Error ? err.message : 'تعذر حفظ المنيو.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRollback = async () => {
    if (!window.confirm('هل تريد الرجوع لآخر نسخة محفوظة؟')) return;
    setIsSaving(true);
    setNotice(null);
    try {
      const result = await rollbackLiveMenu();
      setDraft(result.menu);
      applySavedMenu(result.menu, result.historyCount);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: `تم الرجوع بنجاح إلى الإصدار #${result.menu.version}`,
      });
    } catch (err) {
      setNotice({
        type: 'warn',
        text: err instanceof Error ? err.message : 'لا توجد نسخة سابقة للرجوع إليها.',
      });
    } finally {
      setIsSaving(false);
    }
  };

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
          <p className="text-[11px] text-[#CBE0F5] mt-0.5 tabular-nums">
            إصدار #{draft.version} • {storageMode === 'netlify-blobs' ? 'Netlify Blobs' : 'تخزين محلي'} • آخر حفظ: {draft.updatedBy} (
            {new Date(draft.updatedAt).toLocaleString('ar-EG', {
              hour: '2-digit',
              minute: '2-digit',
              day: 'numeric',
              month: 'short',
            })}
            )
          </p>
        </header>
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
              onMoveItem={handleMoveItem}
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
