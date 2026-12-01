import { useState, useMemo } from 'react';
import { Card } from '../../components/common/Card';
import {
  calculateCommission,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface CommissionCalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const CommissionCalculator = ({
  currency,
  onSave,
}: CommissionCalculatorProps) => {
  const [model, setModel] = useState<'percentage' | 'fixed' | 'hybrid'>('percentage');
  const [totalSales, setTotalSales] = useState('250000');
  const [commissionPercent, setCommissionPercent] = useState('5');
  const [fixedCommissionPerSale, setFixedCommissionPerSale] = useState('500');
  const [numberOfSales, setNumberOfSales] = useState('10');
  const [bonus, setBonus] = useState('2500');

  const result = useMemo(
    () =>
      calculateCommission({
        model,
        totalSales,
        commissionPercent,
        fixedCommissionPerSale,
        numberOfSales,
        bonus,
      }),
    [bonus, commissionPercent, fixedCommissionPerSale, model, numberOfSales, totalSales]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'Commission Calculator',
    currency,
    inputs: [
      { label: 'Total Sales', value: formatFinanceCurrency(totalSales || '0', currency) },
      { label: 'Number of Sales', value: numberOfSales || '0' },
      { label: 'Additional Bonus', value: formatFinanceCurrency(bonus || '0', currency) },
    ],
    appliedRates: [
      { label: 'Commission Model', value: model },
      { label: 'Commission %', value: `${commissionPercent || '0'}%` },
      { label: 'Fixed Commission / Sale', value: formatFinanceCurrency(fixedCommissionPerSale || '0', currency) },
    ],
    breakdown: [
      { label: 'Base Commission Amount', value: formatFinanceCurrency(result.commissionAmount, currency) },
      { label: 'Bonus', value: formatFinanceCurrency(result.bonusAmount, currency) },
      { label: 'Commission Per Sale', value: formatFinanceCurrency(result.commissionPerSale, currency) },
    ],
    finalResults: [
      { label: 'Total Earnings', value: formatFinanceCurrency(result.totalEarnings, currency) },
      { label: 'Effective Commission %', value: `${result.effectiveCommissionPercent}%` },
    ],
  };

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Commission Calculator"
      subtitle="Calculate percentage-based, fixed, or hybrid sales commissions with optional bonuses"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-3 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              {(
                [
                  { id: 'percentage', label: 'Percentage' },
                  { id: 'fixed', label: 'Fixed / Sale' },
                  { id: 'hybrid', label: 'Combined' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModel(m.id)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    model === m.id
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="comm-sales" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Total Sales Value
                </label>
                <input
                  id="comm-sales"
                  type="text"
                  inputMode="decimal"
                  value={totalSales}
                  onChange={(e) => setTotalSales(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="comm-count" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Number of Sales
                </label>
                <input
                  id="comm-count"
                  type="text"
                  inputMode="decimal"
                  value={numberOfSales}
                  onChange={(e) => setNumberOfSales(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>

              {model !== 'fixed' && (
                <div>
                  <label htmlFor="comm-pct" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Commission Rate (%)
                  </label>
                  <input
                    id="comm-pct"
                    type="text"
                    inputMode="decimal"
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(sanitizeFinanceInput(e.target.value))}
                    className={inputClass}
                  />
                </div>
              )}

              {model !== 'percentage' && (
                <div>
                  <label htmlFor="comm-fixed" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Fixed Commission / Sale
                  </label>
                  <input
                    id="comm-fixed"
                    type="text"
                    inputMode="decimal"
                    value={fixedCommissionPerSale}
                    onChange={(e) => setFixedCommissionPerSale(sanitizeFinanceInput(e.target.value))}
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label htmlFor="comm-bonus" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Additional Bonus (Optional)
                </label>
                <input
                  id="comm-bonus"
                  type="text"
                  inputMode="decimal"
                  value={bonus}
                  onChange={(e) => setBonus(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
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
                    Total Earnings (Commission + Bonus)
                  </span>
                  <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                    {formatFinanceCurrency(result.totalEarnings, currency)}
                  </p>
                  <p className="text-xs text-[#10B981] font-mono font-semibold">
                    Effective Commission Rate: {result.effectiveCommissionPercent}%
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Commission Amount
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.commissionAmount, currency)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Commission Per Sale
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.commissionPerSale, currency)}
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
              `Commission (${model})`,
              `Sales ${formatFinanceCurrency(result.totalSales, currency)} (${numberOfSales} deals)`,
              `Earnings: ${formatFinanceCurrency(result.totalEarnings, currency)} (${result.effectiveCommissionPercent}%)`,
              reportPayload
            )
          }
        />
      </div>
    </Card>
  );
};
