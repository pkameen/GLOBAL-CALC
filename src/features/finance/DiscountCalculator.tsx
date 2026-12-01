import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  calculateDiscount,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface DiscountCalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const DiscountCalculator = ({ currency, onSave }: DiscountCalculatorProps) => {
  const [originalPrice, setOriginalPrice] = useState('5000');
  const [mode, setMode] = useState<'percentage' | 'fixed' | 'successive'>('successive');
  const [discountPercentages, setDiscountPercentages] = useState<string[]>(['20', '10']);
  const [fixedDiscountAmount, setFixedDiscountAmount] = useState('500');
  const [additionalFixedDiscount, setAdditionalFixedDiscount] = useState('0');

  const result = useMemo(
    () =>
      calculateDiscount({
        originalPrice,
        mode,
        discountPercentages,
        fixedDiscountAmount,
        additionalFixedDiscount,
      }),
    [additionalFixedDiscount, discountPercentages, fixedDiscountAmount, mode, originalPrice]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'Discount Calculator',
    currency,
    inputs: [
      { label: 'Original Price', value: formatFinanceCurrency(originalPrice || '0', currency) },
      { label: 'Discount Mode', value: mode },
    ],
    appliedRates: [
      { label: 'Effective Combined Discount', value: `${result.effectiveDiscountPercent}%` },
    ],
    breakdown: result.stepBreakdown.map((s) => ({
      label: `${s.label} (−${formatFinanceCurrency(s.discountAmt, currency)})`,
      value: formatFinanceCurrency(s.priceAfter, currency),
    })),
    finalResults: [
      { label: 'Total Discount Saved', value: formatFinanceCurrency(result.discountAmount, currency) },
      { label: 'Final Price', value: formatFinanceCurrency(result.finalPrice, currency) },
    ],
  };

  return (
    <Card
      title="Discount Calculator"
      subtitle="Percentage, fixed amount, and compound successive discounts (never naively summed)"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-3 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              {(
                [
                  { id: 'percentage', label: 'Percentage %' },
                  { id: 'fixed', label: 'Fixed Amount' },
                  { id: 'successive', label: 'Successive' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    mode === m.id
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="disc-price" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Original Price
              </label>
              <input
                id="disc-price"
                type="text"
                inputMode="decimal"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(sanitizeFinanceInput(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
              />
            </div>

            {mode === 'fixed' ? (
              <div>
                <label htmlFor="disc-fixed" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Fixed Discount Amount
                </label>
                <input
                  id="disc-fixed"
                  type="text"
                  inputMode="decimal"
                  value={fixedDiscountAmount}
                  onChange={(e) => setFixedDiscountAmount(sanitizeFinanceInput(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
                />
              </div>
            ) : mode === 'percentage' ? (
              <div>
                <label htmlFor="disc-pct1" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Discount Percentage (%)
                </label>
                <input
                  id="disc-pct1"
                  type="text"
                  inputMode="decimal"
                  value={discountPercentages[0] || ''}
                  onChange={(e) =>
                    setDiscountPercentages([sanitizeFinanceInput(e.target.value), ...discountPercentages.slice(1)])
                  }
                  className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#4B5565]">
                    Successive Discounts (% applied sequentially)
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setDiscountPercentages((prev) => [...prev, '5'])}
                    icon={<Plus className="w-3 h-3" />}
                  >
                    Add Discount
                  </Button>
                </div>
                {discountPercentages.map((pct, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#5A6A80] w-20">
                      Step #{idx + 1}
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={pct}
                      onChange={(e) => {
                        const val = sanitizeFinanceInput(e.target.value);
                        setDiscountPercentages((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      className="flex-1 px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none focus:border-[#D6B875]"
                    />
                    <span className="text-xs font-bold text-[#5A6A80]">%</span>
                    {discountPercentages.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDiscountPercentages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 text-[#8392A7] hover:text-rose-600"
                        aria-label={`Remove discount ${idx + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div>
              <label htmlFor="disc-extra" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Additional Flat Coupon / Rebate (Optional)
              </label>
              <input
                id="disc-extra"
                type="text"
                inputMode="decimal"
                value={additionalFixedDiscount}
                onChange={(e) => setAdditionalFixedDiscount(sanitizeFinanceInput(e.target.value))}
                className="w-full px-3.5 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none focus:border-[#D6B875]"
              />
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
                    Final Discounted Price
                  </span>
                  <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                    {formatFinanceCurrency(result.finalPrice, currency)}
                  </p>
                  <p className="text-xs text-[#10B981] font-mono font-semibold">
                    You Save: {formatFinanceCurrency(result.discountAmount, currency)} (
                    {result.effectiveDiscountPercent}% effective discount)
                  </p>
                </div>

                {result.stepBreakdown.length > 0 && (
                  <div className="rounded-2xl border border-[#E5E9F0] bg-[#FAFBFD] divide-y divide-[#E5E9F0] text-xs">
                    {result.stepBreakdown.map((step, i) => (
                      <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[#101827] block">{step.label}</span>
                          <span className="text-[11px] text-rose-600 font-mono">
                            −{formatFinanceCurrency(step.discountAmt, currency)}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-[#101827]">
                          {formatFinanceCurrency(step.priceAfter, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <FinanceReport
          payload={reportPayload}
          canSave={result.valid}
          onSave={() =>
            onSave(
              `Discount (${mode})`,
              `${formatFinanceCurrency(result.originalPrice, currency)} (${result.effectiveDiscountPercent}% off)`,
              `Final: ${formatFinanceCurrency(result.finalPrice, currency)}`,
              reportPayload
            )
          }
        />
      </div>
    </Card>
  );
};
