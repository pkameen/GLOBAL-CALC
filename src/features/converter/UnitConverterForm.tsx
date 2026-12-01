import { ArrowLeftRight, X } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { UnitSelector } from './UnitSelector';
import { ConversionResult } from './ConversionResult';
import {
  convertMeasurement,
  sanitizeSignedDecimalInput,
} from './unitConversionEngine';
import type {
  MeasurementCategoryDefinition,
  UnitConversionResult,
  UnitDefinition,
} from './converterTypes';

interface UnitConverterFormProps {
  category: MeasurementCategoryDefinition;
  units: UnitDefinition[];
  amount: string;
  fromUnit: UnitDefinition;
  toUnit: UnitDefinition;
  conversion: UnitConversionResult;
  isFavorite: boolean;
  onAmountChange: (val: string) => void;
  onSelectFromUnit: (id: string) => void;
  onSelectToUnit: (id: string) => void;
  onSwapUnits: () => void;
  onToggleFavorite: () => void;
  onSaveHistory: () => void;
}

export const UnitConverterForm = ({
  category,
  units,
  amount,
  fromUnit,
  toUnit,
  conversion,
  isFavorite,
  onAmountChange,
  onSelectFromUnit,
  onSelectToUnit,
  onSwapUnits,
  onToggleFavorite,
  onSaveHistory,
}: UnitConverterFormProps) => {
  return (
    <div className="space-y-6">
      <Card
        title={category.label}
        subtitle={category.description}
      >
        <div className="space-y-5">
          {/* Amount Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="unit-amount-input"
                className="text-xs font-semibold text-[#4B5565]"
              >
                Value to Convert ({fromUnit.symbol})
              </label>
              {amount !== '' && (
                <button
                  type="button"
                  onClick={() => onAmountChange('')}
                  className="text-[11px] font-semibold text-[#8392A7] hover:text-rose-600 inline-flex items-center gap-1 transition-colors"
                >
                  <X className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

                <div className="flex items-center rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] focus-within:ring-2 focus-within:ring-[#D6B875]/30 overflow-hidden transition-all">
                  <span className="ml-2.5 sm:ml-3 px-2.5 py-1 rounded-lg bg-[#101827] text-[#D6B875] text-xs font-extrabold font-mono select-none shrink-0">
                    {fromUnit.symbol}
                  </span>
                  <input
                    id="unit-amount-input"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) =>
                      onAmountChange(sanitizeSignedDecimalInput(e.target.value))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && conversion.valid) {
                        e.preventDefault();
                        onSaveHistory();
                      }
                    }}
                    placeholder="Enter value..."
                    className="flex-1 min-w-0 px-3 py-3 sm:py-3.5 bg-transparent text-xl sm:text-3xl font-extrabold font-mono text-[#101827] focus:outline-none"
                  />
                  {amount !== '' && (
                    <button
                      type="button"
                      onClick={() => onAmountChange('')}
                      className="mr-2 p-2 rounded-lg text-[#8392A7] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors shrink-0"
                      aria-label="Clear amount"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
            </div>

            {/* From / Swap / To Unit Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
              <div className="md:col-span-5 min-w-0">
                <UnitSelector
                  label="From Unit"
                  selectedUnitId={fromUnit.id}
                  units={units}
                  onSelectUnit={onSelectFromUnit}
                />
              </div>

              <div className="md:col-span-1 flex justify-center pb-1">
                <button
                  type="button"
                  onClick={onSwapUnits}
                  className="w-full md:w-12 h-12 rounded-xl bg-[#101827] hover:bg-[#192536] text-[#D6B875] flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm border border-[#192536]"
                  title="Swap From and To units"
                  aria-label="Swap units"
                >
                  <ArrowLeftRight className="w-5 h-5" />
                  <span className="md:hidden text-xs font-bold text-white">
                    Swap Units
                  </span>
                </button>
              </div>

              <div className="md:col-span-5 min-w-0">
                <UnitSelector
                  label="To Unit"
                  selectedUnitId={toUnit.id}
                  units={units}
                  onSelectUnit={onSelectToUnit}
                />
              </div>
            </div>

            {/* Main Result Banner */}
            <ConversionResult
              amount={amount}
              fromUnit={fromUnit}
              toUnit={toUnit}
              conversion={conversion}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
              onSaveHistory={onSaveHistory}
            />
          </div>
      </Card>

      {/* All Category Equivalents Table */}
      <Card
        title={`All ${category.label} Equivalents`}
        subtitle={
          conversion.valid
            ? `Equivalent measurements for ${conversion.inputValue} ${fromUnit.symbol}`
            : 'Enter a valid amount above to view full category equivalents'
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {units.map((u) => {
            const res = conversion.valid
              ? convertMeasurement(amount, fromUnit, u)
              : null;
            const isTarget = u.id === toUnit.id;
            const isSource = u.id === fromUnit.id;

            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectToUnit(u.id)}
                className={`text-left p-3.5 rounded-xl border transition-all ${isTarget
                    ? 'bg-[#101827] text-white border-[#D6B875]'
                    : isSource
                      ? 'bg-[#D6B875]/15 text-[#101827] border-[#D6B875]/50'
                      : 'bg-[#FAFBFD] hover:bg-white text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]'
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${isTarget
                        ? 'bg-[#192536] text-[#D6B875]'
                        : 'bg-white border border-[#E5E9F0] text-[#5A6A80]'
                      }`}
                  >
                    {u.symbol}
                  </span>
                  {u.standard && (
                    <span
                      className={`text-[9px] font-semibold uppercase ${isTarget ? 'text-[#10B981]' : 'text-[#8392A7]'
                        }`}
                    >
                      {u.standard}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-2 text-base font-extrabold font-mono truncate ${isTarget ? 'text-[#D6B875]' : 'text-[#101827]'
                    }`}
                >
                  {res?.valid ? res.formattedOutput : '—'}
                </p>
                <p
                  className={`text-[11px] truncate mt-0.5 ${isTarget ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'
                    }`}
                >
                  {u.name}
                </p>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
