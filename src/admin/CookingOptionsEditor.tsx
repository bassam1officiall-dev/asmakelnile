import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, X } from 'lucide-react';

interface CookingOptionsEditorProps {
  options: string[];
  extraPrices: Record<string, number>;
  presets: string[];
  onChange: (nextOptions: string[], nextExtraPrices: Record<string, number>) => void;
  onBulkApply: () => void;
}

export function CookingOptionsEditor({
  options,
  extraPrices,
  presets,
  onChange,
  onBulkApply,
}: CookingOptionsEditorProps) {
  const [newOption, setNewOption] = useState('');

  const addOption = (raw: string) => {
    const val = raw.trim();
    if (!val || options.includes(val)) return;
    onChange([...options, val], { ...extraPrices });
  };

  const handleAddSubmit = () => {
    addOption(newOption);
    setNewOption('');
  };

  const renameOption = (idx: number, nextName: string) => {
    const oldName = options[idx];
    const nextOptions = [...options];
    nextOptions[idx] = nextName;

    const nextExtras = { ...extraPrices };
    if (oldName in nextExtras) {
      const val = nextExtras[oldName];
      delete nextExtras[oldName];
      if (nextName.trim()) {
        nextExtras[nextName] = val;
      }
    }
    onChange(nextOptions, nextExtras);
  };

  const setExtraPrice = (optName: string, rawVal: string) => {
    const nextExtras = { ...extraPrices };
    const cleaned = rawVal.trim();
    if (!cleaned) {
      delete nextExtras[optName];
    } else {
      const num = Number(cleaned);
      if (Number.isFinite(num) && num > 0) {
        nextExtras[optName] = Math.round(num * 100) / 100;
      } else {
        delete nextExtras[optName];
      }
    }
    onChange(options, nextExtras);
  };

  const removeOption = (idx: number) => {
    const oldName = options[idx];
    const nextOptions = options.filter((_, i) => i !== idx);
    const nextExtras = { ...extraPrices };
    delete nextExtras[oldName];
    onChange(nextOptions, nextExtras);
  };

  const moveOption = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= options.length) return;
    const nextOptions = [...options];
    const [moved] = nextOptions.splice(idx, 1);
    nextOptions.splice(target, 0, moved);
    onChange(nextOptions, { ...extraPrices });
  };

  return (
    <div className="space-y-2.5 rounded-xl bg-[#F8FBFD] border border-[#CFE2F3] p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-display font-black text-[#0A2239]">
          طرق التسوية ({options.length})
        </span>
        <button
          type="button"
          onClick={onBulkApply}
          className="inline-flex items-center gap-1 rounded-lg bg-[#0A2239] text-[#F5B700] px-2.5 py-1 text-[10.5px] font-display font-bold cursor-pointer shrink-0"
        >
          <Copy className="w-3 h-3" />
          <span>تطبيق على كل أصناف القسم</span>
        </button>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1">
        {presets.map((preset) => {
          const exists = options.includes(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => {
                if (exists) {
                  const idx = options.indexOf(preset);
                  if (idx !== -1) removeOption(idx);
                } else {
                  addOption(preset);
                }
              }}
              className={`min-h-[30px] rounded-full px-2.5 text-[11px] font-display font-bold border transition cursor-pointer ${
                exists
                  ? 'bg-[#0066B2] border-[#0066B2] text-white'
                  : 'bg-white border-[#D7E3EE] text-[#334155] hover:border-[#0066B2]'
              }`}
            >
              {exists ? `✓ ${preset}` : `+ ${preset}`}
            </button>
          );
        })}
      </div>

      {/* Inline Editable Rows (name + optional extra price + reorder + delete) */}
      {options.length > 0 && (
        <div className="space-y-1.5">
          {options.map((opt, idx) => {
            const extraVal = extraPrices[opt];
            return (
              <div
                key={`cook-${idx}`}
                className="flex items-center gap-1.5 rounded-lg bg-white border border-[#DCE8F4] p-1.5"
              >
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => renameOption(idx, e.target.value)}
                  aria-label="اسم طريقة التسوية"
                  className="flex-1 min-w-0 min-h-[36px] rounded-md px-2 text-[12.5px] font-bold text-[#0A2239] bg-[#FAFBFD] border border-transparent focus:border-[#0066B2] outline-none"
                />

                <div className="flex items-center gap-0.5 shrink-0">
                  <span className="text-[10px] font-bold text-[#52657A]">+</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    dir="ltr"
                    min="0"
                    value={extraVal !== undefined ? extraVal : ''}
                    onChange={(e) => setExtraPrice(opt, e.target.value)}
                    placeholder="0"
                    title="زيادة سعرية اختيارية (ج.م)"
                    className="w-[48px] min-h-[36px] rounded-md bg-[#FAFBFD] border border-[#D7E3EE] focus:border-[#0066B2] text-center font-display text-[12px] font-black text-[#0066B2] tabular-nums outline-none"
                  />
                  <span className="text-[10px] font-bold text-[#52657A]">ج</span>
                </div>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveOption(idx, -1)}
                  aria-label="تحريك لأعلى"
                  className="h-8 w-8 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === options.length - 1}
                  onClick={() => moveOption(idx, 1)}
                  aria-label="تحريك لأسفل"
                  className="h-8 w-8 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  aria-label="حذف"
                  className="h-8 w-8 rounded-md text-[#D94E1F] hover:bg-[#D94E1F]/10 inline-flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New Cooking Option */}
      <div className="flex gap-1.5">
        <input
          type="text"
          value={newOption}
          onChange={(e) => setNewOption(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddSubmit();
            }
          }}
          placeholder="إضافة طريقة تسوية جديدة..."
          className="flex-1 min-w-0 min-h-[40px] rounded-xl bg-white border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-3 text-[12.5px]"
        />
        <button
          type="button"
          onClick={handleAddSubmit}
          className="min-h-[40px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] text-white px-3 text-[12px] font-display font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة</span>
        </button>
      </div>
    </div>
  );
}
