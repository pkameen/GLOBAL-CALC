import { Sliders } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { MAJOR_CURRENCIES } from '../../constants/currencies';
import { useSettings } from './SettingsContext';
import { SelectField } from './SettingsFieldControls';
import type {
  CalculationModeOption,
  DateFormatOption,
  DefaultCalculatorRoute,
  LanguageCode,
  TimeFormatOption,
  WeekStartDay,
} from './settingsTypes';

const COUNTRIES = [
  'India',
  'United States',
  'United Arab Emirates',
  'United Kingdom',
  'Singapore',
  'Saudi Arabia',
  'Germany',
  'Japan',
  'Australia',
  'Canada',
];

export const GeneralPreferences = () => {
  const { settings, updateSettings, formatDateTime, t } = useSettings();
  const g = settings.general;

  const updateGeneral = (patch: Partial<typeof g>) => {
    updateSettings((prev) => ({
      ...prev,
      general: { ...prev.general, ...patch },
      ...(patch.defaultCountry
        ? { regional: { ...prev.regional, country: patch.defaultCountry } }
        : {}),
      ...(patch.dateFormat
        ? { regional: { ...prev.regional, dateFormat: patch.dateFormat } }
        : {}),
    }));
  };

  return (
    <Card
      title={t('settings.general.title')}
      subtitle={t('settings.general.subtitle')}
      badge={<Sliders className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField
            label="Default Currency"
            helper="Applied automatically to applicable calculators unless overridden"
            value={g.defaultCurrency}
            options={MAJOR_CURRENCIES.map((c) => ({
              value: c.code,
              label: `${c.flag} ${c.code} — ${c.name}`,
            }))}
            onChange={(val) => updateGeneral({ defaultCurrency: val })}
          />

          <SelectField<CalculationModeOption>
            label="Default Calculation Mode"
            value={g.defaultCalculationMode}
            options={[
              { value: 'precision', label: 'High-Precision Decimal.js (28 digits)' },
              { value: 'standard', label: 'Standard Commercial Rounding' },
            ]}
            onChange={(val) => updateGeneral({ defaultCalculationMode: val })}
          />

          <SelectField<DefaultCalculatorRoute>
            label="Default Calculator Module"
            value={g.defaultCalculator}
            options={[
              { value: '/calculator', label: 'Smart Calculator' },
              { value: '/currency', label: 'Global Currency Converter' },
              { value: '/exchange-rates', label: 'Exchange Rate Intelligence' },
              { value: '/trade', label: 'International Trade Calculator' },
              { value: '/costing', label: 'Export Costing Calculator' },
              { value: '/converter', label: 'Universal Unit Converter' },
              { value: '/finance', label: 'Finance & Tax Calculator' },
            ]}
            onChange={(val) => updateGeneral({ defaultCalculator: val })}
          />

          <SelectField
            label="Default Measurement Unit"
            value={g.defaultMeasurementUnit}
            options={[
              { value: 'KG', label: 'Kilogram (KG)' },
              { value: 'Gram', label: 'Gram (g)' },
              { value: 'Metric Ton', label: 'Metric Ton (MT)' },
              { value: 'Piece', label: 'Piece (Pcs)' },
              { value: 'Box', label: 'Box' },
              { value: 'Bag', label: 'Bag' },
              { value: 'Carton', label: 'Carton' },
            ]}
            onChange={(val) => updateGeneral({ defaultMeasurementUnit: val })}
          />

          <SelectField
            label="Default Country"
            value={g.defaultCountry}
            options={COUNTRIES.map((c) => ({ value: c, label: c }))}
            onChange={(val) => updateGeneral({ defaultCountry: val })}
          />

          <SelectField<LanguageCode>
            label="Preferred Language"
            value={g.preferredLanguage}
            options={[
              { value: 'en', label: 'English (International)' },
              { value: 'ml', label: 'മലയാളം (Malayalam)' },
            ]}
            onChange={(val) => updateGeneral({ preferredLanguage: val })}
          />

          <SelectField<DateFormatOption>
            label="Date Format"
            value={g.dateFormat}
            options={[
              { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (e.g. 25/11/2026)' },
              { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (e.g. 11/25/2026)' },
              { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO 2026-11-25)' },
            ]}
            onChange={(val) => updateGeneral({ dateFormat: val })}
          />

          <SelectField<TimeFormatOption>
            label="Time Format"
            value={g.timeFormat}
            options={[
              { value: '12h', label: '12-hour (AM / PM)' },
              { value: '24h', label: '24-hour (Military / ISO)' },
            ]}
            onChange={(val) => updateGeneral({ timeFormat: val })}
          />

          <SelectField<WeekStartDay>
            label="First Day of Week"
            value={g.firstDayOfWeek}
            options={[
              { value: 'monday', label: 'Monday (ISO Business Standard)' },
              { value: 'sunday', label: 'Sunday' },
              { value: 'saturday', label: 'Saturday' },
            ]}
            onChange={(val) => updateGeneral({ firstDayOfWeek: val })}
          />
        </div>

        {/* Live Sample Date/Currency Preview */}
        <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-bold text-[#101827]">Live Regional Stamp Preview: </span>
            <span className="font-mono text-[#10B981]">
              {formatDateTime(new Date('2026-11-25T14:35:00'))}
            </span>
          </div>
          <span className="text-[11px] text-[#5A6A80]">
            Default Currency: <strong>{g.defaultCurrency}</strong> • Country:{' '}
            <strong>{g.defaultCountry}</strong>
          </span>
        </div>
      </div>
    </Card>
  );
};
