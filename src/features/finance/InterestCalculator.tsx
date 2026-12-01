import { useState, useMemo } from 'react';
import { Card } from '../../components/common/Card';
import { COMPOUNDING_OPTIONS } from './financeConstants';
import {
  calculateCompoundInterestExact,
  calculateSimpleInterest,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type {
  CompoundFrequency,
  DurationUnit,
  FinanceReportPayload,
} from './financeTypes';

interface InterestCalculatorProps {
  currency: string;
  initialMode?: 'simple' | 'compound';
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

  export const InterestCalculator = ({
    currency,
    initialMode = 'compound',
    onSave,
  }: InterestCalculatorProps) => {
    const [mode, setMode] = useState<'simple' | 'compound'>(initialMode);
    const [principal, setPrincipal] = useState('100000');
    const [annualRate, setAnnualRate] = useState('8.5');
    const [duration, setDuration] = useState('5');
    const [durationUnit, setDurationUnit] = useState<DurationUnit>('years');
    const [frequency, setFrequency] = useState<CompoundFrequency>('12');

    const result = useMemo(() => {
      if (mode === 'simple') {
        return calculateSimpleInterest({
          principal,
          annualRate,
          duration,
          durationUnit,
        });
      }
      return calculateCompoundInterestExact({
        principal,
        annualRate,
        frequency,
        duration,
        durationUnit: durationUnit === 'days' ? 'years' : durationUnit,
      });
    }, [annualRate, duration, durationUnit, frequency, mode, principal]);

    const reportPayload: FinanceReportPayload = {
      calculatorType: mode === 'simple' ? 'Simple Interest Calculator' : 'Compound Interest Calculator',
      currency,
      inputs: [
        { label: 'Principal', value: formatFinanceCurrency(principal || '0', currency) },
        { label: 'Duration', value: `${duration || '0'} ${durationUnit}` },
      ],
      appliedRates: [
        { label: 'Annual Interest Rate', value: `${annualRate || '0'}%` },
        ...(mode === 'compound'
          ? [
            {
              label: 'Compounding Frequency',
              value: COMPOUNDING_OPTIONS.find((c) => c.value === frequency)?.label || frequency,
            },
          ]
          : []),
      ],
      breakdown: [
        { label: 'Formula', value: result.formulaText },
        { label: 'Effective Return Over Period', value: `${result.effectiveRatePercent}%` },
      ],
      finalResults: [
        { label: 'Interest Earned', value: formatFinanceCurrency(result.interestEarned, currency) },
        { label: 'Final / Total Amount', value: formatFinanceCurrency(result.totalAmount, currency) },
      ],
    };

    const inputClass =
      'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

    return (
      <Card
        title="Interest Calculator (Simple & Compound)"
        subtitle="Calculate exact interest accumulation with Daily, Monthly, Quarterly, Half-Yearly, or Yearly compounding"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() => setMode('simple')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'simple'
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
                >
                  A. Simple Interest
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('compound');
                    if (durationUnit === 'days') setDurationUnit('years');
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${mode === 'compound'
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
                >
                  B. Compound Interest
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="int-principal" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Principal Amount
                  </label>
                  <input
                    id="int-principal"
                    type="text"
                    inputMode="decimal"
                    value={principal}
                    onChange={(e) => setPrincipal(sanitizeFinanceInput(e.target.value))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="int-rate" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Annual Interest Rate (%)
                  </label>
                  <input
                    id="int-rate"
                    type="text"
                    inputMode="decimal"
                    value={annualRate}
                    onChange={(e) => setAnnualRate(sanitizeFinanceInput(e.target.value))}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="int-dur" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Duration
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="int-dur"
                      type="text"
                      inputMode="decimal"
                      value={duration}
                      onChange={(e) => setDuration(sanitizeFinanceInput(e.target.value))}
                      className={inputClass}
                    />
                    <select
                      aria-label="Duration unit"
                      value={durationUnit}
                      onChange={(e) => setDurationUnit(e.target.value as DurationUnit)}
                      className="px-2.5 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827]"
                    >
                      <option value="years">Years</option>
                      <option value="months">Months</option>
                      {mode === 'simple' && <option value="days">Days</option>}
                    </select>
                  </div>
                </div>

                {mode === 'compound' && (
                  <div>
                    <label htmlFor="int-freq" className="block text-xs font-semibold text-[#4B5565] mb-1">
                      Compounding Frequency
                    </label>
                    <select
                      id="int-freq"
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value as CompoundFrequency)}
                      className="w-full px-3 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
                    >
                      {COMPOUNDING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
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
                      Final Maturity Amount
                    </span>
                    <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                      {formatFinanceCurrency(result.totalAmount, currency)}
                    </p>
                    <p className="text-xs text-[#10B981] font-mono font-semibold">
                      Interest Earned: +{formatFinanceCurrency(result.interestEarned, currency)} (
                      {result.effectiveRatePercent}% total growth)
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] text-xs space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                      Calculation Formula
                    </span>
                    <p className="font-mono text-[#101827] font-semibold break-all">
                      {result.formulaText}
                    </p>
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
                mode === 'simple' ? 'Simple Interest' : 'Compound Interest',
                `${formatFinanceCurrency(result.principal, currency)} @ ${annualRate}% for ${duration} ${durationUnit}`,
                `Final: ${formatFinanceCurrency(result.totalAmount, currency)} (Interest: ${formatFinanceCurrency(result.interestEarned, currency)})`,
                reportPayload
              )
            }
          />
        </div>
      </Card>
    );
  };
