import type { MeasurementCategoryId } from '../converter/converterTypes';
import type { FinanceCategoryId, GstMode } from '../finance/financeTypes';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColorId = 'emerald' | 'blue' | 'purple' | 'gold';
export type LayoutDensity = 'comfortable' | 'compact';
export type SidebarDefaultState = 'expanded' | 'collapsed';
export type LanguageCode = 'en' | 'ml';

export type NumberFormatStyle = 'international' | 'indian';
export type DecimalSeparatorOption = '.' | ',';
export type ThousandSeparatorOption = ',' | '.' | ' ' | 'none';

export type DateFormatOption = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
export type TimeFormatOption = '12h' | '24h';
export type WeekStartDay = 'monday' | 'sunday' | 'saturday';
export type MeasurementSystem = 'metric' | 'imperial';

export type CalculationModeOption = 'standard' | 'precision';
export type ExchangeRateModeOption = 'automatic' | 'manual';
export type SmartCurrencyRateModeOption = 'automatic' | 'manual' | 'custom';
export type CurrencyPrecisionOption = 2 | 3 | 4 | 6;
export type MaxHistoryOption = 100 | 500 | 1000 | 5000 | 'unlimited';

export type DefaultCalculatorRoute =
  | '/calculator'
  | '/currency'
  | '/exchange-rates'
  | '/trade'
  | '/costing'
  | '/converter'
  | '/finance';

export interface FavoriteCurrencyPairSetting {
  from: string;
  to: string;
}

export interface GeneralPreferencesState {
  defaultCurrency: string;
  defaultCalculationMode: CalculationModeOption;
  defaultCalculator: DefaultCalculatorRoute;
  defaultMeasurementUnit: 'KG' | 'Gram' | 'Metric Ton' | 'Piece' | 'Box' | 'Bag' | 'Carton';
  defaultCountry: string;
  preferredLanguage: LanguageCode;
  dateFormat: DateFormatOption;
  timeFormat: TimeFormatOption;
  firstDayOfWeek: WeekStartDay;
}

export interface CurrencyPreferencesState {
  defaultBaseCurrency: string;
  defaultTargetCurrency: string;
  defaultExchangeRateMode: ExchangeRateModeOption;
  preferredCurrencies: string[];
  favoritePairs: FavoriteCurrencyPairSetting[];
  currencyDecimalPrecision: CurrencyPrecisionOption;
  autoRefreshRates: boolean;
}

export interface NumberPreferencesState {
  numberFormat: NumberFormatStyle;
  decimalSeparator: DecimalSeparatorOption;
  thousandSeparator: ThousandSeparatorOption;
  decimalPlaces: number; // 0..6
  automaticCalculation: boolean;
  showFormula: boolean;
  showIntermediateSteps: boolean;
  roundDisplayedResults: boolean;
  preserveFullInternalPrecision: boolean;
  percentagePrecision: number; // 0..6
}

export interface AppearancePreferencesState {
  theme: ThemeMode;
  accentColor: AccentColorId;
  layoutDensity: LayoutDensity;
  sidebarState: SidebarDefaultState;
  showWelcomeBanner: boolean;
  showQuickActions: boolean;
}

export interface RegionalPreferencesState {
  country: string;
  timeZone: string;
  dateFormat: DateFormatOption;
  numberFormat: NumberFormatStyle;
  measurementSystem: MeasurementSystem;
}

export interface CalculatorDefaultsState {
  smart: {
    defaultPrecision: number;
    keyboardInputEnabled: boolean;
    soundEnabled: boolean;
    defaultBaseCurrency: string;
    preferredTargetCurrencies: string[];
    defaultRateMode: SmartCurrencyRateModeOption;
    showConvertedValues: boolean;
    showAmountInWords: boolean;
    currencyDecimalPrecision: CurrencyPrecisionOption;
  };
  currency: {
    defaultSourceCurrency: string;
    defaultTargetCurrency: string;
    defaultRateMode: ExchangeRateModeOption;
  };
  trade: {
    defaultTradeCurrency: string;
    defaultCostingCurrency: string;
    defaultRateMode: ExchangeRateModeOption;
  };
  costing: {
    defaultCostingCurrency: string;
    defaultInvoiceCurrency: string;
    defaultWeightUnit: 'KG' | 'Gram' | 'Metric Ton';
    defaultPricingMethod: 'selling_price' | 'markup' | 'margin';
  };
  converter: {
    defaultCategory: MeasurementCategoryId;
    preferredWeightFrom: string;
    preferredWeightTo: string;
    preferredLengthFrom: string;
    preferredLengthTo: string;
  };
  finance: {
    defaultCurrency: string;
    defaultGstMode: GstMode;
    preferredCalculator: FinanceCategoryId;
  };
}

export interface PrivacyPreferencesState {
  autoSaveCalculations: boolean;
  keepHistory: boolean;
  maxHistoryRecords: MaxHistoryOption;
  confirmBeforeDelete: boolean;
  confirmBeforeClearAll: boolean;
}

export interface GlobalCalcSettings {
  schemaVersion: number;
  updatedAt: number;
  general: GeneralPreferencesState;
  currency: CurrencyPreferencesState;
  numbers: NumberPreferencesState;
  appearance: AppearancePreferencesState;
  regional: RegionalPreferencesState;
  calculators: CalculatorDefaultsState;
  privacy: PrivacyPreferencesState;
}

export interface SettingsBackupEnvelope {
  app: 'GLOBAL CALC';
  kind: 'settings';
  schemaVersion: number;
  exportedAt: string;
  settings: GlobalCalcSettings;
}

export type SettingsSectionId =
  | 'general'
  | 'currency'
  | 'numbers'
  | 'appearance'
  | 'language'
  | 'regional'
  | 'calculators'
  | 'privacy'
  | 'data'
  | 'about';
