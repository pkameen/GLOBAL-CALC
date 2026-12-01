import type { GlobalCalcSettings } from './settingsTypes';

export const SETTINGS_SCHEMA_VERSION = 1;
export const SETTINGS_STORAGE_KEY = 'global_calc_user_settings_v1';

export function createDefaultSettings(): GlobalCalcSettings {
  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    updatedAt: Date.now(),
    general: {
      defaultCurrency: 'INR',
      defaultCalculationMode: 'precision',
      defaultCalculator: '/calculator',
      defaultMeasurementUnit: 'KG',
      defaultCountry: 'India',
      preferredLanguage: 'en',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12h',
      firstDayOfWeek: 'monday',
    },
    currency: {
      defaultBaseCurrency: 'INR',
      defaultTargetCurrency: 'USD',
      defaultExchangeRateMode: 'automatic',
      preferredCurrencies: ['INR', 'USD', 'AED', 'EUR', 'GBP', 'SAR'],
      favoritePairs: [
        { from: 'USD', to: 'INR' },
        { from: 'AED', to: 'INR' },
        { from: 'EUR', to: 'INR' },
      ],
      currencyDecimalPrecision: 2,
      autoRefreshRates: true,
    },
    numbers: {
      numberFormat: 'indian',
      decimalSeparator: '.',
      thousandSeparator: ',',
      decimalPlaces: 2,
      automaticCalculation: true,
      showFormula: true,
      showIntermediateSteps: true,
      roundDisplayedResults: true,
      preserveFullInternalPrecision: true,
      percentagePrecision: 2,
    },
    appearance: {
      theme: 'light',
      accentColor: 'emerald',
      layoutDensity: 'comfortable',
      sidebarState: 'expanded',
      showWelcomeBanner: true,
      showQuickActions: true,
    },
    regional: {
      country: 'India',
      timeZone: 'Asia/Kolkata',
      dateFormat: 'DD/MM/YYYY',
      numberFormat: 'indian',
      measurementSystem: 'metric',
    },
    calculators: {
      smart: {
        defaultPrecision: 8,
        keyboardInputEnabled: true,
        soundEnabled: false,
        defaultBaseCurrency: 'INR',
        preferredTargetCurrencies: [
          'USD',
          'AED',
          'SAR',
          'QAR',
          'KWD',
          'OMR',
          'BHD',
          'EUR',
          'GBP',
        ],
        defaultRateMode: 'automatic',
        showConvertedValues: true,
        showAmountInWords: true,
        currencyDecimalPrecision: 2,
      },
      currency: {
        defaultSourceCurrency: 'USD',
        defaultTargetCurrency: 'INR',
        defaultRateMode: 'automatic',
      },
      trade: {
        defaultTradeCurrency: 'USD',
        defaultCostingCurrency: 'INR',
        defaultRateMode: 'automatic',
      },
      costing: {
        defaultCostingCurrency: 'INR',
        defaultInvoiceCurrency: 'USD',
        defaultWeightUnit: 'KG',
        defaultPricingMethod: 'selling_price',
      },
      converter: {
        defaultCategory: 'weight',
        preferredWeightFrom: 'kg',
        preferredWeightTo: 'g',
        preferredLengthFrom: 'm',
        preferredLengthTo: 'cm',
      },
      finance: {
        defaultCurrency: 'INR',
        defaultGstMode: 'add',
        preferredCalculator: 'gst',
      },
    },
    privacy: {
      autoSaveCalculations: true,
      keepHistory: true,
      maxHistoryRecords: 1000,
      confirmBeforeDelete: true,
      confirmBeforeClearAll: true,
    },
  };
}
