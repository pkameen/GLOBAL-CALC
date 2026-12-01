import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import {
  calculateMarkupMode,
  calculateProfitMarginMode,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface ProfitMarginCalculatorProps {
  currency: string;
  initialMode?: 'margin' | 'markup';
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const ProfitMarginCalculator = ({
  currency,
  initialMode = 'margin',
  onSave,
}: ProfitMarginCalculatorProps) => {
  const [mode, setMode] = useState<'margin' | 'markup'>(initialMode);
  const [showFormula, setShowFormula] = useState(false);
  const [costPrice, setCostPrice] = useState('1000');
  const [sellingPrice, setSellingPrice] = useState('1250');
  const [markupPercent, setMarkupPercent] = useState('25');

  const result = useMemo(
    () =>
      mode === 'margin'
        ? calculateProfitMarginMode({ costPrice, sellingPrice })
        : calculateMarkupMode({ costPrice, markupPercent }),
    [costPrice, markupPercent, mode, sellingPrice]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: mode === 'margin' ? 'Profit Margin Calculator' : 'Markup Calculator',
    currency,
    inputs: [
      { label: 'Cost Price', value: formatFinanceCurrency(costPrice || '0', currency) },
      mode === 'margin'
        ? { label: 'Selling Price', value: formatFinanceCurrency(sellingPrice || '0', currency) }
        : { label: 'Markup Percentage', value: `${markupPercent || '0'}%` },
    ],
    appliedRates: [
      { label: 'Profit Margin %', value: `${result.profitMarginPercent}%` },
      { label: 'Markup %', value: `${result.markupPercent}%` },
    ],
    breakdown: [
      { label: 'Revenue / Selling Price', value: formatFinanceCurrency(result.sellingPrice, currency) },
      { label: 'Profit / Markup Amount', value: formatFinanceCurrency(result.profitAmount, currency) },
    ],
    finalResults: [
      { label: 'Profit Margin', value: `${result.profitMarginPercent}%` },
      { label: 'Cost Markup', value: `${result.markupPercent}%` },
    ],
  };

  return (
    <Card
      title="Profit Margin & Markup Calculator"
      subtitle="Calculate true profit margin on revenue or cost-based markup pricing"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              <button
                type="button"
                onClick={() => setMode('margin')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'margin'
                    ? 'bg-[#101827] text-white shadow-xs'
                    : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
              >
                A. Profit Margin Mode
              </button>
              <button
                type="button"
                onClick={() => setMode('markup')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'markup'
                    ? 'bg-[#101827] text-white shadow-xs'
                    : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
              >
                B. Markup Mode
              </button>
            </div>

            <div>
              <label htmlFor="pm-cost" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Cost Price
              </label>
              <input
                id="pm-cost"
                type="text"
                inputMode="decimal"
                value={costPrice}
                onChange={(e) => setCostPrice(sanitizeFinanceInput(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
              />
            </div>

            {mode === 'margin' ? (
              <div>
                <label htmlFor="pm-sell" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Selling Price
                </label>
                <input
                  id="pm-sell"
                  type="text"
                  inputMode="decimal"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(sanitizeFinanceInput(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="pm-markup" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Markup Percentage (%)
                </label>
                <input
                  id="pm-markup"
                  type="text"
                  inputMode="decimal"
                  value={markupPercent}
                  onChange={(e) => setMarkupPercent(sanitizeFinanceInput(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
                />
              </div>
            )}

              <div>
                <button
                  type="button"
                  onClick={() => setShowFormula((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
                >
                  {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{showFormula ? 'Hide' : 'Show'} Formula Reference</span>
                </button>
                {showFormula && (
                  <div className="mt-2 p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-1 text-[11px] text-[#5A6A80]">
                    <p>
                      <strong className="text-[#101827]">Profit Margin</strong> = (Profit ÷ Selling Price) × 100
                    </p>
                    <p>
                      <strong className="text-[#101827]">Markup</strong> = (Profit ÷ Cost Price) × 100
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {!result.valid ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                  {result.error}
                </div>
              ) : (
                <>
                  <div className="p-5 rounded-2xl bg-[#101827] text-white space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                      {mode === 'margin' ? 'Profit Margin Percentage' : 'Calculated Selling Price'}
                    </span>
                    <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                      {mode === 'margin'
                        ? `${result.profitMarginPercent}%`
                        : formatFinanceCurrency(result.sellingPrice, currency)}
                    </p>
                    <p className="text-xs text-[#10B981] font-mono font-semibold">
                      {mode === 'margin'
                        ? `Profit: ${formatFinanceCurrency(result.profitAmount, currency)} (Markup: ${result.markupPercent}%)`
                        : `Markup Amount: ${formatFinanceCurrency(result.profitAmount, currency)} (Margin: ${result.profitMarginPercent}%)`}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        {mode === 'margin' ? 'Profit Amount' : 'Markup Amount'}
                      </span>
                      <span className="font-mono font-bold text-[#10B981] mt-0.5 block">
                        {formatFinanceCurrency(result.profitAmount, currency)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Revenue (Selling Price)
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {formatFinanceCurrency(result.revenue, currency)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Profit Margin %
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {result.profitMarginPercent}%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Markup %
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {result.markupPercent}%
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <FinanceReport
            payload={reportPayload}
            canSave={result.valid}
            onSave={() =>
              onSave(
                mode === 'margin' ? 'Profit Margin Calculation' : 'Markup Calculation',
                `Cost ${formatFinanceCurrency(result.costPrice, currency)} → Sell ${formatFinanceCurrency(result.sellingPrice, currency)}`,
                `Margin ${result.profitMarginPercent}% • Markup ${result.markupPercent}%`,
                reportPayload
              )
            }
          />
        </div>
    </Card>
  );
};
