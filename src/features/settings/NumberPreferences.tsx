import { Hash, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { useSettings } from './SettingsContext';
import { SelectField, ToggleRow } from './SettingsFieldControls';
import type {
  DecimalSeparatorOption,
  NumberFormatStyle,
  ThousandSeparatorOption,
} from './settingsTypes';

export const NumberPreferences = () => {
  const { settings, updateSettings, formatNumber, t } = useSettings();
  const n = settings.numbers;

  const updateNumbers = (patch: Partial<typeof n>) => {
    updateSettings((prev) => ({
      ...prev,
      numbers: { ...prev.numbers, ...patch },
      ...(patch.numberFormat
        ? { regional: { ...prev.regional, numberFormat: patch.numberFormat } }
        : {}),
    }));
  };

  return (
    <Card
      title={t('settings.numbers.title')}
      subtitle={t('settings.numbers.subtitle')}
      badge={<Hash className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5">
        {/* Number Formatting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField<NumberFormatStyle>
            label="Number Grouping Style"
            value={n.numberFormat}
            options={[
              { value: 'international', label: 'International (1,234,567.89)' },
              { value: 'indian', label: 'Indian Numbering (12,34,567.89)' },
            ]}
            onChange={(val) => updateNumbers({ numberFormat: val })}
          />

          <SelectField<DecimalSeparatorOption>
            label="Decimal Separator"
            value={n.decimalSeparator}
            options={[
              { value: '.', label: 'Period ( . )' },
              { value: ',', label: 'Comma ( , )' },
            ]}
            onChange={(val) =>
              updateNumbers({
                decimalSeparator: val,
                ...(val === ',' && n.thousandSeparator === ','
                  ? { thousandSeparator: '.' }
                  : {}),
              })
            }
          />

          <SelectField<ThousandSeparatorOption>
            label="Thousand Separator"
            value={n.thousandSeparator}
            options={[
              { value: ',', label: 'Comma ( , )' },
              { value: '.', label: 'Period ( . )' },
              { value: ' ', label: 'Space ( 1 234 567 )' },
              { value: 'none', label: 'None (1234567)' },
            ]}
            onChange={(val) => updateNumbers({ thousandSeparator: val })}
          />

          <SelectField<number>
            label="Number of Decimal Places"
            value={n.decimalPlaces}
            options={[0, 1, 2, 3, 4, 5, 6].map((d) => ({
              value: d,
              label: `${d} decimal place${d === 1 ? '' : 's'}`,
            }))}
            onChange={(val) => updateNumbers({ decimalPlaces: val })}
          />

          <SelectField<number>
            label="Default Percentage Precision"
            value={n.percentagePrecision}
            options={[0, 1, 2, 3, 4].map((d) => ({
              value: d,
              label: `${d} decimal place${d === 1 ? '' : 's'} (%)`,
            }))}
            onChange={(val) => updateNumbers({ percentagePrecision: val })}
          />
        </div>

        {/* Live Formatting Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
            <p className="text-[11px] font-semibold text-[#5A6A80]">
              Active Display Format Preview
            </p>
            <p className="text-lg font-extrabold font-mono text-[#101827] mt-1">
              {formatNumber('1234567.89123')}
            </p>
            <p className="text-[11px] text-[#8392A7] mt-0.5">
              Source value: <code>1234567.89123</code> ({n.numberFormat} grouping)
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0" />
            <div className="text-[11px] text-[#4B5565] leading-relaxed">
              <strong>Decimal.js Internal Engine:</strong> Financial calculations execute at 28-digit arbitrary precision. Display rounding never alters saved history values.
            </div>
          </div>
        </div>

        {/* Calculation Behaviour Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <ToggleRow
            label="Automatic Calculation"
            description="Recompute results instantaneously as inputs change."
            checked={n.automaticCalculation}
            onChange={(checked) => updateNumbers({ automaticCalculation: checked })}
          />
          <ToggleRow
            label="Show Calculation Formula"
            description="Display algebraic formulas and ratio equations alongside results."
            checked={n.showFormula}
            onChange={(checked) => updateNumbers({ showFormula: checked })}
          />
          <ToggleRow
            label="Show Intermediate Steps"
            description="Expand cost breakdowns, tax split components, and conversions."
            checked={n.showIntermediateSteps}
            onChange={(checked) => updateNumbers({ showIntermediateSteps: checked })}
          />
          <ToggleRow
            label="Round Displayed Results"
            description="Round visual output to configured decimal places while keeping full precision."
            checked={n.roundDisplayedResults}
            onChange={(checked) => updateNumbers({ roundDisplayedResults: checked })}
          />
          <ToggleRow
            label="Preserve Full Internal Precision"
            description="Retain full Decimal.js significant digits inside memory & history snapshots."
            checked={n.preserveFullInternalPrecision}
            onChange={(checked) =>
              updateNumbers({ preserveFullInternalPrecision: checked })
            }
          />
        </div>
      </div>
    </Card>
  );
};
