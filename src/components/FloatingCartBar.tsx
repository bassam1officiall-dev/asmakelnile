import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ShoppingBag } from 'lucide-react';
import { selectCartCount, selectCartTotal, useCartStore } from '../store/useCartStore';
import { formatEGP } from '../utils/whatsappFormatter';

interface FloatingCartBarProps {
  onOpenCart: () => void;
}

export function FloatingCartBar({ onOpenCart }: FloatingCartBarProps) {
  const items = useCartStore((s) => s.items);
  const count = selectCartCount(items);
  const total = selectCartTotal(items);

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[480px] px-3.5 pb-safe pointer-events-none"
        >
          <button
            type="button"
            onClick={onOpenCart}
            className="pointer-events-auto w-full min-h-[58px] rounded-2xl bg-[#0A2239] hover:bg-[#0d2d4a] active:scale-[0.98] transition text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-xl border border-[#F5B700]/35 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <motion.span
                key={count}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 550, damping: 18 }}
                className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-xl bg-[#F5B700] text-[#0A2239] font-display text-[15px] font-black px-2 tabular-nums"
              >
                {count}
              </motion.span>
              <div className="text-right leading-tight">
                <span className="block font-display text-[13.5px] font-extrabold text-white">
                  عرض السلة وتأكيد الطلب
                </span>
                <span className="text-[11px] text-[#CBE0F5] inline-flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3 text-[#F5B700]" />
                  <span>طلب سريع عبر واتساب</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-display text-[16px] font-black text-[#F5B700] tabular-nums">
                {formatEGP(total)} ج
              </span>
              <ChevronLeft className="w-4 h-4 text-[#F5B700]" />
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
