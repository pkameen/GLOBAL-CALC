import { createDefaultSettings, SETTINGS_SCHEMA_VERSION } from './settingsDefaults';
import type {
  AccentColorId,
  CalculationModeOption,
  CurrencyPrecisionOption,
  DateFormatOption,
  DecimalSeparatorOption,
  DefaultCalculatorRoute,
  ExchangeRateModeOption,
  SmartCurrencyRateModeOption,
  GlobalCalcSettings,
  LanguageCode,
  LayoutDensity,
  MaxHistoryOption,
  MeasurementSystem,
  NumberFormatStyle,
  SidebarDefaultState,
  ThemeMode,
  ThousandSeparatorOption,
  TimeFormatOption,
  WeekStartDay,
} from './settingsTypes';

const ALLOWED_THEMES: ThemeMode[] = ['light', 'dark', 'system'];
const ALLOWED_ACCENTS: AccentColorId[] = ['emerald', 'blue', 'purple', 'gold'];
const ALLOWED_DENSITIES: LayoutDensity[] = ['comfortable', 'compact'];
const ALLOWED_SIDEBAR_STATES: SidebarDefaultState[] = ['expanded', 'collapsed'];
const ALLOWED_LANGUAGES: LanguageCode[] = ['en', 'ml'];
const ALLOWED_NUMBER_FORMATS: NumberFormatStyle[] = ['international', 'indian'];
const ALLOWED_DEC_SEP: DecimalSeparatorOption[] = ['.', ','];
const ALLOWED_THOUS_SEP: ThousandSeparatorOption[] = [',', '.', ' ', 'none'];
const ALLOWED_DATE_FORMATS: DateFormatOption[] = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
const ALLOWED_TIME_FORMATS: TimeFormatOption[] = ['12h', '24h'];
const ALLOWED_WEEK_DAYS: WeekStartDay[] = ['monday', 'sunday', 'saturday'];
const ALLOWED_MEASUREMENT_SYSTEMS: MeasurementSystem[] = ['metric', 'imperial'];
const ALLOWED_CALC_MODES: CalculationModeOption[] = ['standard', 'precision'];
const ALLOWED_FX_MODES: ExchangeRateModeOption[] = ['automatic', 'manual'];
const ALLOWED_SMART_FX_MODES: SmartCurrencyRateModeOption[] = ['automatic', 'manual', 'custom'];
const ALLOWED_CURR_PRECISIONS: CurrencyPrecisionOption[] = [2, 3, 4, 6];
const ALLOWED_MAX_HISTORY: MaxHistoryOption[] = [100, 500, 1000, 5000, 'unlimited'];
const ALLOWED_CALC_ROUTES: DefaultCalculatorRoute[] = [
  '/calculator',
  '/currency',
  '/exchange-rates',
  '/trade',
  '/costing',
  '/converter',
  '/finance',
];

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function pickEnum<T>(val: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(val as T) ? (val as T) : fallback;
}

function pickString(val: unknown, fallback: string, minLen = 1): string {
  return typeof val === 'string' && val.trim().length >= minLen ? val.trim() : fallback;
}

function pickCurrency(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^[A-Za-z]{3}$/.test(val.trim())) {
    return val.trim().toUpperCase();
  }
  return fallback;
}

function pickBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function pickInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max) {
    return val;
  }
  return fallback;
}

/**
 * Safely merges & migrates any partial or legacy settings object into a complete, valid GlobalCalcSettings object.
 */
export function sanitizeSettings(raw: unknown): GlobalCalcSettings {
  const defaults = createDefaultSettings();
  const obj = asRecord(raw);

  // Backward-compatible flat legacy settings detection (from old UserSettings interface)
  const hasFlatLegacy =
    !obj.general &&
    (typeof obj.baseCurrency === 'string' ||
      typeof obj.decimals === 'number' ||
      typeof obj.autoSaveHistory === 'boolean' ||
      typeof obj.theme === 'string');

  if (hasFlatLegacy) {
    const legacyBase = pickCurrency(obj.baseCurrency, defaults.general.defaultCurrency);
    const legacyDec = pickInt(obj.decimals, 0, 6, defaults.numbers.decimalPlaces);
    const legacyCurrPrec = pickEnum(
      obj.decimals,
      ALLOWED_CURR_PRECISIONS,
      defaults.currency.currencyDecimalPrecision
    );
    const legacyTheme = pickEnum(obj.theme, ALLOWED_THEMES, defaults.appearance.theme);
    return {
      ...defaults,
      general: {
        ...defaults.general,
        defaultCurrency: legacyBase,
      },
      currency: {
        ...defaults.currency,
        defaultBaseCurrency: legacyBase,
        currencyDecimalPrecision: legacyCurrPrec,
      },
      numbers: {
        ...defaults.numbers,
        decimalPlaces: legacyDec,
      },
      appearance: {
        ...defaults.appearance,
        theme: legacyTheme,
      },
      calculators: {
        ...defaults.calculators,
        smart: {
          ...defaults.calculators.smart,
          soundEnabled: pickBool(obj.soundEnabled, defaults.calculators.smart.soundEnabled),
        },
        finance: {
          ...defaults.calculators.finance,
          defaultCurrency: legacyBase,
        },
      },
      privacy: {
        ...defaults.privacy,
        autoSaveCalculations: pickBool(
          obj.autoSaveHistory,
          defaults.privacy.autoSaveCalculations
        ),
      },
    };
  }

  const g = asRecord(obj.general);
  const c = asRecord(obj.currency);
  const n = asRecord(obj.numbers);
  const a = asRecord(obj.appearance);
  const r = asRecord(obj.regional);
  const calcs = asRecord(obj.calculators);
  const smart = asRecord(calcs.smart);
  const cConv = asRecord(calcs.currency);
  const trade = asRecord(calcs.trade);
  const costing = asRecord(calcs.costing);
  const conv = asRecord(calcs.converter);
  const fin = asRecord(calcs.finance);
  const p = asRecord(obj.privacy);

  const preferredCurrencies = Array.isArray(c.preferredCurrencies)
    ? Array.from(
        new Set(
          c.preferredCurrencies
            .filter((x): x is string => typeof x === 'string' && /^[A-Za-z]{3}$/.test(x.trim()))
            .map((x) => x.trim().toUpperCase())
        )
      )
    : defaults.currency.preferredCurrencies;

  const favoritePairs = Array.isArray(c.favoritePairs)
    ? c.favoritePairs
        .map((pair) => {
          const pr = asRecord(pair);
          const from = pickCurrency(pr.from, '');
          const to = pickCurrency(pr.to, '');
          return from && to && from !== to ? { from, to } : null;
        })
        .filter((x): x is { from: string; to: string } => x !== null)
    : defaults.currency.favoritePairs;

  const smartTargetCurrencies = Array.isArray(smart.preferredTargetCurrencies)
    ? Array.from(
        new Set(
          smart.preferredTargetCurrencies
            .filter((x): x is string => typeof x === 'string' && /^[A-Za-z]{3}$/.test(x.trim()))
            .map((x) => x.trim().toUpperCase())
        )
      )
    : defaults.calculators.smart.preferredTargetCurrencies;

  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
    general: {
      defaultCurrency: pickCurrency(g.defaultCurrency, defaults.general.defaultCurrency),
      defaultCalculationMode: pickEnum(
        g.defaultCalculationMode,
        ALLOWED_CALC_MODES,
        defaults.general.defaultCalculationMode
      ),
      defaultCalculator: pickEnum(
        g.defaultCalculator,
        ALLOWED_CALC_ROUTES,
        defaults.general.defaultCalculator
      ),
      defaultMeasurementUnit: pickEnum(
        g.defaultMeasurementUnit,
        ['KG', 'Gram', 'Metric Ton', 'Piece', 'Box', 'Bag', 'Carton'] as const,
        defaults.general.defaultMeasurementUnit
      ),
      defaultCountry: pickString(g.defaultCountry, defaults.general.defaultCountry),
      preferredLanguage: pickEnum(
        g.preferredLanguage,
        ALLOWED_LANGUAGES,
        defaults.general.preferredLanguage
      ),
      dateFormat: pickEnum(g.dateFormat, ALLOWED_DATE_FORMATS, defaults.general.dateFormat),
      timeFormat: pickEnum(g.timeFormat, ALLOWED_TIME_FORMATS, defaults.general.timeFormat),
      firstDayOfWeek: pickEnum(
        g.firstDayOfWeek,
        ALLOWED_WEEK_DAYS,
        defaults.general.firstDayOfWeek
      ),
    },
    currency: {
      defaultBaseCurrency: pickCurrency(
        c.defaultBaseCurrency,
        defaults.currency.defaultBaseCurrency
      ),
      defaultTargetCurrency: pickCurrency(
        c.defaultTargetCurrency,
        defaults.currency.defaultTargetCurrency
      ),
      defaultExchangeRateMode: pickEnum(
        c.defaultExchangeRateMode,
        ALLOWED_FX_MODES,
        defaults.currency.defaultExchangeRateMode
      ),
      preferredCurrencies:
        preferredCurrencies.length > 0
          ? preferredCurrencies
          : defaults.currency.preferredCurrencies,
      favoritePairs:
        favoritePairs.length > 0 ? favoritePairs : defaults.currency.favoritePairs,
      currencyDecimalPrecision: pickEnum(
        c.currencyDecimalPrecision,
        ALLOWED_CURR_PRECISIONS,
        defaults.currency.currencyDecimalPrecision
      ),
      autoRefreshRates: pickBool(c.autoRefreshRates, defaults.currency.autoRefreshRates),
    },
    numbers: {
      numberFormat: pickEnum(
        n.numberFormat,
        ALLOWED_NUMBER_FORMATS,
        defaults.numbers.numberFormat
      ),
      decimalSeparator: pickEnum(
        n.decimalSeparator,
        ALLOWED_DEC_SEP,
        defaults.numbers.decimalSeparator
      ),
      thousandSeparator: pickEnum(
        n.thousandSeparator,
        ALLOWED_THOUS_SEP,
        defaults.numbers.thousandSeparator
      ),
      decimalPlaces: pickInt(n.decimalPlaces, 0, 6, defaults.numbers.decimalPlaces),
      automaticCalculation: pickBool(
        n.automaticCalculation,
        defaults.numbers.automaticCalculation
      ),
      showFormula: pickBool(n.showFormula, defaults.numbers.showFormula),
      showIntermediateSteps: pickBool(
        n.showIntermediateSteps,
        defaults.numbers.showIntermediateSteps
      ),
      roundDisplayedResults: pickBool(
        n.roundDisplayedResults,
        defaults.numbers.roundDisplayedResults
      ),
      preserveFullInternalPrecision: pickBool(
        n.preserveFullInternalPrecision,
        defaults.numbers.preserveFullInternalPrecision
      ),
      percentagePrecision: pickInt(
        n.percentagePrecision,
        0,
        6,
        defaults.numbers.percentagePrecision
      ),
    },
    appearance: {
      theme: pickEnum(a.theme, ALLOWED_THEMES, defaults.appearance.theme),
      accentColor: pickEnum(
        a.accentColor,
        ALLOWED_ACCENTS,
        defaults.appearance.accentColor
      ),
      layoutDensity: pickEnum(
        a.layoutDensity,
        ALLOWED_DENSITIES,
        defaults.appearance.layoutDensity
      ),
      sidebarState: pickEnum(
        a.sidebarState,
        ALLOWED_SIDEBAR_STATES,
        defaults.appearance.sidebarState
      ),
      showWelcomeBanner: pickBool(
        a.showWelcomeBanner,
        defaults.appearance.showWelcomeBanner
      ),
      showQuickActions: pickBool(
        a.showQuickActions,
        defaults.appearance.showQuickActions
      ),
    },
    regional: {
      country: pickString(r.country, defaults.regional.country),
      timeZone: pickString(r.timeZone, defaults.regional.timeZone),
      dateFormat: pickEnum(r.dateFormat, ALLOWED_DATE_FORMATS, defaults.regional.dateFormat),
      numberFormat: pickEnum(
        r.numberFormat,
        ALLOWED_NUMBER_FORMATS,
        defaults.regional.numberFormat
      ),
      measurementSystem: pickEnum(
        r.measurementSystem,
        ALLOWED_MEASUREMENT_SYSTEMS,
        defaults.regional.measurementSystem
      ),
    },
    calculators: {
      smart: {
        defaultPrecision: pickInt(
          smart.defaultPrecision,
          2,
          16,
          defaults.calculators.smart.defaultPrecision
        ),
        keyboardInputEnabled: pickBool(
          smart.keyboardInputEnabled,
          defaults.calculators.smart.keyboardInputEnabled
        ),
        soundEnabled: pickBool(
          smart.soundEnabled,
          defaults.calculators.smart.soundEnabled
        ),
        defaultBaseCurrency: pickCurrency(
          smart.defaultBaseCurrency,
          defaults.calculators.smart.defaultBaseCurrency
        ),
        preferredTargetCurrencies:
          smartTargetCurrencies.length > 0
            ? smartTargetCurrencies
            : defaults.calculators.smart.preferredTargetCurrencies,
        defaultRateMode: pickEnum(
          smart.defaultRateMode,
          ALLOWED_SMART_FX_MODES,
          defaults.calculators.smart.defaultRateMode
        ),
        showConvertedValues: pickBool(
          smart.showConvertedValues,
          defaults.calculators.smart.showConvertedValues
        ),
        showAmountInWords: pickBool(
          smart.showAmountInWords,
          defaults.calculators.smart.showAmountInWords
        ),
        currencyDecimalPrecision: pickEnum(
          smart.currencyDecimalPrecision,
          ALLOWED_CURR_PRECISIONS,
          defaults.calculators.smart.currencyDecimalPrecision
        ),
      },
      currency: {
        defaultSourceCurrency: pickCurrency(
          cConv.defaultSourceCurrency,
          defaults.calculators.currency.defaultSourceCurrency
        ),
        defaultTargetCurrency: pickCurrency(
          cConv.defaultTargetCurrency,
          defaults.calculators.currency.defaultTargetCurrency
        ),
        defaultRateMode: pickEnum(
          cConv.defaultRateMode,
          ALLOWED_FX_MODES,
          defaults.calculators.currency.defaultRateMode
        ),
      },
      trade: {
        defaultTradeCurrency: pickCurrency(
          trade.defaultTradeCurrency,
          defaults.calculators.trade.defaultTradeCurrency
        ),
        defaultCostingCurrency: pickCurrency(
          trade.defaultCostingCurrency,
          defaults.calculators.trade.defaultCostingCurrency
        ),
        defaultRateMode: pickEnum(
          trade.defaultRateMode,
          ALLOWED_FX_MODES,
          defaults.calculators.trade.defaultRateMode
        ),
      },
      costing: {
        defaultCostingCurrency: pickCurrency(
          costing.defaultCostingCurrency,
          defaults.calculators.costing.defaultCostingCurrency
        ),
        defaultInvoiceCurrency: pickCurrency(
          costing.defaultInvoiceCurrency,
          defaults.calculators.costing.defaultInvoiceCurrency
        ),
        defaultWeightUnit: pickEnum(
          costing.defaultWeightUnit,
          ['KG', 'Gram', 'Metric Ton'] as const,
          defaults.calculators.costing.defaultWeightUnit
        ),
        defaultPricingMethod: pickEnum(
          costing.defaultPricingMethod,
          ['selling_price', 'markup', 'margin'] as const,
          defaults.calculators.costing.defaultPricingMethod
        ),
      },
      converter: {
        defaultCategory: pickEnum(
          conv.defaultCategory,
          [
            'weight',
            'length',
            'area',
            'volume',
            'temperature',
            'time',
            'speed',
            'storage',
            'pressure',
            'energy',
            'power',
            'dataRate',
          ] as const,
          defaults.calculators.converter.defaultCategory
        ),
        preferredWeightFrom: pickString(
          conv.preferredWeightFrom,
          defaults.calculators.converter.preferredWeightFrom
        ),
        preferredWeightTo: pickString(
          conv.preferredWeightTo,
          defaults.calculators.converter.preferredWeightTo
        ),
        preferredLengthFrom: pickString(
          conv.preferredLengthFrom,
          defaults.calculators.converter.preferredLengthFrom
        ),
        preferredLengthTo: pickString(
          conv.preferredLengthTo,
          defaults.calculators.converter.preferredLengthTo
        ),
      },
      finance: {
        defaultCurrency: pickCurrency(
          fin.defaultCurrency,
          defaults.calculators.finance.defaultCurrency
        ),
        defaultGstMode: pickEnum(
          fin.defaultGstMode,
          ['add', 'remove', 'breakdown'] as const,
          defaults.calculators.finance.defaultGstMode
        ),
        preferredCalculator: pickEnum(
          fin.preferredCalculator,
          [
            'gst',
            'profit_loss',
            'margin_markup',
            'discount',
            'commission',
            'interest',
            'loan_emi',
            'tax',
            'break_even',
            'business',
          ] as const,
          defaults.calculators.finance.preferredCalculator
        ),
      },
    },
    privacy: {
      autoSaveCalculations: pickBool(
        p.autoSaveCalculations,
        defaults.privacy.autoSaveCalculations
      ),
      keepHistory: pickBool(p.keepHistory, defaults.privacy.keepHistory),
      maxHistoryRecords: pickEnum(
        p.maxHistoryRecords,
        ALLOWED_MAX_HISTORY,
        defaults.privacy.maxHistoryRecords
      ),
      confirmBeforeDelete: pickBool(
        p.confirmBeforeDelete,
        defaults.privacy.confirmBeforeDelete
      ),
      confirmBeforeClearAll: pickBool(
        p.confirmBeforeClearAll,
        defaults.privacy.confirmBeforeClearAll
      ),
    },
  };
}

export function validateSettingsImportJson(rawJson: string): {
  valid: boolean;
  error?: string;
  settings?: GlobalCalcSettings;
  meta?: { app?: string; exportedAt?: string; schemaVersion?: number };
} {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        valid: false,
        error: 'Invalid settings file format: expected a JSON object.',
      };
    }

    const record = parsed as Record<string, unknown>;
    if (record.app && record.app !== 'GLOBAL CALC') {
      return {
        valid: false,
        error: `Unsupported backup source "${String(record.app)}". Expected GLOBAL CALC settings JSON.`,
      };
    }

    const candidate = record.settings && typeof record.settings === 'object'
      ? record.settings
      : record;

    const cObj = asRecord(candidate);
    const hasRecognizedSection =
      'general' in cObj ||
      'currency' in cObj ||
      'numbers' in cObj ||
      'appearance' in cObj ||
      'regional' in cObj ||
      'calculators' in cObj ||
      'privacy' in cObj ||
      'baseCurrency' in cObj;

    if (!hasRecognizedSection) {
      return {
        valid: false,
        error: 'The selected JSON file does not contain recognized GLOBAL CALC preference fields.',
      };
    }

    const sanitized = sanitizeSettings(candidate);
    return {
      valid: true,
      settings: sanitized,
      meta: {
        app: typeof record.app === 'string' ? record.app : 'GLOBAL CALC',
        exportedAt: typeof record.exportedAt === 'string' ? record.exportedAt : undefined,
        schemaVersion:
          typeof record.schemaVersion === 'number' ? record.schemaVersion : undefined,
      },
    };
  } catch (err) {
    return {
      valid: false,
      error:
        err instanceof Error
          ? `Unable to parse JSON: ${err.message}`
          : 'Unable to parse settings JSON file.',
    };
  }
}
