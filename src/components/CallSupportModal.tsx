import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, MapPin, MessageCircle, PhoneCall, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/restaurantConfig';
import { buildWhatsAppUrl } from '../utils/whatsappFormatter';

interface CallSupportModalProps {
  open: boolean;
  onClose: () => void;
}

export function CallSupportModal({ open, onClose }: CallSupportModalProps) {
  const whatsappUrl = buildWhatsAppUrl(
    `السلام عليكم، أرغب في الاستفسار أو عمل طلب من ${RESTAURANT_CONFIG.brandName}.`
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A2239]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 w-full max-w-[440px] rounded-t-[24px] sm:rounded-[24px] bg-white shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 bg-[#0A2239] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-5 h-5 text-[#F5B700]" />
                <h2 id="call-modal-title" className="font-display text-[16.5px] font-black">
                  أرقام الطلبات والخط الساخن
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-4 space-y-2.5">
              {RESTAURANT_CONFIG.phones.map((phone) => (
                <a
                  key={phone.number}
                  href={`tel:${phone.number}`}
                  className="min-h-[56px] rounded-xl border border-[#E6EEF5] hover:border-[#0066B2] bg-[#FAFBFD] hover:bg-[#EBF4FC] px-3.5 py-2.5 flex items-center justify-between gap-3 transition"
                >
                  <div className="text-right">
                    <span
                      dir="ltr"
                      className="block font-display text-[16px] font-black text-[#0A2239] tabular-nums"
                    >
                      {phone.display}
                    </span>
                    <span className="text-[11.5px] text-[#52657A]">{phone.label}</span>
                  </div>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                      phone.isPrimary
                        ? 'bg-[#F5B700] text-[#0A2239]'
                        : 'bg-[#0066B2]/12 text-[#0066B2]'
                    }`}
                  >
                    <PhoneCall className="w-4.5 h-4.5" />
                  </span>
                </a>
              ))}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 w-full min-h-[48px] rounded-xl bg-[#25D366] hover:bg-[#1fbb59] text-[#052911] font-display font-extrabold text-[14px] flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>تواصل مباشر على واتساب</span>
              </a>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={RESTAURANT_CONFIG.social.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] rounded-xl border border-[#E6EEF5] hover:border-[#0066B2] bg-[#FAFBFD] hover:bg-[#EBF4FC] px-3 py-2 flex items-center justify-center gap-1.5 text-[12.5px] font-display font-bold text-[#0A2239] transition"
                >
                  <MapPin className="w-4 h-4 text-[#D94E1F] shrink-0" />
                  <span>جوجل ماب</span>
                  <ExternalLink className="w-3 h-3 text-[#52657A] shrink-0" />
                </a>

                <a
                  href={RESTAURANT_CONFIG.social.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] rounded-xl border border-[#CFE0FB] hover:border-[#1877F2] bg-[#F0F6FF] hover:bg-[#E1EEFF] px-3 py-2 flex items-center justify-center gap-1.5 text-[12.5px] font-display font-bold text-[#0A2239] transition"
                >
                  <svg className="w-4 h-4 text-[#1877F2] shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                  <span>فيسبوك</span>
                  <ExternalLink className="w-3 h-3 text-[#52657A] shrink-0" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
