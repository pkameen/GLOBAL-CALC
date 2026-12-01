import { Globe2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { useSettings } from './SettingsContext';
import { SelectField } from './SettingsFieldControls';
import type {
  DateFormatOption,
  MeasurementSystem,
  NumberFormatStyle,
} from './settingsTypes';

const TIME_ZONES = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST, UTC+05:30)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST, UTC+04:00)' },
  { value: 'Europe/London', label: 'Europe/London (GMT / BST)' },
  { value: 'America/New_York', label: 'America/New_York (EST / EDT)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT, UTC+08:00)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (CET / CEST)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST, UTC+09:00)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
];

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

export const RegionalSettings = () => {
  const { settings, updateSettings, formatNumber, formatDateTime, t } =
    useSettings();
  const r = settings.regional;

  const updateRegional = (patch: Partial<typeof r>) => {
    updateSettings((prev) => ({
      ...prev,
      regional: { ...prev.regional, ...patch },
      general: {
        ...prev.general,
        ...(patch.country ? { defaultCountry: patch.country } : {}),
        ...(patch.dateFormat ? { dateFormat: patch.dateFormat } : {}),
      },
      numbers: {
        ...prev.numbers,
        ...(patch.numberFormat ? { numberFormat: patch.numberFormat } : {}),
      },
    }));
  };

  return (
    <Card
      title={t('settings.regional.title')}
      subtitle={t('settings.regional.subtitle')}
      badge={<Globe2 className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField
            label="Country / Jurisdiction"
            value={r.country}
            options={COUNTRIES.map((c) => ({ value: c, label: c }))}
            onChange={(val) => updateRegional({ country: val })}
          />

          <SelectField
            label="Time Zone"
            value={r.timeZone}
            options={TIME_ZONES}
            onChange={(val) => updateRegional({ timeZone: val })}
          />

          <SelectField<DateFormatOption>
            label="Date Format"
            value={r.dateFormat}
            options={[
              { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
              { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
              { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO)' },
            ]}
            onChange={(val) => updateRegional({ dateFormat: val })}
          />

          <SelectField<NumberFormatStyle>
            label="Regional Number Grouping"
            value={r.numberFormat}
            options={[
              { value: 'indian', label: 'Indian System (12,34,567.89)' },
              { value: 'international', label: 'International (1,234,567.89)' },
            ]}
            onChange={(val) => updateRegional({ numberFormat: val })}
          />

          <div>
            <p className="text-xs font-semibold text-[#4B5565] mb-1.5">
              Default Measurement System
            </p>
            <div className="grid grid-cols-2 gap-2 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              {(
                [
                  { id: 'metric', label: 'Metric (kg, m, L)' },
                  { id: 'imperial', label: 'Imperial (lb, ft, gal)' },
                ] as { id: MeasurementSystem; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateRegional({ measurementSystem: opt.id })}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    r.measurementSystem === opt.id
                      ? 'bg-[#101827] text-white'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[11px] text-[#5A6A80] block">Sample Date & Time</span>
            <span className="font-mono font-bold text-[#101827]">
              {formatDateTime(new Date('2026-11-25T16:45:00'))}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#5A6A80] block">Sample Grouped Amount</span>
            <span className="font-mono font-bold text-[#10B981]">
              {formatNumber('1234567.89')}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-[#5A6A80] block">Unit System</span>
            <span className="font-bold text-[#101827] uppercase">
              {r.measurementSystem}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};
