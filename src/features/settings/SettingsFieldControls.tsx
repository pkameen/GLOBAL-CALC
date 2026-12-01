import type { ReactNode } from 'react';

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  badge?: ReactNode;
}

export const ToggleRow = ({
  label,
  description,
  checked,
  onChange,
  badge,
}: ToggleRowProps) => {
  return (
    <label className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] cursor-pointer hover:border-[#D6B875] transition-colors">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#101827]">{label}</span>
          {badge}
        </div>
        {description && (
          <p className="text-[11px] text-[#5A6A80] mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D6B875] ${
          checked ? 'bg-[#10B981]' : 'bg-[#CBD5E1]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
};

interface SelectFieldProps<T extends string | number> {
  label: string;
  helper?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function SelectField<T extends string | number>({
  label,
  helper,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#4B5565] mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => {
          const raw = e.target.value;
          const match = options.find((opt) => String(opt.value) === raw);
          if (match) onChange(match.value);
        }}
        className="w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none"
      >
        {options.map((opt) => (
          <option key={String(opt.value)} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {helper && (
        <p className="text-[11px] text-[#8392A7] mt-1">{helper}</p>
      )}
    </div>
  );
}
