import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, X } from 'lucide-react';

interface EditableListEditorProps {
  label: string;
  items: string[];
  presets?: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
  bulkLabel?: string;
  onBulkApply?: () => void;
}

export function EditableListEditor({
  label,
  items,
  presets = [],
  placeholder,
  onChange,
  bulkLabel,
  onBulkApply,
}: EditableListEditorProps) {
  const [draftText, setDraftText] = useState('');

  const addValue = (raw: string) => {
    const val = raw.trim();
    if (!val || items.includes(val)) return;
    onChange([...items, val]);
  };

  const handleAddSubmit = () => {
    addValue(draftText);
    setDraftText('');
  };

  const updateAt = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const removeAt = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const moveAt = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-2 rounded-xl bg-[#F8FBFD] border border-[#E2ECF5] p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-display font-extrabold text-[#0A2239]">
          {label} ({items.length})
        </span>
        {bulkLabel && onBulkApply && (
          <button
            type="button"
            onClick={onBulkApply}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0A2239]/8 hover:bg-[#0A2239] hover:text-white text-[#0A2239] px-2 py-1 text-[10.5px] font-display font-bold transition cursor-pointer"
          >
            <Copy className="w-3 h-3" />
            <span>{bulkLabel}</span>
          </button>
        )}
      </div>

      {/* Quick Presets */}
      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {presets.map((preset) => {
            const exists = items.includes(preset);
            return (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  if (exists) {
                    onChange(items.filter((x) => x !== preset));
                  } else {
                    addValue(preset);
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
      )}

      {/* Active Items (editable + reorderable + removable) */}
      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((opt, idx) => (
            <div
              key={`${idx}-${label}`}
              className="flex items-center gap-1.5 rounded-lg bg-white border border-[#E2ECF5] p-1"
            >
              <input
                type="text"
                value={opt}
                onChange={(e) => updateAt(idx, e.target.value)}
                className="flex-1 min-w-0 min-h-[34px] rounded-md px-2 text-[12.5px] font-semibold text-[#0A2239] outline-none focus:bg-[#FAFBFD]"
              />
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveAt(idx, -1)}
                aria-label="تحريك لأعلى"
                className="h-8 w-8 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => moveAt(idx, 1)}
                aria-label="تحريك لأسفل"
                className="h-8 w-8 rounded-md bg-[#F1F5F9] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label="حذف"
                className="h-8 w-8 rounded-md text-[#D94E1F] hover:bg-[#D94E1F]/10 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Input */}
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddSubmit();
            }
          }}
          placeholder={placeholder}
          className="flex-1 min-w-0 min-h-[38px] rounded-xl bg-white border border-[#D7E3EE] focus:border-[#0066B2] outline-none px-3 text-[12.5px]"
        />
        <button
          type="button"
          onClick={handleAddSubmit}
          className="min-h-[38px] rounded-xl bg-[#0066B2] hover:bg-[#0A2239] text-white px-3 text-[12px] font-display font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة</span>
        </button>
      </div>
    </div>
  );
}
