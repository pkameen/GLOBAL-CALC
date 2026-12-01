import { Calculator } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { MAJOR_CURRENCIES } from '../../constants/currencies';
import { MEASUREMENT_CATEGORIES } from '../converter/unitDefinitions';
import { FINANCE_CATEGORIES } from '../finance/financeConstants';
import { useSettings } from './SettingsContext';
import { SelectField, ToggleRow } from './SettingsFieldControls';
import type {
  CurrencyPrecisionOption,
  ExchangeRateModeOption,
  SmartCurrencyRateModeOption,
} from './settingsTypes';

export const CalculatorPreferences = () => {
  const { settings, updateSettings, t } = useSettings();
  const calcs = settings.calculators;
  const currencyOptions = MAJOR_CURRENCIES.map((c) => ({
    value: c.code,
    label: `${c.flag} ${c.code}`,
  }));

  return (
    <Card
      title={t('settings.calculators.title')}
      subtitle={t('settings.calculators.subtitle')}
      badge={<Calculator className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5">
        {/* Smart Calculator */}
        <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
          <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
            1. Smart Calculator
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <SelectField<number>
              label="Display Precision"
              value={calcs.smart.defaultPrecision}
              options={[2, 4, 6, 8, 12, 16].map((p) => ({
                value: p,
                label: `${p} digits max`,
              }))}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, defaultPrecision: val },
                  },
                }))
              }
            />
            <ToggleRow
              label="Keyboard Input"
              description="Allow desktop keyboard shortcuts"
              checked={calcs.smart.keyboardInputEnabled}
              onChange={(checked) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: {
                      ...prev.calculators.smart,
                      keyboardInputEnabled: checked,
                    },
                  },
                }))
              }
            />
            <ToggleRow
              label="Keypad Audio Feedback"
              description="Subtle click tone on key press"
              checked={calcs.smart.soundEnabled}
              onChange={(checked) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, soundEnabled: checked },
                  },
                }))
              }
            />
          </div>

          <div className="pt-3 border-t border-[#E5E9F0] grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <SelectField
              label="Result Base Currency"
              value={calcs.smart.defaultBaseCurrency}
              options={currencyOptions}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, defaultBaseCurrency: val },
                  },
                }))
              }
            />
            <SelectField<SmartCurrencyRateModeOption>
              label="Result Rate Mode"
              value={calcs.smart.defaultRateMode}
              options={[
                { value: 'automatic', label: 'Automatic / Live' },
                { value: 'manual', label: 'Manual Rate' },
                { value: 'custom', label: 'Custom Rate' },
              ]}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, defaultRateMode: val },
                  },
                }))
              }
            />
            <SelectField<CurrencyPrecisionOption>
              label="Converted Decimal Precision"
              value={calcs.smart.currencyDecimalPrecision}
              options={[
                { value: 2, label: '2 decimals (0.00)' },
                { value: 3, label: '3 decimals (0.000)' },
                { value: 4, label: '4 decimals (0.0000)' },
                { value: 6, label: '6 decimals (0.000000)' },
              ]}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: {
                      ...prev.calculators.smart,
                      currencyDecimalPrecision: val,
                    },
                  },
                }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ToggleRow
              label="Show Converted Values"
              description="Enable Convert Result multi-currency panel"
              checked={calcs.smart.showConvertedValues}
              onChange={(checked) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, showConvertedValues: checked },
                  },
                }))
              }
            />
            <ToggleRow
              label="Show Amount in Words"
              description="Allow English word readout for converted amounts"
              checked={calcs.smart.showAmountInWords}
              onChange={(checked) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    smart: { ...prev.calculators.smart, showAmountInWords: checked },
                  },
                }))
              }
            />
          </div>

          <div>
            <p className="text-[11px] font-bold text-[#4B5565] mb-1.5">
              Preferred Target Currencies ({calcs.smart.preferredTargetCurrencies.length} selected)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {MAJOR_CURRENCIES.slice(0, 14).map((cur) => {
                const selected = calcs.smart.preferredTargetCurrencies.includes(cur.code);
                return (
                  <button
                    key={cur.code}
                    type="button"
                    onClick={() => {
                      const current = calcs.smart.preferredTargetCurrencies;
                      const exists = current.includes(cur.code);
                      if (exists && current.length <= 1) return;
                      const next = exists
                        ? current.filter((c) => c !== cur.code)
                        : [...current, cur.code];
                      updateSettings((prev) => ({
                        ...prev,
                        calculators: {
                          ...prev.calculators,
                          smart: {
                            ...prev.calculators.smart,
                            preferredTargetCurrencies: next,
                          },
                        },
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${selected
                        ? 'bg-[#101827] text-[#D6B875] border-[#101827]'
                        : 'bg-white text-[#4B5565] border-[#E5E9F0] hover:border-[#D6B875]'
                      }`}
                  >
                    {cur.flag} {cur.code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Currency Converter Defaults */}
        <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
          <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
            2. Currency Converter
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SelectField
              label="Default Source Currency"
              value={calcs.currency.defaultSourceCurrency}
              options={currencyOptions}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    currency: {
                      ...prev.calculators.currency,
                      defaultSourceCurrency: val,
                    },
                  },
                }))
              }
            />
            <SelectField
              label="Default Target Currency"
              value={calcs.currency.defaultTargetCurrency}
              options={currencyOptions}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    currency: {
                      ...prev.calculators.currency,
                      defaultTargetCurrency: val,
                    },
                  },
                }))
              }
            />
            <SelectField<ExchangeRateModeOption>
              label="Default FX Mode"
              value={calcs.currency.defaultRateMode}
              options={[
                { value: 'automatic', label: 'Automatic Reference Rate' },
                { value: 'manual', label: 'Manual Custom Rate' },
              ]}
              onChange={(val) =>
                updateSettings((prev) => ({
                  ...prev,
                  calculators: {
                    ...prev.calculators,
                    currency: {
                      ...prev.calculators.currency,
                      defaultRateMode: val,
                    },
                  },
                }))
              }
            />
          </div>
        </div>

        {/* International Trade & Export Costing */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
            <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
              3. International Trade Calculator
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Trade Currency"
                value={calcs.trade.defaultTradeCurrency}
                options={currencyOptions}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      trade: {
                        ...prev.calculators.trade,
                        defaultTradeCurrency: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label="Costing Currency"
                value={calcs.trade.defaultCostingCurrency}
                options={currencyOptions}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      trade: {
                        ...prev.calculators.trade,
                        defaultCostingCurrency: val,
                      },
                    },
                  }))
                }
              />
              <SelectField<ExchangeRateModeOption>
                label="FX Mode"
                value={calcs.trade.defaultRateMode}
                options={[
                  { value: 'automatic', label: 'Automatic' },
                  { value: 'manual', label: 'Manual' },
                ]}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      trade: { ...prev.calculators.trade, defaultRateMode: val },
                    },
                  }))
                }
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
            <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
              4. Export Costing Calculator
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Costing Currency"
                value={calcs.costing.defaultCostingCurrency}
                options={currencyOptions}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      costing: {
                        ...prev.calculators.costing,
                        defaultCostingCurrency: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label="Invoice Currency"
                value={calcs.costing.defaultInvoiceCurrency}
                options={currencyOptions}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      costing: {
                        ...prev.calculators.costing,
                        defaultInvoiceCurrency: val,
                      },
                    },
                  }))
                }
              />
              <SelectField<'KG' | 'Gram' | 'Metric Ton'>
                label="Default Weight Unit"
                value={calcs.costing.defaultWeightUnit}
                options={[
                  { value: 'KG', label: 'Kilogram (KG)' },
                  { value: 'Gram', label: 'Gram (g)' },
                  { value: 'Metric Ton', label: 'Metric Ton (MT)' },
                ]}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      costing: {
                        ...prev.calculators.costing,
                        defaultWeightUnit: val,
                      },
                    },
                  }))
                }
              />
            </div>
          </div>
        </div>

        {/* Unit Converter & Finance/Tax */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
            <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
              5. Universal Unit Converter
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Default Category"
                value={calcs.converter.defaultCategory}
                options={MEASUREMENT_CATEGORIES.map((c) => ({
                  value: c.id,
                  label: c.label,
                }))}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      converter: {
                        ...prev.calculators.converter,
                        defaultCategory: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label="Preferred Weight From"
                value={calcs.converter.preferredWeightFrom}
                options={[
                  { value: 'kg', label: 'Kilogram (kg)' },
                  { value: 'lb', label: 'Pound (lb)' },
                  { value: 't', label: 'Metric Ton (t)' },
                  { value: 'g', label: 'Gram (g)' },
                ]}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      converter: {
                        ...prev.calculators.converter,
                        preferredWeightFrom: val,
                      },
                    },
                  }))
                }
              />
              <SelectField
                label="Preferred Weight To"
                value={calcs.converter.preferredWeightTo}
                options={[
                  { value: 'g', label: 'Gram (g)' },
                  { value: 'lb', label: 'Pound (lb)' },
                  { value: 'kg', label: 'Kilogram (kg)' },
                  { value: 'oz', label: 'Ounce (oz)' },
                ]}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      converter: {
                        ...prev.calculators.converter,
                        preferredWeightTo: val,
                      },
                    },
                  }))
                }
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
            <h4 className="text-xs font-extrabold text-[#101827] uppercase tracking-wider">
              6. Finance & Tax Calculator
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SelectField
                label="Default Currency"
                value={calcs.finance.defaultCurrency}
                options={currencyOptions}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      finance: { ...prev.calculators.finance, defaultCurrency: val },
                    },
                  }))
                }
              />
              <SelectField<'add' | 'remove' | 'breakdown'>
                label="Default GST Mode"
                value={calcs.finance.defaultGstMode}
                options={[
                  { value: 'add', label: 'Add GST (Exclusive)' },
                  { value: 'remove', label: 'Remove GST (Inclusive)' },
                  { value: 'breakdown', label: 'GST Breakdown' },
                ]}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      finance: { ...prev.calculators.finance, defaultGstMode: val },
                    },
                  }))
                }
              />
              <SelectField
                label="Preferred Calculator"
                value={calcs.finance.preferredCalculator}
                options={FINANCE_CATEGORIES.map((f) => ({
                  value: f.id,
                  label: f.shortLabel,
                }))}
                onChange={(val) =>
                  updateSettings((prev) => ({
                    ...prev,
                    calculators: {
                      ...prev.calculators,
                      finance: {
                        ...prev.calculators.finance,
                        preferredCalculator: val,
                      },
                    },
                  }))
                }
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
