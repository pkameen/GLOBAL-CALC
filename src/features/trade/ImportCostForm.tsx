import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { sanitizeTradeDecimal } from './tradeCalculations';
import type {
  ExpenseCurrencyType,
  ImportCostsInput,
  MonetaryExpenseField,
  PricingInputMode,
  QuantityUnit,
} from './tradeTypes';

interface ImportCostFormProps {
  costs: ImportCostsInput;
  txnCurrency: string;
  unit: QuantityUnit;
  onUpdateField: <K extends keyof ImportCostsInput>(
    field: K,
    value: ImportCostsInput[K]
  ) => void;
}

type ImportMonetaryKey = keyof Pick<
  ImportCostsInput,
  | 'invoiceValue'
  | 'internationalFreight'
  | 'insurance'
  | 'portCharges'
  | 'clearingCharges'
  | 'transportation'
  | 'handlingCharges'
  | 'otherExpenses'
  | 'bankCharges'
>;

const PRIMARY_FIELDS: { key: ImportMonetaryKey; label: string }[] = [
  { key: 'invoiceValue', label: 'Product Cost (Invoice)' },
  { key: 'internationalFreight', label: 'Freight' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'otherExpenses', label: 'Other Charges' },
];

const ADVANCED_FIELDS: { key: ImportMonetaryKey; label: string }[] = [
  { key: 'portCharges', label: 'Port Charges' },
  { key: 'clearingCharges', label: 'Clearing Charges' },
  { key: 'transportation', label: 'Domestic Transport' },
  { key: 'handlingCharges', label: 'Handling Charges' },
  { key: 'bankCharges', label: 'Bank Charges' },
];

export const ImportCostForm = ({
  costs,
  txnCurrency,
  unit,
  onUpdateField,
}: ImportCostFormProps) => {
  const [isSectionOpen, setIsSectionOpen] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isInrTxn = txnCurrency.toUpperCase() === 'INR';

  const handleMonetaryChange = (
    key: ImportMonetaryKey,
    patch: Partial<MonetaryExpenseField>
  ) => {
    const current = costs[key];
    onUpdateField(key, { ...current, ...patch });
  };

  const renderMonetaryRow = (item: { key: ImportMonetaryKey; label: string }) => {
    const field = costs[item.key];
    const activeCurr: ExpenseCurrencyType = isInrTxn ? 'INR' : field.currency;

    return (
      <div key={item.key} className="space-y-1">
        <label
          htmlFor={`import-${item.key}`}
          className="block text-[11px] font-semibold text-[#4B5565]"
        >
          {item.label}
        </label>
        <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] overflow-hidden transition-all">
          <input
            id={`import-${item.key}`}
            type="text"
            inputMode="decimal"
            value={field.amount}
            onChange={(e) =>
              handleMonetaryChange(item.key, {
                amount: sanitizeTradeDecimal(e.target.value),
              })
            }
            placeholder="0.00"
            className="flex-1 min-w-0 px-3 py-2 bg-transparent text-xs sm:text-sm font-bold font-mono text-[#101827] focus:outline-none"
          />

          {!isInrTxn ? (
              <div className="flex border-l border-[#E5E9F0] bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => handleMonetaryChange(item.key, { currency: 'TXN' })}
                  className={`px-2 text-[10px] font-bold transition-colors ${
                    activeCurr === 'TXN'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                {txnCurrency}
              </button>
              <button
                type="button"
                onClick={() => handleMonetaryChange(item.key, { currency: 'INR' })}
                  className = {`px-2 text-[10px] font-bold transition-colors ${activeCurr === 'INR'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
              >
                INR
              </button>
            </div>
        ) : (
        <span className="px-2.5 flex items-center text-[10px] font-bold bg-[#FAFBFD] border-l border-[#E5E9F0] text-[#5A6A80]">
          INR
        </span>
          )}
      </div>
      </div >
    );
  };

return (
  <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
    <button
      type="button"
      onClick={() => setIsSectionOpen((prev) => !prev)}
      className="w-full px-4 py-3.5 bg-[#FAFBFD] hover:bg-[#F5F7FA] flex items-center justify-between gap-2 text-left transition-colors"
    >
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#101827] block">
          2. Cost & Duty Details
        </span>
        <span className="text-[11px] text-[#5A6A80]">
          CIF valuation, customs duty & selling value
        </span>
      </div>
      {isSectionOpen ? (
        <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
      ) : (
        <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
      )}
    </button>

    {isSectionOpen && (
      <div className="p-4 border-t border-[#F0F3F7] space-y-4">
        {/* Primary CIF & Other Charges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRIMARY_FIELDS.map(renderMonetaryRow)}
        </div>

        {/* Customs Duty % + Selling Value */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <label
              htmlFor="import-duty-percent"
              className="block text-[11px] font-bold text-[#101827]"
            >
              Customs Duty (% of CIF)
            </label>
            <div className="flex items-center rounded-xl border border-amber-300 bg-white px-3 py-2">
              <input
                id="import-duty-percent"
                type="text"
                inputMode="decimal"
                value={costs.customsDutyPercent}
                onChange={(e) =>
                  onUpdateField(
                    'customsDutyPercent',
                    sanitizeTradeDecimal(e.target.value)
                  )
                }
                placeholder="e.g. 10"
                className="flex-1 min-w-0 bg-transparent text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
              />
              <span className="text-xs font-bold text-[#5A6A80]">%</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#D6B875]/45 space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold text-[#101827]">
                Expected Selling Price
              </span>
              <div className="inline-flex rounded-lg bg-white p-0.5 border border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateField('sellingPriceMode', 'total' as PricingInputMode)
                  }
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${costs.sellingPriceMode === 'total'
                    ? 'bg-[#101827] text-white'
                    : 'text-[#5A6A80]'
                    }`}
                >
                  Total
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateField('sellingPriceMode', 'per_unit' as PricingInputMode)
                  }
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${costs.sellingPriceMode === 'per_unit'
                    ? 'bg-[#101827] text-white'
                    : 'text-[#5A6A80]'
                    }`}
                >
                  /{unit}
                </button>
              </div>
            </div>

            <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-white overflow-hidden">
              <input
                type="text"
                inputMode="decimal"
                value={costs.sellingPriceValue}
                onChange={(e) =>
                  onUpdateField(
                    'sellingPriceValue',
                    sanitizeTradeDecimal(e.target.value)
                  )
                }
                placeholder="0.00"
                aria-label="Import expected selling price"
                className="flex-1 min-w-0 px-3 py-2 text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
              />
              {!isInrTxn ? (
                <div className="flex border-l border-[#E5E9F0]">
                  <button
                    type="button"
                    onClick={() => onUpdateField('sellingPriceCurrency', 'INR')}
                    className={`px-2 text-[10px] font-bold ${costs.sellingPriceCurrency === 'INR'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80]'
                      }`}
                  >
                    INR
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateField('sellingPriceCurrency', 'TXN')}
                    className={`px-2 text-[10px] font-bold ${costs.sellingPriceCurrency === 'TXN'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80]'
                      }`}
                  >
                    {txnCurrency}
                  </button>
                </div>
              ) : (
                <span className="px-2.5 flex items-center text-[10px] font-bold bg-[#FAFBFD] border-l border-[#E5E9F0] text-[#5A6A80]">
                  INR
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Collapsible Advanced Cost Fields */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
          >
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
            <span>
              {showAdvanced ? 'Hide' : 'Show'} Advanced Cost Fields (Port, Clearing, Handling, Bank)
            </span>
          </button>

          {showAdvanced && (
            <div className="mt-3 pt-3 border-t border-[#F0F3F7] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADVANCED_FIELDS.map(renderMonetaryRow)}
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);
};
