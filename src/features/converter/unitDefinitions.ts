import type {
  MeasurementCategoryDefinition,
  MeasurementCategoryId,
  QuickConversionItem,
  UnitDefinition,
} from './converterTypes';

export const MEASUREMENT_CATEGORIES: MeasurementCategoryDefinition[] = [
  {
    id: 'weight',
    label: 'Weight & Mass',
    shortLabel: 'Weight',
    description: 'Trade & export mass conversions (kg, g, MT, quintal, lb, oz)',
    baseUnitId: 'kg',
    iconName: 'Scale',
  },
  {
    id: 'length',
    label: 'Length & Distance',
    shortLabel: 'Length',
    description: 'Metric, imperial, and nautical distance units',
    baseUnitId: 'm',
    iconName: 'Ruler',
  },
  {
    id: 'area',
    label: 'Area',
    shortLabel: 'Area',
    description: 'Land, warehouse, and surface area measurements',
    baseUnitId: 'm2',
    iconName: 'Maximize2',
  },
  {
    id: 'volume',
    label: 'Volume & Capacity',
    shortLabel: 'Volume',
    description: 'Metric, US liquid, and Imperial capacity units',
    baseUnitId: 'L',
    iconName: 'Beaker',
  },
  {
    id: 'temperature',
    label: 'Temperature',
    shortLabel: 'Temp',
    description: 'Exact thermodynamic scales (°C, °F, K)',
    baseUnitId: 'K',
    iconName: 'Thermometer',
  },
  {
    id: 'time',
    label: 'Time',
    shortLabel: 'Time',
    description: 'Precise duration and standard calendar conventions',
    baseUnitId: 's',
    iconName: 'Clock',
  },
  {
    id: 'speed',
    label: 'Speed',
    shortLabel: 'Speed',
    description: 'Transit, logistics, and maritime speed units',
    baseUnitId: 'm_s',
    iconName: 'Gauge',
  },
  {
    id: 'storage',
    label: 'Digital Storage',
    shortLabel: 'Storage',
    description: 'Decimal SI (1000) vs Binary IEC (1024) storage units',
    baseUnitId: 'bit',
    iconName: 'HardDrive',
  },
  {
    id: 'pressure',
    label: 'Pressure',
    shortLabel: 'Pressure',
    description: 'Industrial, pneumatic, and atmospheric pressure',
    baseUnitId: 'Pa',
    iconName: 'Wind',
  },
  {
    id: 'energy',
    label: 'Energy',
    shortLabel: 'Energy',
    description: 'Thermal, electrical, and atomic energy units',
    baseUnitId: 'J',
    iconName: 'Flame',
  },
  {
    id: 'power',
    label: 'Power',
    shortLabel: 'Power',
    description: 'Electrical and mechanical power ratings',
    baseUnitId: 'W',
    iconName: 'Zap',
  },
  {
    id: 'dataRate',
    label: 'Data Transfer Speed',
    shortLabel: 'Bandwidth',
    description: 'Network bit rates (bps) vs byte throughput (B/s)',
    baseUnitId: 'bps',
    iconName: 'Wifi',
  },
];

export const UNIT_DEFINITIONS: UnitDefinition[] = [
  // A. Weight & Mass (Base: Kilogram kg)
  { id: 'kg', name: 'Kilogram', symbol: 'kg', category: 'weight', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'g', name: 'Gram', symbol: 'g', category: 'weight', toBaseNum: '0.001', standard: 'Metric', isPriority: true },
  { id: 't', name: 'Metric Ton', symbol: 't', category: 'weight', toBaseNum: '1000', standard: 'Metric', isPriority: true },
  { id: 'q', name: 'Quintal', symbol: 'q', category: 'weight', toBaseNum: '100', standard: 'Metric', note: '100 kg (widely used in spice & commodity trading)', isPriority: true },
  { id: 'lb', name: 'Pound', symbol: 'lb', category: 'weight', toBaseNum: '0.45359237', standard: 'Imperial', isPriority: true },
  { id: 'oz', name: 'Ounce', symbol: 'oz', category: 'weight', toBaseNum: '0.028349523125', standard: 'Imperial', isPriority: true },
  { id: 'mg', name: 'Milligram', symbol: 'mg', category: 'weight', toBaseNum: '0.000001', standard: 'Metric' },
  { id: 'ug', name: 'Microgram', symbol: 'µg', category: 'weight', toBaseNum: '0.000000001', standard: 'Metric' },
  { id: 'ct', name: 'Carat', symbol: 'ct', category: 'weight', toBaseNum: '0.0002', standard: 'Metric' },
  { id: 'st', name: 'Stone', symbol: 'st', category: 'weight', toBaseNum: '6.35029318', standard: 'Imperial' },

  // B. Length & Distance (Base: Meter m)
  { id: 'm', name: 'Meter', symbol: 'm', category: 'length', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'km', name: 'Kilometer', symbol: 'km', category: 'length', toBaseNum: '1000', standard: 'Metric', isPriority: true },
  { id: 'cm', name: 'Centimeter', symbol: 'cm', category: 'length', toBaseNum: '0.01', standard: 'Metric' },
  { id: 'mm', name: 'Millimeter', symbol: 'mm', category: 'length', toBaseNum: '0.001', standard: 'Metric' },
  { id: 'in', name: 'Inch', symbol: 'in', category: 'length', toBaseNum: '0.0254', standard: 'Imperial' },
  { id: 'ft', name: 'Foot', symbol: 'ft', category: 'length', toBaseNum: '0.3048', standard: 'Imperial', isPriority: true },
  { id: 'yd', name: 'Yard', symbol: 'yd', category: 'length', toBaseNum: '0.9144', standard: 'Imperial' },
  { id: 'mi', name: 'Mile', symbol: 'mi', category: 'length', toBaseNum: '1609.344', standard: 'Imperial', isPriority: true },
  { id: 'nmi', name: 'Nautical Mile', symbol: 'nmi', category: 'length', toBaseNum: '1852', standard: 'Convention' },

  // C. Area (Base: Square Meter m²)
  { id: 'm2', name: 'Square Meter', symbol: 'm²', category: 'area', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'ft2', name: 'Square Foot', symbol: 'ft²', category: 'area', toBaseNum: '0.09290304', standard: 'Imperial', isPriority: true },
  { id: 'yd2', name: 'Square Yard', symbol: 'yd²', category: 'area', toBaseNum: '0.83612736', standard: 'Imperial' },
  { id: 'km2', name: 'Square Kilometer', symbol: 'km²', category: 'area', toBaseNum: '1000000', standard: 'Metric' },
  { id: 'cm2', name: 'Square Centimeter', symbol: 'cm²', category: 'area', toBaseNum: '0.0001', standard: 'Metric' },
  { id: 'mm2', name: 'Square Millimeter', symbol: 'mm²', category: 'area', toBaseNum: '0.000001', standard: 'Metric' },
  { id: 'ha', name: 'Hectare', symbol: 'ha', category: 'area', toBaseNum: '10000', standard: 'Metric', isPriority: true },
  { id: 'ac', name: 'Acre', symbol: 'ac', category: 'area', toBaseNum: '4046.8564224', standard: 'Imperial', isPriority: true },

  // D. Volume & Capacity (Base: Liter L)
  { id: 'L', name: 'Liter', symbol: 'L', category: 'volume', toBaseNum: '1', standard: 'Metric', isPriority: true },
  { id: 'mL', name: 'Milliliter', symbol: 'mL', category: 'volume', toBaseNum: '0.001', standard: 'Metric', isPriority: true },
  { id: 'cm3', name: 'Cubic Centimeter', symbol: 'cm³', category: 'volume', toBaseNum: '0.001', standard: 'Metric' },
  { id: 'm3', name: 'Cubic Meter', symbol: 'm³', category: 'volume', toBaseNum: '1000', standard: 'SI' },
  { id: 'us_gal', name: 'US Gallon', symbol: 'US gal', category: 'volume', toBaseNum: '3.785411784', standard: 'US', note: 'US Liquid Gallon (231 in³)', isPriority: true },
  { id: 'imp_gal', name: 'Imperial Gallon', symbol: 'Imp gal', category: 'volume', toBaseNum: '4.54609', standard: 'Imperial', note: 'UK / Imperial Gallon (4.54609 L)', isPriority: true },
  { id: 'us_fl_oz', name: 'US Fluid Ounce', symbol: 'US fl oz', category: 'volume', toBaseNum: '0.0295735295625', standard: 'US', note: '1/128 US Gallon' },
  { id: 'us_cup', name: 'US Cup', symbol: 'cup', category: 'volume', toBaseNum: '0.2365882365', standard: 'US', note: 'US Legal/Customary Cup (8 US fl oz)' },
  { id: 'us_pt', name: 'US Liquid Pint', symbol: 'US pt', category: 'volume', toBaseNum: '0.473176473', standard: 'US', note: '1/8 US Gallon' },
  { id: 'us_qt', name: 'US Liquid Quart', symbol: 'US qt', category: 'volume', toBaseNum: '0.946352946', standard: 'US', note: '1/4 US Gallon' },

  // E. Temperature (Special formula handling in unitConversionEngine.ts)
  { id: 'C', name: 'Celsius', symbol: '°C', category: 'temperature', toBaseNum: '1', standard: 'Metric', isPriority: true },
  { id: 'F', name: 'Fahrenheit', symbol: '°F', category: 'temperature', toBaseNum: '1', standard: 'US', isPriority: true },
  { id: 'K', name: 'Kelvin', symbol: 'K', category: 'temperature', toBaseNum: '1', standard: 'SI' },

  // F. Time (Base: Second s)
  { id: 'ms', name: 'Millisecond', symbol: 'ms', category: 'time', toBaseNum: '0.001', standard: 'SI' },
  { id: 's', name: 'Second', symbol: 's', category: 'time', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'min', name: 'Minute', symbol: 'min', category: 'time', toBaseNum: '60', standard: 'Convention', isPriority: true },
  { id: 'h', name: 'Hour', symbol: 'h', category: 'time', toBaseNum: '3600', standard: 'Convention', isPriority: true },
  { id: 'd', name: 'Day', symbol: 'd', category: 'time', toBaseNum: '86400', standard: 'Convention', isPriority: true },
  { id: 'wk', name: 'Week', symbol: 'wk', category: 'time', toBaseNum: '604800', standard: 'Convention' },
  { id: 'mo', name: 'Month (30-day average)', symbol: 'mo', category: 'time', toBaseNum: '2592000', standard: 'Convention', note: '30-day average (30 × 86,400 s)' },
  { id: 'yr', name: 'Year (365-day convention)', symbol: 'yr', category: 'time', toBaseNum: '31536000', standard: 'Convention', note: '365-day standard year (365 × 86,400 s)' },

  // G. Speed (Base: Meter per Second m/s)
  { id: 'm_s', name: 'Meter per Second', symbol: 'm/s', category: 'speed', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'km_h', name: 'Kilometer per Hour', symbol: 'km/h', category: 'speed', toBaseNum: '1', toBaseDen: '3.6', standard: 'Metric', isPriority: true },
  { id: 'mph', name: 'Mile per Hour', symbol: 'mph', category: 'speed', toBaseNum: '0.44704', standard: 'Imperial', isPriority: true },
  { id: 'kn', name: 'Knot', symbol: 'kn', category: 'speed', toBaseNum: '1852', toBaseDen: '3600', standard: 'Convention', note: '1 nautical mile per hour' },
  { id: 'ft_s', name: 'Foot per Second', symbol: 'ft/s', category: 'speed', toBaseNum: '0.3048', standard: 'Imperial' },

  // H. Digital Storage (Base: Bit b)
  { id: 'bit', name: 'Bit', symbol: 'b', category: 'storage', toBaseNum: '1', standard: 'IEC' },
  { id: 'byte', name: 'Byte', symbol: 'B', category: 'storage', toBaseNum: '8', standard: 'IEC', isPriority: true },
  // Decimal SI (1000-based)
  { id: 'KB', name: 'Kilobyte (Decimal SI)', symbol: 'KB', category: 'storage', toBaseNum: '8000', standard: 'SI', note: '1,000 Bytes (Decimal SI)' },
  { id: 'MB', name: 'Megabyte (Decimal SI)', symbol: 'MB', category: 'storage', toBaseNum: '8000000', standard: 'SI', note: '1,000² Bytes (Decimal SI)', isPriority: true },
  { id: 'GB', name: 'Gigabyte (Decimal SI)', symbol: 'GB', category: 'storage', toBaseNum: '8000000000', standard: 'SI', note: '1,000³ Bytes (Decimal SI)', isPriority: true },
  { id: 'TB', name: 'Terabyte (Decimal SI)', symbol: 'TB', category: 'storage', toBaseNum: '8000000000000', standard: 'SI', note: '1,000⁴ Bytes (Decimal SI)' },
  { id: 'PB', name: 'Petabyte (Decimal SI)', symbol: 'PB', category: 'storage', toBaseNum: '8000000000000000', standard: 'SI', note: '1,000⁵ Bytes (Decimal SI)' },
  // Binary IEC (1024-based)
  { id: 'KiB', name: 'Kibibyte (Binary IEC)', symbol: 'KiB', category: 'storage', toBaseNum: '8192', standard: 'IEC', note: '1,024 Bytes (2¹⁰ B)' },
  { id: 'MiB', name: 'Mebibyte (Binary IEC)', symbol: 'MiB', category: 'storage', toBaseNum: '8388608', standard: 'IEC', note: '1,024² Bytes (2²⁰ B)' },
  { id: 'GiB', name: 'Gibibyte (Binary IEC)', symbol: 'GiB', category: 'storage', toBaseNum: '8589934592', standard: 'IEC', note: '1,024³ Bytes (2³⁰ B)', isPriority: true },
  { id: 'TiB', name: 'Tebibyte (Binary IEC)', symbol: 'TiB', category: 'storage', toBaseNum: '8796093022208', standard: 'IEC', note: '1,024⁴ Bytes (2⁴⁰ B)' },

  // I. Pressure (Base: Pascal Pa)
  { id: 'Pa', name: 'Pascal', symbol: 'Pa', category: 'pressure', toBaseNum: '1', standard: 'SI' },
  { id: 'kPa', name: 'Kilopascal', symbol: 'kPa', category: 'pressure', toBaseNum: '1000', standard: 'SI', isPriority: true },
  { id: 'bar', name: 'Bar', symbol: 'bar', category: 'pressure', toBaseNum: '100000', standard: 'Metric', isPriority: true },
  { id: 'mbar', name: 'Millibar', symbol: 'mbar', category: 'pressure', toBaseNum: '100', standard: 'Metric' },
  { id: 'psi', name: 'Pound per Square Inch', symbol: 'psi', category: 'pressure', toBaseNum: '6894.757293168361', standard: 'Imperial', isPriority: true },
  { id: 'atm', name: 'Atmosphere', symbol: 'atm', category: 'pressure', toBaseNum: '101325', standard: 'Convention' },
  { id: 'Torr', name: 'Torr', symbol: 'Torr', category: 'pressure', toBaseNum: '101325', toBaseDen: '760', standard: 'Convention' },

  // J. Energy (Base: Joule J)
  { id: 'J', name: 'Joule', symbol: 'J', category: 'energy', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'kJ', name: 'Kilojoule', symbol: 'kJ', category: 'energy', toBaseNum: '1000', standard: 'SI', isPriority: true },
  { id: 'cal', name: 'Calorie (Thermochemical)', symbol: 'cal', category: 'energy', toBaseNum: '4.184', standard: 'Metric' },
  { id: 'kcal', name: 'Kilocalorie', symbol: 'kcal', category: 'energy', toBaseNum: '4184', standard: 'Metric', isPriority: true },
  { id: 'Wh', name: 'Watt-hour', symbol: 'Wh', category: 'energy', toBaseNum: '3600', standard: 'Metric' },
  { id: 'kWh', name: 'Kilowatt-hour', symbol: 'kWh', category: 'energy', toBaseNum: '3600000', standard: 'Metric', isPriority: true },
  { id: 'eV', name: 'Electronvolt', symbol: 'eV', category: 'energy', toBaseNum: '1.602176634e-19', standard: 'SI' },

  // K. Power (Base: Watt W)
  { id: 'W', name: 'Watt', symbol: 'W', category: 'power', toBaseNum: '1', standard: 'SI', isPriority: true },
  { id: 'kW', name: 'Kilowatt', symbol: 'kW', category: 'power', toBaseNum: '1000', standard: 'SI', isPriority: true },
  { id: 'MW', name: 'Megawatt', symbol: 'MW', category: 'power', toBaseNum: '1000000', standard: 'SI' },
  { id: 'hp', name: 'Horsepower (Mechanical)', symbol: 'hp', category: 'power', toBaseNum: '745.6998715822702', standard: 'Imperial', isPriority: true },

  // L. Data Transfer Speed (Base: Bit per Second bps)
  { id: 'bps', name: 'Bit per Second', symbol: 'bps', category: 'dataRate', toBaseNum: '1', standard: 'SI' },
  { id: 'kbps', name: 'Kilobit per Second', symbol: 'kbps', category: 'dataRate', toBaseNum: '1000', standard: 'SI', note: '1,000 bits/sec' },
  { id: 'Mbps', name: 'Megabit per Second', symbol: 'Mbps', category: 'dataRate', toBaseNum: '1000000', standard: 'SI', note: '1,000,000 bits/sec', isPriority: true },
  { id: 'Gbps', name: 'Gigabit per Second', symbol: 'Gbps', category: 'dataRate', toBaseNum: '1000000000', standard: 'SI', note: '1,000,000,000 bits/sec' },
  { id: 'Bps', name: 'Byte per Second', symbol: 'B/s', category: 'dataRate', toBaseNum: '8', standard: 'IEC', note: '8 bits/sec' },
  { id: 'KBps', name: 'Kilobyte per Second', symbol: 'KB/s', category: 'dataRate', toBaseNum: '8000', standard: 'SI', note: '8,000 bits/sec' },
  { id: 'MBps', name: 'Megabyte per Second', symbol: 'MB/s', category: 'dataRate', toBaseNum: '8000000', standard: 'SI', note: '8,000,000 bits/sec', isPriority: true },
];

export const QUICK_CONVERSIONS: QuickConversionItem[] = [
  { id: 'qc_kg_g', category: 'weight', fromUnitId: 'kg', toUnitId: 'g', amount: '1', label: '1 KG to Gram', group: 'Weight' },
  { id: 'qc_kg_lb', category: 'weight', fromUnitId: 'kg', toUnitId: 'lb', amount: '1', label: '1 KG to Pound', group: 'Weight' },
  { id: 'qc_t_kg', category: 'weight', fromUnitId: 't', toUnitId: 'kg', amount: '1', label: '1 Metric Ton to KG', group: 'Weight' },
  { id: 'qc_q_kg', category: 'weight', fromUnitId: 'q', toUnitId: 'kg', amount: '1', label: '1 Quintal to KG', group: 'Weight' },
  { id: 'qc_m_ft', category: 'length', fromUnitId: 'm', toUnitId: 'ft', amount: '1', label: 'Meter to Feet', group: 'Length' },
  { id: 'qc_km_mi', category: 'length', fromUnitId: 'km', toUnitId: 'mi', amount: '1', label: 'Kilometer to Mile', group: 'Length' },
  { id: 'qc_l_ml', category: 'volume', fromUnitId: 'L', toUnitId: 'mL', amount: '1', label: 'Liter to Milliliter', group: 'Volume' },
  { id: 'qc_l_gal', category: 'volume', fromUnitId: 'L', toUnitId: 'us_gal', amount: '1', label: 'Liter to US Gallon', group: 'Volume' },
  { id: 'qc_c_f', category: 'temperature', fromUnitId: 'C', toUnitId: 'F', amount: '1', label: 'Celsius to Fahrenheit', group: 'Temperature' },
  { id: 'qc_gb_mb', category: 'storage', fromUnitId: 'GB', toUnitId: 'MB', amount: '1', label: 'GB to MB (SI)', group: 'Data' },
  { id: 'qc_gb_gib', category: 'storage', fromUnitId: 'GB', toUnitId: 'GiB', amount: '1', label: 'GB to GiB (IEC)', group: 'Data' },
];

export function getUnitsByCategory(category: MeasurementCategoryId): UnitDefinition[] {
  return UNIT_DEFINITIONS.filter((u) => u.category === category);
}

export function getUnitById(id: string): UnitDefinition | undefined {
  return UNIT_DEFINITIONS.find((u) => u.id === id);
}

export function getCategoryById(id: MeasurementCategoryId): MeasurementCategoryDefinition {
  return (
    MEASUREMENT_CATEGORIES.find((c) => c.id === id) || MEASUREMENT_CATEGORIES[0]
  );
}
