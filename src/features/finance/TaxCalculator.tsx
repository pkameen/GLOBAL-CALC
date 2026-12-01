import { useState, useMemo } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TAX_CONFIG_PRESETS } from './financeConstants';
import {
  calculateGeneralTax,
  calculateSlabTax,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload, TaxSlabItem } from './financeTypes';

interface TaxCalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const TaxCalculator = ({ currency, onSave }: TaxCalculatorProps) => {
  const [estimatorMode, setEstimatorMode] = useState<'general' | 'slab'>('general');
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  // General Configurable Tax Estimator
  const [taxableAmount, setTaxableAmount] = useState('50000');
  const [taxPercent, setTaxPercent] = useState('10');
  const [taxLabel, setTaxLabel] = useState('VAT / Sales Tax');
  const [taxInclusivity, setTaxInclusivity] = useState<'exclusive' | 'inclusive'>('exclusive');

  // Progressive Slab Modeler
  const [selectedPresetId, setSelectedPresetId] = useState('custom_manual');
  const [grossIncome, setGrossIncome] = useState('1500000');
  const [slabs, setSlabs] = useState<TaxSlabItem[]>(
    () => TAX_CONFIG_PRESETS[0].slabs
  );

  const selectedPreset = useMemo(
    () => TAX_CONFIG_PRESETS.find((p) => p.id === selectedPresetId) || TAX_CONFIG_PRESETS[0],
    [selectedPresetId]
  );

  const generalResult = useMemo(
    () =>
      calculateGeneralTax({
        amount: taxableAmount,
        taxPercent,
        mode: taxInclusivity,
      }),
    [taxInclusivity, taxPercent, taxableAmount]
  );

  const slabResult = useMemo(
    () => calculateSlabTax({ grossIncome, slabs }),
    [grossIncome, slabs]
  );

  const handlePresetChange = (id: string) => {
    setSelectedPresetId(id);
    const preset = TAX_CONFIG_PRESETS.find((p) => p.id === id);
    if (preset) {
      setSlabs(JSON.parse(JSON.stringify(preset.slabs)) as TaxSlabItem[]);
    }
  };

  const reportPayload: FinanceReportPayload =
    estimatorMode === 'general'
      ? {
        calculatorType: `Tax Estimator (${taxLabel || 'Custom Tax'})`,
        currency,
        inputs: [
          { label: 'Entered Amount', value: formatFinanceCurrency(taxableAmount || '0', currency) },
          { label: 'Mode', value: taxInclusivity === 'exclusive' ? 'Tax Exclusive' : 'Tax Inclusive' },
        ],
        appliedRates: [
          { label: 'Tax Label', value: taxLabel || 'Custom Tax' },
          { label: 'Tax Rate %', value: `${generalResult.appliedRatePercent}%` },
        ],
        breakdown: [
          { label: 'Amount Excluding Tax', value: formatFinanceCurrency(generalResult.amountExcludingTax, currency) },
          { label: 'Tax Amount', value: formatFinanceCurrency(generalResult.taxAmount, currency) },
        ],
        finalResults: [
          { label: 'Total Including Tax', value: formatFinanceCurrency(generalResult.totalIncludingTax, currency) },
        ],
      }
      : {
        calculatorType: `Progressive Tax Modeler (${selectedPreset.country})`,
        currency,
        inputs: [
          { label: 'Gross Income', value: formatFinanceCurrency(grossIncome || '0', currency) },
          { label: 'Financial Year', value: selectedPreset.financialYear },
        ],
        appliedRates: [
          { label: 'Effective Tax Rate', value: `${slabResult.effectiveTaxRatePercent}%` },
        ],
        breakdown: slabResult.slabBreakdown.map((s) => ({
          label: `${s.rangeLabel} @ ${s.ratePercent}%`,
          value: formatFinanceCurrency(s.taxInSlab, currency),
        })),
        finalResults: [
          { label: 'Estimated Total Tax', value: formatFinanceCurrency(slabResult.totalTax, currency) },
          { label: 'Net After Estimated Tax', value: formatFinanceCurrency(slabResult.netAfterTax, currency) },
        ],
      };

  return (
    <Card
      title="Configurable Tax Estimator"
      subtitle="General inclusive/exclusive tax calculator and user-configurable progressive slab modeler"
    >
      <div className="space-y-5">
        {/* Estimator Mode Switch */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
          <button
            type="button"
            onClick={() => setEstimatorMode('general')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${estimatorMode === 'general'
                ? 'bg-[#101827] text-white shadow-xs'
                : 'text-[#5A6A80] hover:text-[#101827]'
              }`}
          >
            General Tax Estimator (Inclusive / Exclusive)
          </button>
          <button
            type="button"
            onClick={() => setEstimatorMode('slab')}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all ${estimatorMode === 'slab'
                ? 'bg-[#101827] text-white shadow-xs'
                : 'text-[#5A6A80] hover:text-[#101827]'
              }`}
          >
            Progressive Slab Estimator (Editable Templates)
          </button>
        </div>

        {estimatorMode === 'general' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTaxInclusivity('exclusive')}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${taxInclusivity === 'exclusive'
                      ? 'bg-[#101827] text-white border-[#D6B875]'
                      : 'bg-[#FAFBFD] text-[#5A6A80] border-[#E5E9F0]'
                    }`}
                >
                  Tax Exclusive (Add Tax)
                </button>
                <button
                  type="button"
                  onClick={() => setTaxInclusivity('inclusive')}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${taxInclusivity === 'inclusive'
                      ? 'bg-[#101827] text-white border-[#D6B875]'
                      : 'bg-[#FAFBFD] text-[#5A6A80] border-[#E5E9F0]'
                    }`}
                >
                  Tax Inclusive (Extract Tax)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="tax-label" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Custom Tax Type Label
                  </label>
                  <input
                    id="tax-label"
                    type="text"
                    value={taxLabel}
                    onChange={(e) => setTaxLabel(e.target.value)}
                    placeholder="e.g. VAT, Sales Tax, Withholding"
                    className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs sm:text-sm font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
                  />
                </div>

                <div>
                  <label htmlFor="tax-rate" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Custom Tax Rate (%)
                  </label>
                  <input
                    id="tax-rate"
                    type="text"
                    inputMode="decimal"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(sanitizeFinanceInput(e.target.value))}
                    className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none focus:border-[#D6B875]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="tax-amt" className="block text-xs font-semibold text-[#4B5565] mb-1">
                    Taxable / Invoice Amount
                  </label>
                  <input
                    id="tax-amt"
                    type="text"
                    inputMode="decimal"
                    value={taxableAmount}
                    onChange={(e) => setTaxableAmount(sanitizeFinanceInput(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-base font-extrabold font-mono text-[#101827] focus:outline-none focus:border-[#D6B875]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {!generalResult.valid ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                  {generalResult.error}
                </div>
              ) : (
                <>
                  <div className="p-5 rounded-2xl bg-[#101827] text-white space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                      Total Amount Including {taxLabel || 'Tax'}
                    </span>
                    <p className="text-3xl font-extrabold font-mono text-[#D6B875]">
                      {formatFinanceCurrency(generalResult.totalIncludingTax, currency)}
                    </p>
                    <p className="text-xs text-[#10B981] font-mono font-semibold">
                      Tax Amount ({generalResult.appliedRatePercent}%):{' '}
                      {formatFinanceCurrency(generalResult.taxAmount, currency)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Taxable Base (Excl. Tax)
                      </span>
                      <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                        {formatFinanceCurrency(generalResult.amountExcludingTax, currency)}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                      <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                        Tax Amount
                      </span>
                      <span className="font-mono font-bold text-rose-600 mt-0.5 block">
                        {formatFinanceCurrency(generalResult.taxAmount, currency)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="slab-preset" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Country & Financial Year Template
                </label>
                <select
                  id="slab-preset"
                  value={selectedPresetId}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827]"
                >
                  {TAX_CONFIG_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.country} — {p.financialYear}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="slab-income" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Annual Taxable Income
                </label>
                <input
                  id="slab-income"
                  type="text"
                  inputMode="decimal"
                  value={grossIncome}
                  onChange={(e) => setGrossIncome(sanitizeFinanceInput(e.target.value))}
                  className="w-full px-3.5 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-sm font-extrabold font-mono text-[#101827]"
                />
              </div>
            </div>

            {/* Editable Slabs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#101827]">
                  Editable Progressive Tax Slabs
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() =>
                    setSlabs((prev) => [
                      ...prev,
                      {
                        id: `slab_${Date.now()}`,
                        minIncome: prev[prev.length - 1]?.maxIncome || '0',
                        maxIncome: '',
                        ratePercent: '0',
                      },
                    ])
                  }
                  icon={<Plus className="w-3 h-3" />}
                >
                  Add Slab
                </Button>
              </div>

              <div className="space-y-2">
                {slabs.map((slab, idx) => (
                  <div
                    key={slab.id}
                    className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]"
                  >
                    <input
                      type="text"
                      inputMode="decimal"
                      value={slab.minIncome}
                      onChange={(e) => {
                        const val = sanitizeFinanceInput(e.target.value);
                        setSlabs((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, minIncome: val } : s))
                        );
                      }}
                      placeholder="From"
                      aria-label={`Slab ${idx + 1} minimum`}
                      className="col-span-4 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-mono"
                    />
                    <input
                      type="text"
                      inputMode="decimal"
                      value={slab.maxIncome}
                      onChange={(e) => {
                        const val = sanitizeFinanceInput(e.target.value);
                        setSlabs((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, maxIncome: val } : s))
                        );
                      }}
                      placeholder="No upper limit"
                      aria-label={`Slab ${idx + 1} maximum`}
                      className="col-span-4 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-mono"
                    />
                    <div className="col-span-3 flex items-center gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={slab.ratePercent}
                        onChange={(e) => {
                          const val = sanitizeFinanceInput(e.target.value);
                          setSlabs((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, ratePercent: val } : s))
                          );
                        }}
                        aria-label={`Slab ${idx + 1} rate`}
                        className="w-full px-2 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-mono font-bold"
                      />
                      <span className="text-xs font-bold text-[#5A6A80]">%</span>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      {slabs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSlabs((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-[#8392A7] hover:text-rose-600"
                          aria-label={`Remove slab ${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {slabResult.valid && (
              <div className="p-4 rounded-2xl bg-[#101827] text-white grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-[#8392A7] block">
                    Estimated Tax
                  </span>
                  <span className="text-xl font-extrabold font-mono text-[#D6B875]">
                    {formatFinanceCurrency(slabResult.totalTax, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-[#8392A7] block">
                    Effective Tax Rate
                  </span>
                  <span className="text-xl font-extrabold font-mono text-white">
                    {slabResult.effectiveTaxRatePercent}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-[#8392A7] block">
                    Net After Tax
                  </span>
                  <span className="text-xl font-extrabold font-mono text-[#10B981]">
                    {formatFinanceCurrency(slabResult.netAfterTax, currency)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

          {/* Collapsible Legal / Estimation Disclaimer */}
          <div>
            <button
              type="button"
              onClick={() => setShowDisclaimer((prev) => !prev)}
              className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
            >
              {showDisclaimer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showDisclaimer ? 'Hide' : 'Show'} Estimator Notes</span>
            </button>
            {showDisclaimer && (
              <p className="mt-2 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-950">
                {estimatorMode === 'slab'
                  ? `${selectedPreset.financialYear} — ${selectedPreset.sourceNote} `
                  : ''}
                General tax estimator only; confirm statutory rules with official authorities.
              </p>
            )}
          </div>

          <FinanceReport
            payload={reportPayload}
            canSave={estimatorMode === 'general' ? generalResult.valid : slabResult.valid}
            onSave={() =>
              onSave(
                estimatorMode === 'general'
                  ? `Tax (${taxLabel || 'Custom'} @ ${taxPercent}%)`
                  : `Progressive Tax (${selectedPreset.country})`,
                estimatorMode === 'general'
                  ? `${formatFinanceCurrency(taxableAmount || '0', currency)} (${taxInclusivity})`
                  : `Income ${formatFinanceCurrency(grossIncome || '0', currency)}`,
                estimatorMode === 'general'
                  ? `Tax: ${formatFinanceCurrency(generalResult.taxAmount, currency)} • Total: ${formatFinanceCurrency(generalResult.totalIncludingTax, currency)}`
                  : `Est. Tax: ${formatFinanceCurrency(slabResult.totalTax, currency)} (${slabResult.effectiveTaxRatePercent}%)`,
                reportPayload
              )
            }
          />
        </div>
    </Card>
  );
};
