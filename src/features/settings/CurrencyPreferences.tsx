import { useState } from 'react';
import { Coins, Plus, X, Info } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { MAJOR_CURRENCIES } from '../../constants/currencies';
import { useSettings } from './SettingsContext';
import { SelectField, ToggleRow } from './SettingsFieldControls';
import type {
  CurrencyPrecisionOption,
  ExchangeRateModeOption,
} from './settingsTypes';

export const CurrencyPreferences = () => {
  const { settings, updateSettings, formatNumber, t } = useSettings();
  const c = settings.currency;
  const [pairFrom, setPairFrom] = useState('GBP');
  const [pairTo, setPairTo] = useState('INR');

  const updateCurrency = (patch: Partial<typeof c>) => {
    updateSettings((prev) => ({
      ...prev,
      currency: { ...prev.currency, ...patch },
    }));
  };

  const togglePreferredCurrency = (code: string) => {
    const exists = c.preferredCurrencies.includes(code);
    if (exists && c.preferredCurrencies.length <= 1) return;
    const next = exists
      ? c.preferredCurrencies.filter((item) => item !== code)
      : [...c.preferredCurrencies, code];
    updateCurrency({ preferredCurrencies: next });
  };

  const handleAddPair = () => {
    if (pairFrom === pairTo) return;
    const exists = c.favoritePairs.some(
      (p) => p.from === pairFrom && p.to === pairTo
    );
    if (exists) return;
    updateCurrency({
      favoritePairs: [...c.favoritePairs, { from: pairFrom, to: pairTo }],
    });
  };

  const handleRemovePair = (from: string, to: string) => {
    updateCurrency({
      favoritePairs: c.favoritePairs.filter(
        (p) => !(p.from === from && p.to === to)
      ),
    });
  };

  return (
    <Card
      title={t('settings.currency.title')}
      subtitle={t('settings.currency.subtitle')}
      badge={<Coins className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5">
        {/* Core Pair, FX Mode, Display Precision */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SelectField
            label="Default Base Currency"
            value={c.defaultBaseCurrency}
            options={MAJOR_CURRENCIES.map((cur) => ({
              value: cur.code,
              label: `${cur.flag} ${cur.code}`,
            }))}
            onChange={(val) => updateCurrency({ defaultBaseCurrency: val })}
          />

          <SelectField
            label="Default Target Currency"
            value={c.defaultTargetCurrency}
            options={MAJOR_CURRENCIES.map((cur) => ({
              value: cur.code,
              label: `${cur.flag} ${cur.code}`,
            }))}
            onChange={(val) => updateCurrency({ defaultTargetCurrency: val })}
          />

          <SelectField<ExchangeRateModeOption>
            label="Default Exchange Rate Mode"
            value={c.defaultExchangeRateMode}
            options={[
              { value: 'automatic', label: '1. Automatic Reference Rate' },
              { value: 'manual', label: '2. Manual Custom Rate' },
            ]}
            onChange={(val) => updateCurrency({ defaultExchangeRateMode: val })}
          />

          <SelectField<CurrencyPrecisionOption>
            label="Currency Decimal Precision"
            value={c.currencyDecimalPrecision}
            options={[
              { value: 2, label: '2 Decimal Places (0.00)' },
              { value: 3, label: '3 Decimal Places (0.000)' },
              { value: 4, label: '4 Decimal Places (0.0000)' },
              { value: 6, label: '6 Decimal Places (0.000000)' },
            ]}
            onChange={(val) => updateCurrency({ currencyDecimalPrecision: val })}
          />
        </div>

        {/* Auto refresh toggle */}
        <ToggleRow
          label="Automatic Exchange Rate Refresh Preference"
          description="Fetch updated mid-market reference rates automatically when network access is available. Never overwrites manual custom FX rates."
          checked={c.autoRefreshRates}
          onChange={(checked) => updateCurrency({ autoRefreshRates: checked })}
        />

        {/* Reference vs Bank TT Disclaimer + Precision Preview */}
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              Reference Rates vs. Bank TT & Settlement Rates
            </p>
            <p className="text-[11px] leading-relaxed">
              Automatic rates reflect indicative interbank reference data, whereas bank Telegraphic Transfer (TT) buying/selling and settlement quotes include dealer spreads. Display precision ({c.currencyDecimalPrecision} decimals → sample{' '}
              <span className="font-mono font-bold">
                {formatNumber('84.567891', c.currencyDecimalPrecision)}
              </span>
              ) formats output visually without reducing internal Decimal.js calculation precision.
            </p>
          </div>
        </div>

        {/* Preferred Currency List */}
        <div>
          <p className="text-xs font-bold text-[#101827] mb-2">
            Preferred Quick-Select Currencies ({c.preferredCurrencies.length} selected)
          </p>
          <div className="flex flex-wrap gap-2">
            {MAJOR_CURRENCIES.slice(0, 14).map((cur) => {
              const selected = c.preferredCurrencies.includes(cur.code);
              return (
                <button
                  key={cur.code}
                  type="button"
                  onClick={() => togglePreferredCurrency(cur.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#101827] text-white border-[#101827]'
                      : 'bg-[#F5F7FA] text-[#4B5565] border-[#E5E9F0] hover:border-[#D6B875]'
                  }`}
                >
                  {cur.flag} {cur.code}
                </button>
              );
            })}
          </div>
        </div>

        {/* Favorite Currency Pairs */}
        <div className="pt-4 border-t border-[#F0F3F7] space-y-3">
          <p className="text-xs font-bold text-[#101827]">
            Favorite Currency Pairs ({c.favoritePairs.length})
          </p>

          <div className="flex flex-wrap gap-2">
            {c.favoritePairs.map((pair) => (
              <div
                key={`${pair.from}_${pair.to}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAFBFD] border border-[#E5E9F0] text-xs font-bold text-[#101827]"
              >
                <span>
                  {pair.from} → {pair.to}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${pair.from} to ${pair.to}`}
                  onClick={() => handleRemovePair(pair.from, pair.to)}
                  className="text-[#8392A7] hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <div className="w-36">
              <SelectField
                label="From"
                value={pairFrom}
                options={MAJOR_CURRENCIES.map((cur) => ({
                  value: cur.code,
                  label: cur.code,
                }))}
                onChange={setPairFrom}
              />
            </div>
            <div className="w-36">
              <SelectField
                label="To"
                value={pairTo}
                options={MAJOR_CURRENCIES.map((cur) => ({
                  value: cur.code,
                  label: cur.code,
                }))}
                onChange={setPairTo}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddPair}
              disabled={pairFrom === pairTo}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Add Pair
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
