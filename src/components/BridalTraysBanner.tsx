import { Crown, MessageCircle, Truck } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { buildWhatsAppUrl } from '../utils/whatsappFormatter';

interface BridalTraysBannerProps {
  enabled?: boolean;
  startingPrice?: number;
  text?: string;
}

export function BridalTraysBanner({
  enabled = true,
  startingPrice = 1000,
  text,
}: BridalTraysBannerProps) {
  if (!enabled) return null;

  const { bridalTrays } = RESTAURANT_CONFIG;
  const whatsappUrl = buildWhatsAppUrl(bridalTrays.whatsappMessage);
  const subtitle = text?.trim() || bridalTrays.subtitle;

  return (
    <section className="px-3.5 py-3">
      <div className="relative overflow-hidden rounded-2xl bg-[#0A2239] text-white border border-[#F5B700]/35 p-4">
        <div
          className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[#F5B700]/15 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-[#D94E1F]/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B700] text-[#0A2239] px-2.5 py-0.5 text-[11px] font-display font-black mb-2">
            <Crown className="w-3.5 h-3.5" />
            <span>عرض خاص VIP</span>
          </div>

          <h2 className="font-display text-[16.5px] font-black leading-snug text-white">
            {bridalTrays.title}
          </h2>
          <p className="mt-1 font-display text-[18px] font-black text-[#F5B700] tabular-nums">
            تبدأ من {startingPrice} جنيه وبس
          </p>
          <p className="mt-1.5 text-[12px] text-[#CFE0F0] leading-relaxed">
            {subtitle}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#1fbb59] active:scale-[0.98] transition text-[#052911] font-display font-extrabold text-[13px] px-4 py-2.5 shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{bridalTrays.ctaLabel}</span>
            </a>

            <div className="inline-flex items-center gap-1 text-[11px] text-[#CFE0F0] px-1">
              <Truck className="w-3.5 h-3.5 text-[#F5B700]" />
              <span>توصيل لحد الباب</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
