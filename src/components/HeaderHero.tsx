import { Clock, MapPin, Megaphone, PhoneCall, Sparkles } from 'lucide-react';
import { isRestaurantOpen, RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { MosaicTrim } from './MosaicTrim';

interface HeaderHeroProps {
  onOpenCallModal: () => void;
  isStoreOpen?: boolean;
  closedNotice?: string;
  announcement?: { enabled: boolean; text: string };
}

export function HeaderHero({
  onOpenCallModal,
  isStoreOpen = true,
  closedNotice,
  announcement,
}: HeaderHeroProps) {
  const openNow = isStoreOpen && isRestaurantOpen();

  return (
    <header className="relative bg-[#0A2239] text-white overflow-hidden">
      {/* Subtle geometric coastal wave line in background (ultra-lightweight) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 20%, #F5B700 0, transparent 42%), radial-gradient(circle at 85% 10%, #0066B2 0, transparent 45%)',
        }}
        aria-hidden="true"
      />

      <div className="relative px-4 pt-4 pb-3.5">
        {/* Top utility row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                openNow ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>{openNow ? 'مفتوح الآن' : 'مغلق حالياً'}</span>
            <span className="text-white/40">•</span>
            <span className="text-white/80 inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {RESTAURANT_CONFIG.hours.schedule}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCallModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B700] hover:bg-[#e5ab00] active:scale-95 transition text-[#0A2239] font-display font-extrabold text-xs px-3 py-1.5 min-h-[34px] cursor-pointer shadow-sm"
            aria-label="أرقام الاتصال السريع"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>اتصل بنا</span>
          </button>
        </div>

        {/* Main brand identity row */}
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-full p-[3px] bg-gradient-to-tr from-[#F5B700] via-[#ffd75e] to-[#0066B2] shadow-md">
              <img
                src={RESTAURANT_CONFIG.logoUrl}
                alt={RESTAURANT_CONFIG.brandName}
                className="h-full w-full rounded-full object-cover object-top bg-[#0A2239]"
                loading="eager"
                decoding="async"
              />
            </div>
            <span
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#D94E1F] text-white text-[10px] font-display font-bold px-2 py-0.5 border border-[#0A2239]"
            >
              {RESTAURANT_CONFIG.social.facebookFollowers} متابع
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[21px] font-black leading-tight tracking-tight text-white">
              {RESTAURANT_CONFIG.brandName}
            </h1>

            <div className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-[#F5B700]/18 border border-[#F5B700]/45 px-2 py-0.5 text-[11.5px] font-display font-bold text-[#F5B700]">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">{RESTAURANT_CONFIG.badge}</span>
            </div>

            <p className="mt-1.5 text-[12px] text-[#CBE0F5] leading-snug">
              "{RESTAURANT_CONFIG.tagline}"
            </p>
          </div>
        </div>

        {/* Location bar */}
        <div className="mt-3.5 flex items-center gap-1.5 rounded-lg bg-[#07192B]/80 border border-white/10 px-3 py-2 text-[12px] text-[#D8E7F5]">
          <MapPin className="w-3.5 h-3.5 text-[#F5B700] shrink-0" />
          <span className="truncate font-medium">{RESTAURANT_CONFIG.location}</span>
        </div>
      </div>

      {/* Heritage Mediterranean mosaic border */}
      <MosaicTrim />

      {/* Closed Notice Banner */}
      {!isStoreOpen && closedNotice && (
        <div className="bg-[#D94E1F] text-white px-4 py-2 text-[12px] font-display font-bold text-center">
          {closedNotice}
        </div>
      )}

      {/* Announcement Banner */}
      {announcement?.enabled && announcement.text.trim() && (
        <div className="bg-[#F5B700] text-[#0A2239] px-4 py-2 text-[12px] font-display font-extrabold flex items-center justify-center gap-1.5">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{announcement.text}</span>
        </div>
      )}
    </header>
  );
}
