import {
  Scale,
  Ruler,
  Maximize2,
  Beaker,
  Thermometer,
  Clock,
  Gauge,
  HardDrive,
  Wind,
  Flame,
  Zap,
  Wifi,
} from 'lucide-react';
import { MEASUREMENT_CATEGORIES } from './unitDefinitions';
import type {
  MeasurementCategoryDefinition,
  MeasurementCategoryId,
} from './converterTypes';

interface UnitCategorySelectorProps {
  selectedCategory: MeasurementCategoryId;
  onSelectCategory: (category: MeasurementCategoryId) => void;
}

const ICON_MAP: Record<MeasurementCategoryDefinition['iconName'], typeof Scale> = {
  Scale,
  Ruler,
  Maximize2,
  Beaker,
  Thermometer,
  Clock,
  Gauge,
  HardDrive,
  Wind,
  Flame,
  Zap,
  Wifi,
};

export const UnitCategorySelector = ({
  selectedCategory,
  onSelectCategory,
}: UnitCategorySelectorProps) => {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5"
      role="tablist"
      aria-label="Measurement categories"
    >
      {MEASUREMENT_CATEGORIES.map((cat) => {
        const Icon = ICON_MAP[cat.iconName];
        const isActive = cat.id === selectedCategory;

        const buttonClass = isActive
          ? 'bg-[#101827] text-white border-[#D6B875] shadow-md'
          : 'bg-white hover:bg-[#FAFBFD] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]/60 shadow-2xs';

        const iconBoxClass = isActive
          ? 'bg-[#192536] text-[#D6B875]'
          : 'bg-[#F5F7FA] text-[#5A6A80]';

        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectCategory(cat.id)}
            className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${buttonClass}`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold block truncate">{cat.label}</span>
              <span
                className={`text-[10px] block truncate ${
                  isActive ? 'text-[#CBD5E1]' : 'text-[#8392A7]'
                }`}
              >
                {cat.shortLabel}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
