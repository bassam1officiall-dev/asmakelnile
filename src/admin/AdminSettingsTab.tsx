import { Clock, Crown, Eye, EyeOff, MapPin, Megaphone, PhoneCall, Store } from 'lucide-react';
import type { MenuFileSettings } from '../types/liveMenu';

interface AdminSettingsTabProps {
  settings: MenuFileSettings;
  onChange: (patch: Partial<MenuFileSettings>) => void;
}

export function AdminSettingsTab({ settings, onChange }: AdminSettingsTabProps) {
  const handlePhoneChange = (idx: number, value: string) => {
    const next = [...settings.phoneNumbers];
    next[idx] = value;
    onChange({ phoneNumbers: next });
  };

  return (
    <div className="space-y-3.5">
      {/* Store Open / Closed */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Store className="w-4.5 h-4.5 text-[#0066B2]" />
            <h2 className="font-display text-[15px] font-black text-[#0A2239]">
              حالة المطعم
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onChange({ isStoreOpen: !settings.isStoreOpen })}
            className={`min-h-[36px] rounded-full px-3.5 text-[12px] font-display font-extrabold transition cursor-pointer ${
              settings.isStoreOpen ? 'bg-emerald-600 text-white' : 'bg-[#D94E1F] text-white'
            }`}
          >
            {settings.isStoreOpen ? 'مفتوح الآن' : 'مغلق يدوياً'}
          </button>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            رسالة تظهر عند إغلاق المطعم
          </label>
          <textarea
            rows={2}
            value={settings.closedNotice}
            onChange={(e) => onChange({ closedNotice: e.target.value })}
            className="w-full rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] outline-none p-2.5 text-[13px] resize-none"
          />
        </div>
      </div>

      {/* Operating Hours */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Clock className="w-4.5 h-4.5 text-[#0066B2]" />
          <h2 className="font-display text-[15px] font-black text-[#0A2239]">
            مواعيد العمل
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
              يفتح الساعة
            </label>
            <input
              type="text"
              dir="ltr"
              value={settings.hours.open}
              onChange={(e) =>
                onChange({ hours: { ...settings.hours, open: e.target.value } })
              }
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-center font-display font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-[#52657A] mb-1">
              يقفل الساعة
            </label>
            <input
              type="text"
              dir="ltr"
              value={settings.hours.close}
              onChange={(e) =>
                onChange({ hours: { ...settings.hours, close: e.target.value } })
              }
              className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-center font-display font-bold tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Out of stock behavior */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-2.5">
        <h2 className="font-display text-[15px] font-black text-[#0A2239]">
          طريقة عرض الأصناف المنتهية
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange({ outOfStockBehavior: 'show_badge' })}
            className={`min-h-[46px] rounded-xl border px-3 py-2 flex items-center justify-center gap-1.5 font-display text-[12px] font-extrabold transition cursor-pointer ${
              settings.outOfStockBehavior === 'show_badge'
                ? 'bg-[#0066B2] border-[#0066B2] text-white'
                : 'bg-[#FAFBFD] border-[#E6EEF5] text-[#0A2239]'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>إظهار "خلص النهاردة"</span>
          </button>
          <button
            type="button"
            onClick={() => onChange({ outOfStockBehavior: 'hide' })}
            className={`min-h-[46px] rounded-xl border px-3 py-2 flex items-center justify-center gap-1.5 font-display text-[12px] font-extrabold transition cursor-pointer ${
              settings.outOfStockBehavior === 'hide'
                ? 'bg-[#0A2239] border-[#0A2239] text-white'
                : 'bg-[#FAFBFD] border-[#E6EEF5] text-[#0A2239]'
            }`}
          >
            <EyeOff className="w-4 h-4" />
            <span>إخفاء تماماً</span>
          </button>
        </div>
      </div>

      {/* Announcement Banner */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4.5 h-4.5 text-[#D94E1F]" />
            <h2 className="font-display text-[15px] font-black text-[#0A2239]">
              شريط الإعلان العاجل
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                announcementBanner: {
                  ...settings.announcementBanner,
                  enabled: !settings.announcementBanner.enabled,
                },
              })
            }
            className={`min-h-[34px] rounded-full px-3 text-[11.5px] font-display font-extrabold cursor-pointer ${
              settings.announcementBanner.enabled
                ? 'bg-[#D94E1F] text-white'
                : 'bg-[#E6EEF5] text-[#52657A]'
            }`}
          >
            {settings.announcementBanner.enabled ? 'مفعّل' : 'مخفي'}
          </button>
        </div>
        <input
          type="text"
          value={settings.announcementBanner.text}
          onChange={(e) =>
            onChange({
              announcementBanner: {
                ...settings.announcementBanner,
                text: e.target.value,
              },
            })
          }
          className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[13px]"
        />
      </div>

      {/* Bridal Trays Banner */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4.5 h-4.5 text-[#F5B700]" />
            <h2 className="font-display text-[15px] font-black text-[#0A2239]">
              بانر صواني العرسان
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                bridalTraysBanner: {
                  ...settings.bridalTraysBanner,
                  enabled: !settings.bridalTraysBanner.enabled,
                },
              })
            }
            className={`min-h-[34px] rounded-full px-3 text-[11.5px] font-display font-extrabold cursor-pointer ${
              settings.bridalTraysBanner.enabled
                ? 'bg-[#0A2239] text-[#F5B700]'
                : 'bg-[#E6EEF5] text-[#52657A]'
            }`}
          >
            {settings.bridalTraysBanner.enabled ? 'ظاهر' : 'مخفي'}
          </button>
        </div>
        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            يبدأ من (ج.م)
          </label>
          <input
            type="number"
            inputMode="numeric"
            dir="ltr"
            value={settings.bridalTraysBanner.startingPrice}
            onChange={(e) =>
              onChange({
                bridalTraysBanner: {
                  ...settings.bridalTraysBanner,
                  startingPrice: Math.max(0, Number(e.target.value) || 0),
                },
              })
            }
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[14px] font-display font-black text-right tabular-nums"
          />
        </div>
        <textarea
          rows={2}
          value={settings.bridalTraysBanner.text}
          onChange={(e) =>
            onChange({
              bridalTraysBanner: {
                ...settings.bridalTraysBanner,
                text: e.target.value,
              },
            })
          }
          className="w-full rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] p-2.5 text-[13px] resize-none"
        />
      </div>

      {/* Address */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="w-4.5 h-4.5 text-[#0066B2]" />
          <h2 className="font-display text-[15px] font-black text-[#0A2239]">
            العنوان
          </h2>
        </div>
        <textarea
          rows={2}
          value={settings.addressLines.join('\n')}
          onChange={(e) =>
            onChange({
              addressLines: e.target.value.split('\n').filter((line) => line.trim().length > 0),
            })
          }
          className="w-full rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] p-2.5 text-[13px] resize-none"
        />
      </div>

      {/* WhatsApp & Phones */}
      <div className="rounded-2xl bg-white border border-[#E6EEF5] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4.5 h-4.5 text-[#0066B2]" />
          <h2 className="font-display text-[15px] font-black text-[#0A2239]">
            واتساب وأرقام الطلبات
          </h2>
        </div>

        <div>
          <label className="block text-[12px] font-bold text-[#52657A] mb-1">
            رقم الواتساب الأساسي (بكود الدولة بدون +)
          </label>
          <input
            type="text"
            dir="ltr"
            value={settings.primaryWhatsapp}
            onChange={(e) => onChange({ primaryWhatsapp: e.target.value.trim() })}
            className="w-full min-h-[42px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-3 text-[13.5px] font-display font-bold text-right tabular-nums"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {settings.phoneNumbers.map((phone, idx) => (
            <div key={idx}>
              <label className="block text-[11px] font-bold text-[#52657A] mb-1">
                رقم {idx + 1}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => handlePhoneChange(idx, e.target.value)}
                className="w-full min-h-[40px] rounded-xl bg-[#FAFBFD] border border-[#D7E3EE] px-2.5 text-[13px] font-display font-bold text-right tabular-nums"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
