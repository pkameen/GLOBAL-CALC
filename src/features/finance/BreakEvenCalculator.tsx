import { useState, useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import {
  calculateBreakEven,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface BreakEvenCalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const BreakEvenCalculator = ({
  currency,
  onSave,
}: BreakEvenCalculatorProps) => {
  const [fixedCosts, setFixedCosts] = useState('120000');
  const [variableCostPerUnit, setVariableCostPerUnit] = useState('45');
  const [sellingPricePerUnit, setSellingPricePerUnit] = useState('85');
  const [targetSalesUnits, setTargetSalesUnits] = useState('4000');

  const result = useMemo(
    () =>
      calculateBreakEven({
        fixedCosts,
        variableCostPerUnit,
        sellingPricePerUnit,
        targetSalesUnits,
      }),
    [fixedCosts, sellingPricePerUnit, targetSalesUnits, variableCostPerUnit]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'Break-even Calculator',
    currency,
    inputs: [
      { label: 'Fixed Costs', value: formatFinanceCurrency(fixedCosts || '0', currency) },
      { label: 'Variable Cost / Unit', value: formatFinanceCurrency(variableCostPerUnit || '0', currency) },
      { label: 'Selling Price / Unit', value: formatFinanceCurrency(sellingPricePerUnit || '0', currency) },
      { label: 'Target Sales Units', value: targetSalesUnits || '0' },
    ],
    appliedRates: [
      { label: 'Contribution Margin %', value: `${result.contributionMarginPercent}%` },
    ],
    breakdown: [
      { label: 'Contribution Per Unit', value: formatFinanceCurrency(result.contributionPerUnit, currency) },
      { label: 'Break-even Revenue', value: result.valid ? formatFinanceCurrency(result.breakEvenRevenue, currency) : 'N/A' },
      { label: 'Expected Profit at Target Sales', value: formatFinanceCurrency(result.expectedProfitAtTarget, currency) },
    ],
    finalResults: [
      { label: 'Break-even Quantity', value: `${result.breakEvenUnits} units` },
      { label: 'Margin of Safety', value: `${result.marginOfSafetyUnits} units (${result.marginOfSafetyPercent}%)` },
    ],
  };

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Break-even Calculator"
      subtitle="Determine contribution margin, break-even volume, revenue, and margin of safety"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
            <div>
              <label htmlFor="be-fixed" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Total Fixed Costs
              </label>
              <input
                id="be-fixed"
                type="text"
                inputMode="decimal"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="be-var" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Variable Cost Per Unit
              </label>
              <input
                id="be-var"
                type="text"
                inputMode="decimal"
                value={variableCostPerUnit}
                onChange={(e) => setVariableCostPerUnit(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="be-sell" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Selling Price Per Unit
              </label>
              <input
                id="be-sell"
                type="text"
                inputMode="decimal"
                value={sellingPricePerUnit}
                onChange={(e) => setSellingPricePerUnit(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="be-target" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Target Sales Volume (Units)
              </label>
              <input
                id="be-target"
                type="text"
                inputMode="decimal"
                value={targetSalesUnits}
                onChange={(e) => setTargetSalesUnits(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {!result.valid ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-semibold">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{result.error}</span>
              </div>
            ) : (
              <>
                <div className="p-5 rounded-2xl bg-[#101827] text-white space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                    Break-even Quantity & Revenue
                  </span>
                  <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                    {result.breakEvenUnits} units
                  </p>
                  <p className="text-xs text-[#10B981] font-mono font-semibold">
                    Break-even Revenue: {formatFinanceCurrency(result.breakEvenRevenue, currency)}
                  </p>
                </div>

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 text-xs tabular-nums">
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Contribution / Unit ({result.contributionMarginPercent}%)
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.contributionPerUnit, currency)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Profit @ Target Sales
                    </span>
                    <span
                      className={`font-mono font-bold mt-0.5 block ${
                        result.expectedProfitAtTarget.startsWith('-')
                          ? 'text-rose-600'
                          : 'text-[#10B981]'
                      }`}
                    >
                      {formatFinanceCurrency(result.expectedProfitAtTarget, currency)}
                    </span>
                  </div>
                  <div className="min-[360px]:col-span-2 p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-wrap justify-between items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7]">
                      Margin of Safety
                    </span>
                    <span className="font-mono font-bold text-[#101827]">
                      {result.marginOfSafetyUnits} units ({result.marginOfSafetyPercent}%)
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
              'Break-even Analysis',
              `Fixed ${formatFinanceCurrency(fixedCosts || '0', currency)} • Contrib ${formatFinanceCurrency(result.contributionPerUnit, currency)}/unit`,
              `Break-even: ${result.breakEvenUnits} units (${formatFinanceCurrency(result.breakEvenRevenue, currency)})`,
              reportPayload
            )
          }
        />
      </div>
    </Card>
  );
};
