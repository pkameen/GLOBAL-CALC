import { Card } from '../../components/common/Card';
import { sanitizeTradeDecimal } from '../trade/tradeCalculations';
import type {
  ExportCostingResult,
  ExportPricingInput,
  FixedPriceBasis,
  PricingMethod,
} from './exportCostingTypes';

interface ExportPricingCalculatorProps {
  pricing: ExportPricingInput;
  result: ExportCostingResult;
  baseCurrency: string;
  invoiceCurrency: string;
  unitLabel: string;
  onUpdatePricing: <K extends keyof ExportPricingInput>(
    field: K,
    value: ExportPricingInput[K]
  ) => void;
}

export const ExportPricingCalculator = ({
  pricing,
  baseCurrency,
  invoiceCurrency,
  unitLabel,
  onUpdatePricing,
}: ExportPricingCalculatorProps) => {
  const sameCurrency = baseCurrency.toUpperCase() === invoiceCurrency.toUpperCase();

  const methods: { id: PricingMethod; label: string }[] = [
    { id: 'fixed_price', label: 'Fixed Price' },
    { id: 'target_margin', label: 'Target Margin %' },
    { id: 'target_profit', label: 'Target Profit' },
  ];

  return (
            <Card title="4. Selling Price">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdatePricing('method', m.id)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all ${pricing.method === m.id
                          ? 'bg-[#101827] text-white shadow-xs'
                          : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {pricing.method === 'fixed_price' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#4B5565]">
                        Fixed Selling Price
                      </span>
                      <div className="inline-flex rounded-lg bg-[#F5F7FA] p-0.5 border border-[#E5E9F0]">
                        {(['per_kg', 'per_unit'] as FixedPriceBasis[]).map((basis) => (
                          <button
                            key={basis}
                            type="button"
                            onClick={() => onUpdatePricing('fixedPriceBasis', basis)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${pricing.fixedPriceBasis === basis
                                ? 'bg-[#101827] text-white'
                                : 'text-[#5A6A80]'
                              }`}
                          >
                    {basis === 'per_kg' ? 'Per KG' : `Per ${unitLabel}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] overflow-hidden">
              <input
                type="text"
                inputMode="decimal"
                value={pricing.fixedPriceValue}
                onChange={(e) =>
                  onUpdatePricing('fixedPriceValue', sanitizeTradeDecimal(e.target.value))
                }
                placeholder="0.00"
                className="flex-1 min-w-0 px-3 py-2 bg-transparent text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
              />
              {!sameCurrency ? (
                <div className="flex border-l border-[#E5E9F0] bg-white">
                  <button
                    type="button"
                    onClick={() => onUpdatePricing('fixedPriceCurrency', 'INVOICE')}
                    className={`px-2.5 text-[11px] font-bold ${
                      pricing.fixedPriceCurrency === 'INVOICE'
                        ? 'bg-[#101827] text-[#D6B875]'
                        : 'text-[#5A6A80]'
                    }`}
                  >
                    {invoiceCurrency}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdatePricing('fixedPriceCurrency', 'BASE')}
                    className={`px-2.5 text-[11px] font-bold ${
                      pricing.fixedPriceCurrency === 'BASE'
                        ? 'bg-[#101827] text-[#D6B875]'
                        : 'text-[#5A6A80]'
                    }`}
                  >
                    {baseCurrency}
                  </button>
                </div>
              ) : (
                <span className="px-2.5 flex items-center text-[11px] font-bold text-[#5A6A80] border-l border-[#E5E9F0]">
                  {baseCurrency}
                </span>
              )}
            </div>
          </div>
        )}

                    {pricing.method === 'target_margin' && (
                      <div className="flex items-center rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] px-3 py-2">
                        <input
                          id="target-margin-input"
                          type="text"
                          inputMode="decimal"
                          value={pricing.targetMarginPercent}
                          onChange={(e) =>
                            onUpdatePricing('targetMarginPercent', sanitizeTradeDecimal(e.target.value))
                          }
                          placeholder="Target Margin %"
                          className="flex-1 min-w-0 bg-transparent text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
                        />
                        <span className="text-xs font-bold text-[#5A6A80]">%</span>
                      </div>
                    )}

                    {pricing.method === 'target_profit' && (
                              <div className="flex items-stretch rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] overflow-hidden">
                                <input
                                  id="target-profit-input"
                                  type="text"
                                  inputMode="decimal"
                                  value={pricing.targetProfitAmount}
                                  onChange={(e) =>
                                    onUpdatePricing('targetProfitAmount', sanitizeTradeDecimal(e.target.value))
                                  }
                                  placeholder="Target Net Profit"
                                  className="flex-1 min-w-0 px-3 py-2 bg-transparent text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
                                />
                                {!sameCurrency ? (
                                  <div className="flex border-l border-[#E5E9F0] bg-white">
                                    <button
                                      type="button"
                                      onClick={() => onUpdatePricing('targetProfitCurrency', 'BASE')}
                                      className={`px-2.5 text-[11px] font-bold ${pricing.targetProfitCurrency === 'BASE'
                                          ? 'bg-[#101827] text-[#D6B875]'
                                          : 'text-[#5A6A80]'
                                        }`}
                                    >
                                      {baseCurrency}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onUpdatePricing('targetProfitCurrency', 'INVOICE')}
                                      className={`px-2.5 text-[11px] font-bold ${pricing.targetProfitCurrency === 'INVOICE'
                                          ? 'bg-[#101827] text-[#D6B875]'
                                          : 'text-[#5A6A80]'
                                        }`}
                                    >
                                      {invoiceCurrency}
                                    </button>
                                  </div>
                                ) : (
                                <span className="px-2.5 flex items-center text-[11px] font-bold text-[#5A6A80] border-l border-[#E5E9F0]">
                                  {baseCurrency}
                                </span>
            )}
                          </div>
                        )}
              </div>
            </Card>
          );
};
