import { useState, type FormEvent } from 'react';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import type { AdminConfig } from '../types/liveMenu';
import { fetchMenuFromGitHub, saveGitHubToken } from '../data/menuRepository';
import { MosaicTrim } from '../components/MosaicTrim';

interface AdminTokenGateProps {
  config: AdminConfig;
  onTokenVerified: (token: string) => void;
  onLogout: () => void;
}

export function AdminTokenGate({
  config,
  onTokenVerified,
  onLogout,
}: AdminTokenGateProps) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = token.trim();
    if (!cleaned) return;
    setError('');
    setLoading(true);
    try {
      await fetchMenuFromGitHub(cleaned, config);
      saveGitHubToken(cleaned);
      onTokenVerified(cleaned);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر التحقق من التوكن — تأكد من الصلاحيات.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#F1F5F9]">
      <div className="w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5]">
        <header className="bg-[#0A2239] text-white px-4 pt-4 pb-3.5 flex items-center justify-between">
          <h1 className="font-display text-[17px] font-black">ربط GitHub</h1>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11.5px] font-display font-bold cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </header>
        <MosaicTrim />

        <main className="flex-1 p-4 flex flex-col justify-center">
          <div className="rounded-2xl bg-white border border-[#E6EEF5] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF4FC] text-[#0066B2]">
                <KeyRound className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-[16px] font-black text-[#0A2239]">
                  Fine-grained Personal Access Token
                </h2>
                <p className="text-[11.5px] text-[#52657A]">
                  يُطلب مرة واحدة ويُحفظ على هذا الجهاز فقط
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F3F8FC] border border-[#DCE8F4] p-3 text-[12px] text-[#2B4A66] space-y-1.5 leading-relaxed">
              <p className="font-display font-bold text-[#0A2239] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0066B2]" />
                <span>الصلاحيات المطلوبة فقط:</span>
              </p>
              <ul className="list-disc pr-5 space-y-1">
                <li>
                  Repository access: <strong>{config.repoOwner}/{config.repoName}</strong> فقط
                </li>
                <li>
                  Permissions: <strong>Contents = Read and write</strong>
                </li>
                <li>مدة صلاحية قصيرة (مثلاً 90 يوم)</li>
              </ul>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
              <div>
                <label htmlFor="gh-pat" className="block text-[12px] font-bold text-[#0A2239] mb-1">
                  ألصق التوكن هنا
                </label>
                <input
                  id="gh-pat"
                  type="password"
                  dir="ltr"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="github_pat_..."
                  className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none px-3 text-[13.5px] text-left"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#D94E1F]/10 border border-[#D94E1F]/30 px-3 py-2 text-[12px] font-bold text-[#A93812]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] disabled:opacity-60 text-white font-display font-extrabold text-[14px] transition cursor-pointer"
              >
                {loading ? 'جاري التحقق والاتصال بـ GitHub...' : 'تحقق وحفظ التوكن على الجهاز'}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
