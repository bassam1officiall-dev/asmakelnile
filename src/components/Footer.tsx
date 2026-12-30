import { Clock, ExternalLink, Lock, MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { buildWhatsAppUrl } from '../utils/whatsappFormatter';
import { MosaicTrim } from './MosaicTrim';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    `السلام عليكم، أرغب في الاستفسار أو عمل طلب من ${RESTAURANT_CONFIG.brandName}.`
  );

  return (
    <footer className="mt-8 bg-[#0A2239] text-white">
      <MosaicTrim />
      <div className="px-4 py-6 space-y-4">
        <div className="flex items-center gap-3">
          <img
            src={RESTAURANT_CONFIG.logoUrl}
            alt={RESTAURANT_CONFIG.brandName}
            className="h-12 w-12 rounded-full object-cover object-top border-2 border-[#F5B700]"
            loading="lazy"
          />
          <div>
            <h2 className="font-display text-[16px] font-black text-white">
              {RESTAURANT_CONFIG.brandName}
            </h2>
            <p className="text-[11.5px] text-[#F5B700] font-display font-bold">
              {RESTAURANT_CONFIG.badge}
            </p>
          </div>
        </div>

        <div className="space-y-2 text-[12.5px] text-[#CBE0F5]">
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F5B700] shrink-0" />
            <span>{RESTAURANT_CONFIG.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#F5B700] shrink-0" />
            <span>{RESTAURANT_CONFIG.hours.schedule}</span>
          </p>
        </div>

        <div>
          <h3 className="font-display text-[13px] font-extrabold text-white mb-2">
            أرقام الطلبات والتوصيل
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {RESTAURANT_CONFIG.phones.map((phone) => (
              <a
                key={phone.number}
                href={`tel:${phone.number}`}
                className="rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 px-3 py-2.5 flex items-center justify-between gap-2 transition"
              >
                <div className="min-w-0">
                  <span
                    dir="ltr"
                    className="block font-display text-[13px] font-black text-white tabular-nums truncate"
                  >
                    {phone.number}
                  </span>
                  <span className="block text-[10px] text-[#CBE0F5] truncate">
                    {phone.isPrimary ? 'الأساسي + واتساب' : 'طلبات'}
                  </span>
                </div>
                <PhoneCall className="w-3.5 h-3.5 text-[#F5B700] shrink-0" />
              </a>
            ))}
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[46px] rounded-xl bg-[#25D366] hover:bg-[#1fbb59] text-[#052911] font-display font-extrabold text-[13.5px] flex items-center justify-center gap-2 transition"
        >
          <MessageCircle className="w-4.5 h-4.5" />
          <span>تواصل معنا على واتساب</span>
        </a>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={RESTAURANT_CONFIG.social.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 px-3 py-2 flex items-center justify-center gap-1.5 text-[12.5px] font-display font-bold text-white transition"
          >
            <MapPin className="w-4 h-4 text-[#F5B700] shrink-0" />
            <span>جوجل ماب</span>
            <ExternalLink className="w-3 h-3 text-[#CBE0F5] shrink-0" />
          </a>

          <a
            href={RESTAURANT_CONFIG.social.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] rounded-xl bg-[#1877F2]/25 hover:bg-[#1877F2]/40 border border-[#1877F2]/45 px-3 py-2 flex items-center justify-center gap-1.5 text-[12.5px] font-display font-bold text-white transition"
          >
            <svg className="w-4 h-4 text-[#7AB3FF] shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
            <span>فيسبوك</span>
            <ExternalLink className="w-3 h-3 text-[#CBE0F5] shrink-0" />
          </a>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#94B0C9]">
          <span>© {new Date().getFullYear()} {RESTAURANT_CONFIG.brandName}</span>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[#94B0C9] hover:text-[#F5B700] hover:bg-white/5 transition cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>الإدارة</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
