import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  LayoutGrid,
  LogOut,
  Save,
  Settings,
  Tag,
} from 'lucide-react';
import {
  ADMIN_SESSION_KEY,
  clearGitHubToken,
  fetchAdminConfig,
  fetchMenuFromGitHub,
  MenuConflictError,
  publishMenuToGitHub,
  readStoredGitHubToken,
  savePreviewDraft,
} from '../data/menuRepository';
import type {
  AdminConfig,
  LiveMenuCategory,
  MenuFile,
  MenuFileSettings,
} from '../types/liveMenu';
import type { MenuItem } from '../data/menuData';
import { MosaicTrim } from '../components/MosaicTrim';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminTokenGate } from './AdminTokenGate';
import { AdminPricesTab } from './AdminPricesTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminManageTab } from './AdminManageTab';

type AdminTab = 'items' | 'categories' | 'settings';

interface AdminPanelProps {
  onGoHome: () => void;
}

export function AdminPanel({ onGoHome }: AdminPanelProps) {
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [configError, setConfigError] = useState<string>('');

  const [adminUser, setAdminUser] = useState<string | null>(() =>
    localStorage.getItem(ADMIN_SESSION_KEY)
  );
  const [githubToken, setGithubToken] = useState<string | null>(() =>
    readStoredGitHubToken()
  );

  const [draft, setDraft] = useState<MenuFile | null>(null);
  const [remoteSha, setRemoteSha] = useState<string>('');
  const [loadingRemote, setLoadingRemote] = useState<boolean>(false);
  const [remoteError, setRemoteError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<AdminTab>('items');
  const [dirtyCount, setDirtyCount] = useState<number>(0);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'warn'; text: string; url?: string } | null>(
    null
  );

  useEffect(() => {
    void fetchAdminConfig()
      .then(setConfig)
      .catch((err: unknown) => {
        setConfigError(err instanceof Error ? err.message : 'تعذر تحميل إعدادات الإدارة');
      });
  }, []);

  useEffect(() => {
    if (!config || !adminUser || !githubToken) return;
    setLoadingRemote(true);
    setRemoteError('');
    void fetchMenuFromGitHub(githubToken, config)
      .then(({ menu, sha }) => {
        setDraft(menu);
        setRemoteSha(sha);
        setDirtyCount(0);
      })
      .catch((err: unknown) => {
        setRemoteError(
          err instanceof Error ? err.message : 'تعذر جلب public/menu.json من GitHub'
        );
      })
      .finally(() => setLoadingRemote(false));
  }, [config, adminUser, githubToken]);

  const handleLogout = () => {
    clearGitHubToken();
    setGithubToken(null);
    setAdminUser(null);
    setDraft(null);
    setRemoteSha('');
  };

  if (configError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFBFD] text-center">
        <div className="rounded-2xl bg-white border border-[#D94E1F]/30 p-6 max-w-sm space-y-2">
          <AlertTriangle className="w-8 h-8 text-[#D94E1F] mx-auto" />
          <p className="font-display font-bold text-[#0A2239]">{configError}</p>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFD] font-display font-bold text-[#0A2239]">
        جاري التحميل...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminAuthGate
        config={config}
        onAuthenticated={setAdminUser}
        onGoHome={onGoHome}
      />
    );
  }

  if (!githubToken) {
    return (
      <AdminTokenGate
        config={config}
        onTokenVerified={setGithubToken}
        onLogout={handleLogout}
      />
    );
  }

  if (loadingRemote || !draft) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#FAFBFD] text-center space-y-3">
        <p className="font-display font-extrabold text-[#0A2239]">
          {remoteError ? remoteError : 'جاري تحميل أحدث نسخة من public/menu.json على GitHub...'}
        </p>
        {remoteError && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                clearGitHubToken();
                setGithubToken(null);
              }}
              className="rounded-xl bg-[#0066B2] text-white px-4 py-2 font-display font-bold text-[13px] cursor-pointer"
            >
              إعادة إدخال التوكن
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-[#E6EEF5] text-[#0A2239] px-4 py-2 font-display font-bold text-[13px] cursor-pointer"
            >
              تسجيل خروج
            </button>
          </div>
        )}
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
    setNotice({ type: 'ok', text: `تمت إضافة "${newItem.name}" — اضغط حفظ ونشر لتفعيله.` });
  };

  const handleAddCategory = (newCat: LiveMenuCategory) => {
    setDraft((prev) =>
      !prev ? prev : { ...prev, categories: [...prev.categories, newCat] }
    );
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
        : {
            ...prev,
            categories: prev.categories.filter((c) => c.id !== categoryId),
          }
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

  const handlePublish = async () => {
    setIsPublishing(true);
    setNotice(null);
    try {
      const result = await publishMenuToGitHub({
        menu: draft,
        expectedSha: remoteSha,
        token: githubToken,
        config,
        updatedBy: adminUser,
      });
      setDraft(result.menu);
      setRemoteSha(result.sha);
      setDirtyCount(0);
      setNotice({
        type: 'ok',
        text: `تم النشر على GitHub (إصدار #${result.menu.version}) — سيظهر للعملاء خلال دقيقة تقريباً بعد بناء Vercel.`,
        url: result.commitUrl,
      });
    } catch (err) {
      if (err instanceof MenuConflictError) {
        setDraft(err.latestMenu);
        setRemoteSha(err.latestSha);
        setDirtyCount(0);
        setNotice({ type: 'warn', text: err.message });
      } else {
        setNotice({
          type: 'warn',
          text: err instanceof Error ? err.message : 'فشل النشر على GitHub.',
        });
      }
    } finally {
      setIsPublishing(false);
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
              <span>شوف الموقع</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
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
            إصدار #{draft.version} • آخر حفظ: {draft.updatedBy} (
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

        {/* Status Banner */}
        {notice && (
          <div
            className={`mx-3.5 mt-3 rounded-xl px-3.5 py-2.5 text-[12px] font-display font-bold flex items-start gap-2 shadow-sm ${
              notice.type === 'ok'
                ? 'bg-emerald-600 text-white'
                : 'bg-[#D94E1F] text-white'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p>{notice.text}</p>
              {notice.url && (
                <a
                  href={notice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline text-[11.5px]"
                >
                  <span>عرض الـ Commit على GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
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
            onClick={handlePreview}
            className="min-h-[52px] rounded-2xl bg-white border border-[#0066B2] text-[#0066B2] font-display font-extrabold text-[12.5px] px-3.5 inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4" />
            <span>معاينة</span>
          </button>

          <button
            type="button"
            disabled={isPublishing}
            onClick={() => void handlePublish()}
            className={`flex-1 min-h-[52px] rounded-2xl font-display font-black text-[14px] flex items-center justify-center gap-2 shadow-lg transition cursor-pointer ${
              dirtyCount > 0
                ? 'bg-[#25D366] hover:bg-[#1fbb59] text-[#052911]'
                : 'bg-[#0A2239] hover:bg-[#133658] text-white'
            }`}
          >
            <Save className="w-4.5 h-4.5" />
            <span>
              {isPublishing
                ? 'جاري النشر...'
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
