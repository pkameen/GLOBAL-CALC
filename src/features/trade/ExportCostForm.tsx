import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { sanitizeTradeDecimal } from './tradeCalculations';
import type {
  ExpenseCurrencyType,
  ExportCostsInput,
  MonetaryExpenseField,
  PricingInputMode,
  QuantityUnit,
} from './tradeTypes';

interface ExportCostFormProps {
  costs: ExportCostsInput;
  txnCurrency: string;
  unit: QuantityUnit;
  onUpdateField: <K extends keyof ExportCostsInput>(
    field: K,
    value: ExportCostsInput[K]
  ) => void;
}

type ExportMonetaryKey = keyof Pick<
  ExportCostsInput,
  | 'purchaseCost'
  | 'packagingCost'
  | 'labourCost'
  | 'transportationCost'
  | 'loadingUnloadingCost'
  | 'documentationCharges'
  | 'customsClearanceCharges'
  | 'freightCharges'
  | 'insuranceCharges'
  | 'otherExpenses'
  | 'bankCharges'
>;

const PRIMARY_FIELDS: { key: ExportMonetaryKey; label: string }[] = [
  { key: 'purchaseCost', label: 'Product Cost' },
  { key: 'freightCharges', label: 'Freight' },
  { key: 'insuranceCharges', label: 'Insurance' },
  { key: 'otherExpenses', label: 'Other Charges' },
];

const ADVANCED_FIELDS: { key: ExportMonetaryKey; label: string }[] = [
  { key: 'packagingCost', label: 'Packaging Cost' },
  { key: 'labourCost', label: 'Labour Cost' },
  { key: 'transportationCost', label: 'Domestic Transport' },
  { key: 'loadingUnloadingCost', label: 'Loading & Unloading' },
  { key: 'documentationCharges', label: 'Documentation' },
  { key: 'customsClearanceCharges', label: 'Customs / Clearance' },
  { key: 'bankCharges', label: 'Bank Charges' },
];

export const ExportCostForm = ({
  costs,
  txnCurrency,
  unit,
  onUpdateField,
}: ExportCostFormProps) => {
  const [isSectionOpen, setIsSectionOpen] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isInrTxn = txnCurrency.toUpperCase() === 'INR';

  const handleMonetaryChange = (
    key: ExportMonetaryKey,
    patch: Partial<MonetaryExpenseField>
  ) => {
    const current = costs[key];
    onUpdateField(key, { ...current, ...patch });
  };

  const renderExpenseRow = (item: { key: ExportMonetaryKey; label: string }) => {
    const field = costs[item.key];
    const activeCurr: ExpenseCurrencyType = isInrTxn ? 'INR' : field.currency;

    return (
      <div key={item.key} className="space-y-1">
        <label
          htmlFor={`export-${item.key}`}
          className="block text-[11px] font-semibold text-[#4B5565]"
        >
          {item.label}
        </label>
        <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] overflow-hidden transition-all">
          <input
            id={`export-${item.key}`}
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
                  onClick={() => handleMonetaryChange(item.key, { currency: 'INR' })}
                  className={`px-2 text-[10px] font-bold transition-colors ${
                    activeCurr === 'INR'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                INR
              </button>
              <button
                type="button"
                onClick={() => handleMonetaryChange(item.key, { currency: 'TXN' })}
                  className = {`px-2 text-[10px] font-bold transition-colors ${activeCurr === 'TXN'
                      ? 'bg-[#101827] text-[#D6B875]'
                      : 'text-[#5A6A80] hover:text-[#101827]'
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
          2. Cost & Revenue Details
        </span>
        <span className="text-[11px] text-[#5A6A80]">
          Product cost, freight, insurance & selling value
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
        {/* Primary Cost Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRIMARY_FIELDS.map(renderExpenseRow)}
        </div>

        {/* Expected Selling Value */}
        <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#D6B875]/45 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#101827]">
              Export Selling Value
            </span>
            <div className="inline-flex rounded-lg bg-white p-0.5 border border-[#E5E9F0]">
              <button
                type="button"
                onClick={() =>
                  onUpdateField('sellingPriceMode', 'total' as PricingInputMode)
                }
                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${costs.sellingPriceMode === 'total'
                  ? 'bg-[#101827] text-white'
                  : 'text-[#5A6A80]'
                  }`}
              >
                Total Invoice
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateField('sellingPriceMode', 'per_unit' as PricingInputMode)
                }
                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors ${costs.sellingPriceMode === 'per_unit'
                  ? 'bg-[#101827] text-white'
                  : 'text-[#5A6A80]'
                  }`}
              >
                Per {unit}
              </button>
            </div>
          </div>

          <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-white focus-within:border-[#D6B875] overflow-hidden">
            <input
              type="text"
              inputMode="decimal"
              value={costs.sellingPriceValue}
              onChange={(e) =>
                onUpdateField('sellingPriceValue', sanitizeTradeDecimal(e.target.value))
              }
              placeholder={
                costs.sellingPriceMode === 'per_unit'
                  ? `Price per ${unit}`
                  : 'Total invoice value'
              }
              aria-label="Export selling price value"
              className="flex-1 min-w-0 px-3 py-2 text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
            />
            {!isInrTxn ? (
              <div className="flex border-l border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() => onUpdateField('sellingPriceCurrency', 'TXN')}
                  className={`px-2.5 text-[11px] font-bold ${costs.sellingPriceCurrency === 'TXN'
                    ? 'bg-[#101827] text-[#D6B875]'
                    : 'text-[#5A6A80]'
                    }`}
                >
                  {txnCurrency}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateField('sellingPriceCurrency', 'INR')}
                  className={`px-2.5 text-[11px] font-bold ${costs.sellingPriceCurrency === 'INR'
                    ? 'bg-[#101827] text-[#D6B875]'
                    : 'text-[#5A6A80]'
                    }`}
                >
                  INR
                </button>
              </div>
            ) : (
              <span className="px-2.5 flex items-center text-[11px] font-bold bg-[#FAFBFD] border-l border-[#E5E9F0] text-[#5A6A80]">
                INR
              </span>
            )}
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
              {showAdvanced ? 'Hide' : 'Show'} Advanced Cost Fields (Packaging, Labour, Docs, Bank)
            </span>
          </button>

          {showAdvanced && (
            <div className="mt-3 pt-3 border-t border-[#F0F3F7] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADVANCED_FIELDS.map(renderExpenseRow)}
            </div>
          )}
        </div>
      </div>
    )}
  </div>
);
};
