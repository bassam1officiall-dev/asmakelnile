import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  LayoutGrid,
  LogOut,
  Save,
  Settings,
  Tag,
} from 'lucide-react';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { useLiveMenu } from '../context/LiveMenuContext';
import { menuRepository } from '../services/menuRepository';
import type { LiveMenuDocument, LiveMenuSettings } from '../types/liveMenu';
import type { MenuItem } from '../data/menuData';
import { MosaicTrim } from '../components/MosaicTrim';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminPricesTab } from './AdminPricesTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminManageTab } from './AdminManageTab';

type AdminTab = 'prices' | 'settings' | 'manage';

interface AdminPanelProps {
  onGoHome: () => void;
}

export function AdminPanel({ onGoHome }: AdminPanelProps) {
  const { liveMenu, applySavedMenu, sourceMode } = useLiveMenu();
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(!isFirebaseConfigured);

  const [draft, setDraft] = useState<LiveMenuDocument>(liveMenu);
  const [activeTab, setActiveTab] = useState<AdminTab>('prices');
  const [dirtyCount, setDirtyCount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<string>('');

  // Keep draft synced with initial liveMenu load when clean
  useEffect(() => {
    if (dirtyCount === 0) {
      setDraft(liveMenu);
    }
  }, [liveMenu, dirtyCount]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setAdminEmail(user?.email ?? null);
      setAuthChecked(true);
    });
    return () => unsub();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFD] font-display font-bold text-[#0A2239]">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!adminEmail) {
    return <AdminAuthGate onAuthenticated={setAdminEmail} onGoHome={onGoHome} />;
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

  const handleUpdateSettings = (patch: Partial<LiveMenuSettings>) => {
    setDraft((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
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
    showToast(`تمت إضافة "${newItem.name}" — اضغط حفظ للنشر.`);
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
    showToast('تم حذف الصنف — اضغط حفظ للنشر.');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const saved = await menuRepository.saveLiveMenu(draft, adminEmail);
      setDraft(saved);
      applySavedMenu(saved);
      setDirtyCount(0);
      showToast(`تم حفظ ونشر المنيو بنجاح (إصدار #${saved.version})`);
    } catch (err) {
      showToast(
        err instanceof Error ? `خطأ في الحفظ: ${err.message}` : 'تعذر حفظ المنيو.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetAll = async () => {
    setIsSaving(true);
    try {
      const resetDoc = await menuRepository.resetToDefault(adminEmail);
      setDraft(resetDoc);
      applySavedMenu(resetDoc);
      setDirtyCount(0);
      showToast(`تمت استعادة ونشر المنيو الافتراضي (#${resetDoc.version})`);
    } catch (err) {
      showToast(
        err instanceof Error ? `خطأ في الاستعادة: ${err.message}` : 'تعذر الاستعادة.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setAdminEmail(null);
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#F1F5F9]">
      <div className="w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5] pb-24">
        {/* Admin Header */}
        <header className="bg-[#0A2239] text-white px-4 pt-3.5 pb-3">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11.5px] font-display font-bold cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>عرض المنيو</span>
            </button>

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5B700]/20 border border-[#F5B700]/40 px-2.5 py-1 text-[10.5px] font-display font-bold text-[#F5B700]">
                <Database className="w-3 h-3" />
                {sourceMode === 'firebase' ? 'Firestore مباشر' : 'وضع محلي'}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="تسجيل خروج"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-[#D94E1F] text-white transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <h1 className="font-display text-[17.5px] font-black leading-tight">
            لوحة إدارة أسماك النيل
          </h1>
          <p className="text-[11px] text-[#CBE0F5] mt-0.5 tabular-nums">
            إصدار #{draft.version} • آخر تحديث:{' '}
            {new Date(draft.updatedAt).toLocaleString('ar-EG', {
              hour: '2-digit',
              minute: '2-digit',
              day: 'numeric',
              month: 'short',
            })}
          </p>
        </header>
        <MosaicTrim />

        {/* Tabs */}
        <div className="sticky top-0 z-30 bg-[#FAFBFD]/95 backdrop-blur-sm border-b border-[#E6EEF5] px-3.5 py-2.5">
          <div className="grid grid-cols-3 gap-1.5 bg-[#EFF4F9] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('prices')}
              className={`min-h-[38px] rounded-lg font-display text-[12px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === 'prices'
                  ? 'bg-white text-[#0066B2] shadow-xs'
                  : 'text-[#52657A]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>الأسعار</span>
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
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`min-h-[38px] rounded-lg font-display text-[12px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                activeTab === 'manage'
                  ? 'bg-white text-[#0066B2] shadow-xs'
                  : 'text-[#52657A]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>الأصناف</span>
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div className="mx-3.5 mt-3 rounded-xl bg-emerald-600 text-white px-3.5 py-2.5 text-[12.5px] font-display font-bold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Content */}
        <main className="flex-1 p-3.5">
          {activeTab === 'prices' && (
            <AdminPricesTab
              categories={draft.categories}
              onUpdateItem={handleUpdateItem}
            />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab
              settings={draft.settings}
              onChange={handleUpdateSettings}
            />
          )}
          {activeTab === 'manage' && (
            <AdminManageTab
              categories={draft.categories}
              onAddItem={handleAddItem}
              onDeleteItem={handleDeleteItem}
              onResetAll={handleResetAll}
              isResetting={isSaving}
            />
          )}
        </main>

        {/* Sticky Save Bar */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[480px] px-3.5 pb-safe bg-gradient-to-t from-[#FAFBFD] via-[#FAFBFD] to-transparent pt-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className={`w-full min-h-[54px] rounded-2xl font-display font-black text-[14.5px] flex items-center justify-center gap-2 shadow-lg transition cursor-pointer ${
              dirtyCount > 0
                ? 'bg-[#25D366] hover:bg-[#1fbb59] text-[#052911]'
                : 'bg-[#0A2239] hover:bg-[#133658] text-white'
            }`}
          >
            <Save className="w-5 h-5" />
            <span>
              {isSaving
                ? 'جاري الحفظ والنشر...'
                : dirtyCount > 0
                  ? `حفظ ونشر المنيو (${dirtyCount} تعديل)`
                  : 'المنيو محدّث ومنشور'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
