export type MeasurementCategoryId =
  | 'weight'
  | 'length'
  | 'area'
  | 'volume'
  | 'temperature'
  | 'time'
  | 'speed'
  | 'storage'
  | 'pressure'
  | 'energy'
  | 'power'
  | 'dataRate';

export type UnitStandardBadge = 'SI' | 'IEC' | 'US' | 'Imperial' | 'Metric' | 'Convention';

export interface UnitDefinition {
  id: string;
  name: string;
  symbol: string;
  category: MeasurementCategoryId;
  /** Rational conversion factor to category base unit: numerator / denominator */
  toBaseNum: string;
  toBaseDen?: string;
  standard?: UnitStandardBadge;
  note?: string;
  isPriority?: boolean;
}

export interface MeasurementCategoryDefinition {
  id: MeasurementCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  baseUnitId: string;
  iconName:
    | 'Scale'
    | 'Ruler'
    | 'Maximize2'
    | 'Beaker'
    | 'Thermometer'
    | 'Clock'
    | 'Gauge'
    | 'HardDrive'
    | 'Wind'
    | 'Flame'
    | 'Zap'
    | 'Wifi';
}

export interface UnitConversionResult {
  valid: boolean;
  inputValue: string;
  outputValue: string;
  formattedOutput: string;
  formulaText: string;
  inverseFormulaText: string;
  unitRatioText: string;
  error?: string;
  warning?: string;
}

export interface QuickConversionItem {
  id: string;
  category: MeasurementCategoryId;
  fromUnitId: string;
  toUnitId: string;
  amount: string;
  label: string;
  group: 'Weight' | 'Length' | 'Volume' | 'Temperature' | 'Data';
}

export interface ConversionHistoryRecord {
  id: string;
  category: MeasurementCategoryId;
  categoryLabel: string;
  amount: string;
  fromUnitId: string;
  fromUnitName: string;
  fromSymbol: string;
  toUnitId: string;
  toUnitName: string;
  toSymbol: string;
  result: string;
  formattedResult: string;
  timestamp: number;
}

export interface FavoriteConversionItem {
  id: string;
  category: MeasurementCategoryId;
  fromUnitId: string;
  toUnitId: string;
  createdAt: number;
}
