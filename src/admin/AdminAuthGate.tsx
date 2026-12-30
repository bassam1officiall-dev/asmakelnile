import { useState, type FormEvent } from 'react';
import { ArrowRight, Lock, LogIn } from 'lucide-react';
import { loginAdmin } from '../data/menuRepository';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { MosaicTrim } from '../components/MosaicTrim';

interface AdminAuthGateProps {
  onAuthenticated: (username: string) => void;
  onGoHome: () => void;
}

export function AdminAuthGate({ onAuthenticated, onGoHome }: AdminAuthGateProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAdmin(username, password);
      if (res.authenticated && res.username) {
        onAuthenticated(res.username);
      } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'اسم المستخدم أو كلمة المرور غير صحيحة'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center bg-[#F1F5F9]">
      <div className="w-full max-w-[480px] min-h-screen bg-[#FAFBFD] flex flex-col md:shadow-[0_0_40px_rgba(10,34,57,0.08)] md:border-x md:border-[#E6EEF5]">
        <header className="bg-[#0A2239] text-white px-4 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[12px] font-display font-bold transition cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>الرجوع للمنيو</span>
            </button>
            <span className="rounded-full bg-[#F5B700]/20 border border-[#F5B700]/45 px-2.5 py-1 text-[11px] font-display font-bold text-[#F5B700]">
              لوحة الإدارة
            </span>
          </div>

          <div className="flex items-center gap-3">
            <img
              src={RESTAURANT_CONFIG.logoUrl}
              alt={RESTAURANT_CONFIG.brandName}
              className="h-14 w-14 rounded-full object-cover object-top border-2 border-[#F5B700]"
            />
            <div>
              <h1 className="font-display text-[19px] font-black leading-tight">
                {RESTAURANT_CONFIG.brandName}
              </h1>
              <p className="text-[12px] text-[#CBE0F5] mt-0.5">
                {RESTAURANT_CONFIG.badge}
              </p>
            </div>
          </div>
        </header>
        <MosaicTrim />

        <main className="flex-1 p-4 flex flex-col justify-center">
          <div className="rounded-2xl bg-white border border-[#E6EEF5] p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF4FC] text-[#0066B2]">
                <Lock className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-[16px] font-black text-[#0A2239]">
                  تسجيل دخول الإدارة
                </h2>
                <p className="text-[11.5px] text-[#52657A]">
                  تحقق آمن من السيرفر — جلسة محفوظة 7 أيام
                </p>
              </div>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
              <div>
                <label
                  htmlFor="admin-user"
                  className="block text-[12px] font-bold text-[#0A2239] mb-1"
                >
                  اسم المستخدم
                </label>
                <input
                  id="admin-user"
                  type="text"
                  dir="ltr"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none px-3 text-[13.5px] text-right"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-pass"
                  className="block text-[12px] font-bold text-[#0A2239] mb-1"
                >
                  كلمة المرور
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] focus:ring-2 focus:ring-[#0066B2]/15 outline-none px-3 text-[13.5px] text-right"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#D94E1F]/10 border border-[#D94E1F]/30 px-3 py-2 text-[12px] font-bold text-[#A93812]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] disabled:opacity-60 text-white font-display font-extrabold text-[14px] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogIn className="w-4.5 h-4.5" />
                <span>{loading ? 'جاري التحقق...' : 'دخول'}</span>
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
