import { Clock, MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { buildWhatsAppUrl } from '../utils/whatsappFormatter';
import { MosaicTrim } from './MosaicTrim';

export function Footer() {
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

        <p className="pt-2 border-t border-white/10 text-center text-[11px] text-[#94B0C9]">
          © {new Date().getFullYear()} {RESTAURANT_CONFIG.brandName} — جميع الحقوق محفوظة
        </p>
      </div>
    </footer>
  );
}
