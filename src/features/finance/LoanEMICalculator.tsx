import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import {
  calculateLoanEMI,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface LoanEMICalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const LoanEMICalculator = ({ currency, onSave }: LoanEMICalculatorProps) => {
  const [loanAmount, setLoanAmount] = useState('500000');
  const [annualRate, setAnnualRate] = useState('9.5');
  const [duration, setDuration] = useState('36');
  const [durationUnit, setDurationUnit] = useState<'months' | 'years'>('months');
  const [processingFee, setProcessingFee] = useState('2500');
  const [showSchedule, setShowSchedule] = useState(false);

  const result = useMemo(
    () =>
      calculateLoanEMI({
        loanAmount,
        annualRate,
        duration,
        durationUnit,
        processingFee,
      }),
    [annualRate, duration, durationUnit, loanAmount, processingFee]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'Loan EMI Calculator',
    currency,
    inputs: [
      { label: 'Loan Amount', value: formatFinanceCurrency(loanAmount || '0', currency) },
      { label: 'Tenure', value: `${result.tenureMonths} months` },
      { label: 'Processing Fee', value: formatFinanceCurrency(processingFee || '0', currency) },
    ],
    appliedRates: [{ label: 'Annual Interest Rate', value: `${annualRate || '0'}%` }],
    breakdown: [
      { label: 'Principal Share', value: `${result.principalPercent}%` },
      { label: 'Interest Share', value: `${result.interestPercent}%` },
      { label: 'Total Interest', value: formatFinanceCurrency(result.totalInterest, currency) },
      { label: 'Total Repayment (P + I)', value: formatFinanceCurrency(result.totalRepayment, currency) },
    ],
    finalResults: [
      { label: 'Monthly EMI', value: formatFinanceCurrency(result.monthlyEmi, currency) },
      { label: 'Total Loan Cost (Incl. Fee)', value: formatFinanceCurrency(result.totalLoanCost, currency) },
    ],
  };

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Loan EMI Calculator"
      subtitle="Monthly EMI, principal vs. interest split, zero-interest support, and full amortization schedule"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
            <div>
              <label htmlFor="emi-principal" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Loan Amount
              </label>
              <input
                id="emi-principal"
                type="text"
                inputMode="decimal"
                value={loanAmount}
                onChange={(e) => setLoanAmount(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="emi-rate" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Annual Interest Rate (%)
              </label>
              <input
                id="emi-rate"
                type="text"
                inputMode="decimal"
                value={annualRate}
                onChange={(e) => setAnnualRate(sanitizeFinanceInput(e.target.value))}
                placeholder="0 for zero-interest"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="emi-dur" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Loan Duration
              </label>
              <div className="flex gap-1.5">
                <input
                  id="emi-dur"
                  type="text"
                  inputMode="decimal"
                  value={duration}
                  onChange={(e) => setDuration(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
                <select
                  aria-label="Loan duration unit"
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value as 'months' | 'years')}
                  className="px-2.5 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827]"
                >
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="emi-fee" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Processing Fee (Optional)
              </label>
              <input
                id="emi-fee"
                type="text"
                inputMode="decimal"
                value={processingFee}
                onChange={(e) => setProcessingFee(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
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
                <div className="p-5 rounded-2xl bg-[#101827] text-white space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                    Monthly EMI ({result.tenureMonths} installments)
                  </span>
                  <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                    {formatFinanceCurrency(result.monthlyEmi, currency)}
                  </p>

                  {/* Principal vs Interest Bar */}
                  <div className="pt-2 space-y-1.5">
                    <div className="h-2.5 w-full rounded-full bg-[#192536] overflow-hidden flex">
                      <div
                        className="bg-[#10B981] h-full"
                        style={{ width: `${result.principalPercent}%` }}
                      />
                      <div
                        className="bg-[#D6B875] h-full"
                        style={{ width: `${result.interestPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-[#10B981]">
                        Principal ({result.principalPercent}%)
                      </span>
                      <span className="text-[#D6B875]">
                        Interest ({result.interestPercent}%)
                      </span>
                    </div>
                  </div>
                </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Total Interest
                      </span>
                      <span className="font-mono font-bold text-rose-600 mt-0.5 block">
                        {formatFinanceCurrency(result.totalInterest, currency)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Total Repayment
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {formatFinanceCurrency(result.totalRepayment, currency)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Total Cost (+Fee)
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {formatFinanceCurrency(result.totalLoanCost, currency)}
                      </span>
                    </div>
                  </div>
                </>
            )}
              </div>
          </div>

          {/* Amortization Schedule Toggle */}
          {result.valid && result.schedule.length > 0 && (
            <div className="rounded-2xl border border-[#E5E9F0] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSchedule((prev) => !prev)}
                className="w-full px-4 py-3 bg-[#FAFBFD] hover:bg-[#F5F7FA] flex items-center justify-between text-xs font-bold text-[#101827]"
              >
                <span>Monthly Amortization Schedule ({result.schedule.length} Months)</span>
                {showSchedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showSchedule && (
                <div className="max-h-72 overflow-auto border-t border-[#E5E9F0]">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead className="sticky top-0 bg-[#101827] text-white text-[10px] uppercase">
                      <tr>
                        <th className="py-2.5 px-3">Mo</th>
                        <th className="py-2.5 px-3 text-right">Opening</th>
                        <th className="py-2.5 px-3 text-right">EMI</th>
                        <th className="py-2.5 px-3 text-right">Principal</th>
                        <th className="py-2.5 px-3 text-right">Interest</th>
                        <th className="py-2.5 px-3 text-right">Closing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F3F7] bg-white">
                      {result.schedule.map((row) => (
                        <tr key={row.month} className="hover:bg-[#FAFBFD]">
                          <td className="py-2 px-3 font-bold">{row.month}</td>
                          <td className="py-2 px-3 text-right">{row.openingBalance}</td>
                          <td className="py-2 px-3 text-right font-bold">{row.emi}</td>
                          <td className="py-2 px-3 text-right text-[#10B981]">{row.principalPaid}</td>
                          <td className="py-2 px-3 text-right text-rose-600">{row.interestPaid}</td>
                          <td className="py-2 px-3 text-right">{row.closingBalance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <FinanceReport
            payload={reportPayload}
            canSave={result.valid}
            onSave={() =>
              onSave(
                'Loan EMI Calculation',
                `${formatFinanceCurrency(result.principal, currency)} @ ${annualRate}% for ${result.tenureMonths} mos`,
                `EMI: ${formatFinanceCurrency(result.monthlyEmi, currency)} • Total: ${formatFinanceCurrency(result.totalLoanCost, currency)}`,
                reportPayload
              )
            }
          />
        </div>
    </Card>
  );
};
