import { Ship, PackageCheck } from 'lucide-react';
import type { TradeType } from './tradeTypes';

interface TradeTypeSelectorProps {
  tradeType: TradeType;
  onChange: (type: TradeType) => void;
}

export const TradeTypeSelector = ({
  tradeType,
  onChange,
}: TradeTypeSelectorProps) => {
  const isExport = tradeType === 'export';
  const isImport = tradeType === 'import';

  const exportCardClass = isExport
    ? 'bg-[#101827] text-white border-[#D6B875] shadow-md'
    : 'bg-white hover:bg-[#FAFBFD] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]/60';

  const importCardClass = isImport
    ? 'bg-[#101827] text-white border-[#D6B875] shadow-md'
    : 'bg-white hover:bg-[#FAFBFD] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]/60';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="Trade Calculator Mode">
      <button
        type="button"
        role="tab"
        aria-selected={isExport}
        onClick={() => onChange('export')}
        className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${exportCardClass}`}
      >
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            isExport ? 'bg-[#192536] text-[#D6B875]' : 'bg-[#F5F7FA] text-[#101827]'
          }`}
        >
          <Ship className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold">Export Calculator</span>
            {isExport && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#10B981]/20 text-[#10B981]">
                Active
              </span>
            )}
          </div>
          <p className={`text-xs mt-0.5 ${isExport ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'}`}>
            Purchase cost, packaging, freight, export expenses & FOB/CIF profitability
          </p>
        </div>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={isImport}
        onClick={() => onChange('import')}
        className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${importCardClass}`}
      >
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            isImport ? 'bg-[#192536] text-[#D6B875]' : 'bg-[#F5F7FA] text-[#101827]'
          }`}
        >
          <PackageCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold">Import Calculator</span>
            {isImport && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#10B981]/20 text-[#10B981]">
                Active
              </span>
            )}
          </div>
          <p className={`text-xs mt-0.5 ${isImport ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'}`}>
            CIF valuation, estimated customs duty, port clearing & total landed cost
          </p>
        </div>
      </button>
    </div>
  );
};
