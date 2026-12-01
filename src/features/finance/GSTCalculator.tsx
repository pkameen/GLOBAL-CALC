import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { GST_STANDARD_RATES } from './financeConstants';
import {
  calculateGST,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload, GstMode, GstTaxType } from './financeTypes';

interface GSTCalculatorProps {
  currency: string;
  defaultMode?: GstMode;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const GSTCalculator = ({
  currency,
  defaultMode = 'add',
  onSave,
}: GSTCalculatorProps) => {
  const [amount, setAmount] = useState('10000');
  const [ratePercent, setRatePercent] = useState('18');
  const [isCustomRate, setIsCustomRate] = useState(false);
  const [mode, setMode] = useState<GstMode>(defaultMode);
  const [taxType, setTaxType] = useState<GstTaxType>('intra');
  const [showDetails, setShowDetails] = useState(false);

  const result = useMemo(
    () => calculateGST({ amount, ratePercent, mode, taxType }),
    [amount, mode, ratePercent, taxType]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'GST Calculator',
    currency,
    inputs: [
      { label: 'Entered Amount', value: formatFinanceCurrency(amount || '0', currency) },
      { label: 'Calculation Mode', value: mode === 'add' ? 'Add GST (Exclusive)' : mode === 'remove' ? 'Remove GST (Inclusive)' : 'GST Breakdown' },
    ],
    appliedRates: [
      { label: 'User-Selected GST Rate', value: `${ratePercent || '0'}%` },
      { label: 'Tax Regime', value: taxType === 'intra' ? 'Intra-State (CGST + SGST)' : 'Inter-State (IGST)' },
    ],
    breakdown: [
      { label: 'Amount Before GST', value: formatFinanceCurrency(result.amountBeforeGst, currency) },
      { label: 'CGST', value: formatFinanceCurrency(result.cgst, currency) },
      { label: 'SGST', value: formatFinanceCurrency(result.sgst, currency) },
      { label: 'IGST', value: formatFinanceCurrency(result.igst, currency) },
      { label: 'Total GST', value: formatFinanceCurrency(result.totalGst, currency) },
    ],
    finalResults: [
      { label: 'Final Amount Including GST', value: formatFinanceCurrency(result.finalAmountIncludingGst, currency) },
    ],
  };

  return (
    <Card
      title="GST Calculator"
      subtitle="Add GST, Remove GST, or inspect CGST / SGST / IGST tax breakdown"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Inputs */}
          <div className="lg:col-span-6 space-y-4">
            {/* Mode Selection */}
            <div>
              <span className="block text-xs font-semibold text-[#4B5565] mb-1.5">
                GST Calculation Mode
              </span>
              <div className="grid grid-cols-3 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
                {(
                  [
                    { id: 'add', label: 'Add GST' },
                    { id: 'remove', label: 'Remove GST' },
                    { id: 'breakdown', label: 'GST Breakdown' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${mode === m.id
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                      }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="gst-amount" className="block text-xs font-semibold text-[#4B5565] mb-1">
                {mode === 'add' ? 'Original Amount (Excluding GST)' : 'Invoice Amount (Including GST)'}
              </label>
              <input
                id="gst-amount"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(sanitizeFinanceInput(e.target.value))}
                placeholder="10000"
                className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-lg font-extrabold font-mono text-[#101827] focus:outline-none"
              />
            </div>

            {/* GST Rate Slabs + Custom */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#4B5565]">
                GST Rate (% — User Selected)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {GST_STANDARD_RATES.map((rate) => {
                  const active = !isCustomRate && ratePercent === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setIsCustomRate(false);
                        setRatePercent(rate);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${active
                        ? 'bg-[#101827] text-[#D6B875] border-[#D6B875]'
                        : 'bg-white text-[#4B5565] border-[#E5E9F0] hover:border-[#D6B875]'
                        }`}
                    >
                      {rate}%
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setIsCustomRate(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${isCustomRate
                    ? 'bg-[#101827] text-[#D6B875] border-[#D6B875]'
                    : 'bg-white text-[#4B5565] border-[#E5E9F0] hover:border-[#D6B875]'
                    }`}
                >
                  Custom Rate
                </button>
              </div>

              {isCustomRate && (
                <div className="flex items-center rounded-xl border border-[#D6B875] bg-white px-3 py-2">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={ratePercent}
                    onChange={(e) => setRatePercent(sanitizeFinanceInput(e.target.value))}
                    placeholder="Enter custom GST %"
                    aria-label="Custom GST rate percentage"
                    className="flex-1 min-w-0 text-sm font-bold font-mono text-[#101827] focus:outline-none"
                  />
                  <span className="text-xs font-bold text-[#5A6A80]">%</span>
                </div>
              )}
            </div>

            {/* Intra-State vs Inter-State */}
            <div>
              <span className="block text-xs font-semibold text-[#4B5565] mb-1.5">
                Tax Supply Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTaxType('intra')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${taxType === 'intra'
                    ? 'bg-[#101827] text-white border-[#D6B875]'
                    : 'bg-[#FAFBFD] text-[#5A6A80] border-[#E5E9F0]'
                    }`}
                >
                  Intra-State (CGST + SGST)
                </button>
                <button
                  type="button"
                  onClick={() => setTaxType('inter')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${taxType === 'inter'
                    ? 'bg-[#101827] text-white border-[#D6B875]'
                    : 'bg-[#FAFBFD] text-[#5A6A80] border-[#E5E9F0]'
                    }`}
                >
                  Inter-State (IGST)
                </button>
              </div>
            </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
                >
                  {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{showDetails ? 'Hide' : 'Show'} Rate & Tax Note</span>
                </button>
                {showDetails && (
                  <p className="mt-2 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-950">
                    GST rates are user-selected. Verify applicable HSN/SAC tax classification with official GST notifications.
                  </p>
                )}
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-6 space-y-4">
              {!result.valid ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                  {result.error}
                </div>
              ) : (
                <>
                  <div className="p-5 rounded-2xl bg-[#101827] text-white space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                      {mode === 'add'
                        ? 'Final Amount Including GST'
                        : 'Amount Before GST (Taxable Base)'}
                    </span>
                    <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                      {formatFinanceCurrency(
                        mode === 'add'
                          ? result.finalAmountIncludingGst
                          : result.amountBeforeGst,
                        currency
                      )}
                    </p>
                    <p className="text-xs text-[#10B981] font-mono font-semibold">
                      Total GST ({result.ratePercent}%):{' '}
                      {formatFinanceCurrency(result.totalGst, currency)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E5E9F0] bg-[#FAFBFD] divide-y divide-[#E5E9F0] text-xs">
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-[#5A6A80]">Original Input Amount</span>
                      <span className="font-mono font-bold text-[#101827]">
                        {formatFinanceCurrency(result.originalAmount, currency)}
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-[#5A6A80]">Amount Before GST</span>
                      <span className="font-mono font-bold text-[#101827]">
                        {formatFinanceCurrency(result.amountBeforeGst, currency)}
                      </span>
                    </div>
                    {taxType === 'intra' ? (
                      <>
                        <div className="px-4 py-2.5 flex justify-between">
                          <span className="text-[#5A6A80]">
                            CGST ({(Number(result.ratePercent) / 2).toFixed(2).replace(/\.00$/, '')}%)
                          </span>
                          <span className="font-mono font-semibold text-[#101827]">
                            {formatFinanceCurrency(result.cgst, currency)}
                          </span>
                        </div>
                        <div className="px-4 py-2.5 flex justify-between">
                          <span className="text-[#5A6A80]">
                            SGST ({(Number(result.ratePercent) / 2).toFixed(2).replace(/\.00$/, '')}%)
                          </span>
                          <span className="font-mono font-semibold text-[#101827]">
                            {formatFinanceCurrency(result.sgst, currency)}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="px-4 py-2.5 flex justify-between">
                        <span className="text-[#5A6A80]">IGST ({result.ratePercent}%)</span>
                        <span className="font-mono font-semibold text-[#101827]">
                          {formatFinanceCurrency(result.igst, currency)}
                        </span>
                      </div>
                    )}
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="font-semibold text-[#101827]">Total GST</span>
                      <span className="font-mono font-extrabold text-[#10B981]">
                        {formatFinanceCurrency(result.totalGst, currency)}
                      </span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between bg-white rounded-b-2xl">
                      <span className="font-bold text-[#101827]">
                        Final Amount Including GST
                      </span>
                      <span className="font-mono font-extrabold text-[#101827]">
                        {formatFinanceCurrency(result.finalAmountIncludingGst, currency)}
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
                `GST (${mode.toUpperCase()} @ ${result.ratePercent}%)`,
                `${formatFinanceCurrency(result.originalAmount, currency)} (${taxType === 'intra' ? 'CGST+SGST' : 'IGST'})`,
                `Total: ${formatFinanceCurrency(result.finalAmountIncludingGst, currency)} (GST: ${formatFinanceCurrency(result.totalGst, currency)})`,
                reportPayload
              )
            }
          />
        </div>
    </Card>
  );
};
