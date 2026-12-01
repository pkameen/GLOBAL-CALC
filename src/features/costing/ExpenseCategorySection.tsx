import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { formatTradeAmount, sanitizeTradeDecimal } from '../trade/tradeCalculations';
import type { CostingCurrencyChoice, CostingExpenseItem } from './exportCostingTypes';

interface ExpenseCategorySectionProps {
  title: string;
  items: CostingExpenseItem[];
  totalBase: string;
  totalInvoice: string;
  baseCurrency: string;
  invoiceCurrency: string;
  defaultOpen?: boolean;
  autoPurchaseBaseHint?: string;
  onUpdateItem: (
    key: string,
    patch: Partial<Pick<CostingExpenseItem, 'amount' | 'currency'>>
  ) => void;
}

export const ExpenseCategorySection = ({
  title,
  items,
  totalBase,
  totalInvoice,
  baseCurrency,
  invoiceCurrency,
  defaultOpen = true,
  autoPurchaseBaseHint,
  onUpdateItem,
}: ExpenseCategorySectionProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const sameCurrency = baseCurrency.toUpperCase() === invoiceCurrency.toUpperCase();

  return (
    <div className="rounded-2xl border border-[#E5E9F0] bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-4 py-3.5 bg-[#FAFBFD] hover:bg-[#F5F7FA] flex flex-wrap items-center justify-between gap-2 text-left transition-colors"
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
          )}
          <span className="text-xs sm:text-sm font-extrabold text-[#101827]">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="font-bold text-[#101827]">
            {formatTradeAmount(totalBase, baseCurrency)} {baseCurrency}
          </span>
          {!sameCurrency && (
            <span className="text-[#5A6A80]">
              ({formatTradeAmount(totalInvoice, invoiceCurrency)} {invoiceCurrency})
            </span>
          )}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 border-t border-[#F0F3F7] grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.map((item) => {
            const activeCurr: CostingCurrencyChoice = sameCurrency
              ? 'BASE'
              : item.currency;
            const showProductAutoHint =
              item.key === 'product_purchase' &&
              autoPurchaseBaseHint &&
              autoPurchaseBaseHint !== '0' &&
              !item.amount;

            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label
                    htmlFor={`exp-${item.key}`}
                    className="block text-[11px] font-semibold text-[#4B5565]"
                  >
                    {item.label}
                  </label>
                  {showProductAutoHint && (
                    <span className="text-[10px] font-semibold text-[#10B981]">
                      Auto: {formatTradeAmount(autoPurchaseBaseHint, baseCurrency)}
                    </span>
                  )}
                </div>

                <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] overflow-hidden transition-all">
                  <input
                    id={`exp-${item.key}`}
                    type="text"
                    inputMode="decimal"
                    value={item.amount}
                    onChange={(e) =>
                      onUpdateItem(item.key, {
                        amount: sanitizeTradeDecimal(e.target.value),
                      })
                    }
                    placeholder={
                      showProductAutoHint
                        ? `Auto (${autoPurchaseBaseHint})`
                        : '0.00'
                    }
                    className="flex-1 min-w-0 px-3 py-2 bg-transparent text-xs sm:text-sm font-bold font-mono text-[#101827] focus:outline-none"
                  />

                  {!sameCurrency ? (
                    <div className="flex border-l border-[#E5E9F0] bg-white shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.key, { currency: 'BASE' })}
                        className={`px-2.5 text-[10px] font-bold transition-colors ${
                          activeCurr === 'BASE'
                            ? 'bg-[#101827] text-[#D6B875]'
                            : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                      >
                        {baseCurrency}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.key, { currency: 'INVOICE' })}
                        className={`px-2.5 text-[10px] font-bold transition-colors ${
                          activeCurr === 'INVOICE'
                            ? 'bg-[#101827] text-[#D6B875]'
                            : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                      >
                        {invoiceCurrency}
                      </button>
                    </div>
                  ) : (
                    <span className="px-2.5 flex items-center text-[10px] font-bold bg-[#FAFBFD] border-l border-[#E5E9F0] text-[#5A6A80]">
                      {baseCurrency}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
