import { Zap, ArrowRight } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { QUICK_CONVERSIONS, getUnitById } from './unitDefinitions';
import { convertMeasurement } from './unitConversionEngine';
import type { MeasurementCategoryId } from './converterTypes';

interface QuickConversionsProps {
  onSelectQuickConversion: (
    category: MeasurementCategoryId,
    fromUnitId: string,
    toUnitId: string,
    amount: string
  ) => void;
}

export const QuickConversions = ({
  onSelectQuickConversion,
}: QuickConversionsProps) => {
  return (
    <Card
      title="Quick Conversion Tools"
      subtitle="Live engine-computed reference cards — click any card to load into the converter"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D6B875]/15 text-[#9A7B38] border border-[#D6B875]/30 text-[10px] font-bold uppercase">
          <Zap className="w-3 h-3" />
          Instant Load
        </span>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {QUICK_CONVERSIONS.map((item) => {
          const fromUnit = getUnitById(item.fromUnitId);
          const toUnit = getUnitById(item.toUnitId);
          if (!fromUnit || !toUnit) return null;

          const computed = convertMeasurement(item.amount, fromUnit, toUnit);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onSelectQuickConversion(
                  item.category,
                  item.fromUnitId,
                  item.toUnitId,
                  item.amount
                )
              }
              className="group text-left p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-white border border-[#E5E9F0] hover:border-[#D6B875] shadow-2xs transition-all flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-[#E5E9F0] text-[#5A6A80]">
                  {item.group}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#D6B875] group-hover:translate-x-0.5 transition-all" />
              </div>

              <div>
                <p className="text-xs font-bold text-[#101827]">{item.label}</p>
                <p className="text-sm font-extrabold font-mono text-[#10B981] mt-1">
                  {item.amount} {fromUnit.symbol} ={' '}
                  {computed.valid ? computed.formattedOutput : '—'} {toUnit.symbol}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};
