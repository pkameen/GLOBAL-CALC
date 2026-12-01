import axios from 'axios';
import { currencyStorage } from './currencyStorage';
import type {
  CurrencyMetadata,
  ExchangeRateProvider,
  ExchangeRateSnapshot,
  QuickConversionPair,
  RateFetchResult,
} from './currencyTypes';

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes freshness window

/**
 * Prioritized commonly used currencies (in exact priority order).
 */
export const PRIORITY_CURRENCIES: CurrencyMetadata[] = [
  { code: 'INR', name: 'Indian Rupee', country: 'India', flag: '🇮🇳', symbol: '₹', isPriority: true },
  { code: 'USD', name: 'US Dollar', country: 'United States', flag: '🇺🇸', symbol: '$', isPriority: true },
  { code: 'AED', name: 'UAE Dirham', country: 'United Arab Emirates', flag: '🇦🇪', symbol: 'AED', isPriority: true },
  { code: 'SAR', name: 'Saudi Riyal', country: 'Saudi Arabia', flag: '🇸🇦', symbol: 'SAR', isPriority: true },
  { code: 'QAR', name: 'Qatari Riyal', country: 'Qatar', flag: '🇶🇦', symbol: 'QAR', isPriority: true },
  { code: 'KWD', name: 'Kuwaiti Dinar', country: 'Kuwait', flag: '🇰🇼', symbol: 'KWD', isPriority: true },
  { code: 'OMR', name: 'Omani Rial', country: 'Oman', flag: '🇴🇲', symbol: 'OMR', isPriority: true },
  { code: 'BHD', name: 'Bahraini Dinar', country: 'Bahrain', flag: '🇧🇭', symbol: 'BHD', isPriority: true },
  { code: 'EUR', name: 'Euro', country: 'European Union', flag: '🇪🇺', symbol: '€', isPriority: true },
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', flag: '🇬🇧', symbol: '£', isPriority: true },
  { code: 'CNY', name: 'Chinese Yuan', country: 'China', flag: '🇨🇳', symbol: '¥', isPriority: true },
  { code: 'JPY', name: 'Japanese Yen', country: 'Japan', flag: '🇯🇵', symbol: '¥', isPriority: true },
  { code: 'SGD', name: 'Singapore Dollar', country: 'Singapore', flag: '🇸🇬', symbol: 'S$', isPriority: true },
  { code: 'MYR', name: 'Malaysian Ringgit', country: 'Malaysia', flag: '🇲🇾', symbol: 'RM', isPriority: true },
  { code: 'AUD', name: 'Australian Dollar', country: 'Australia', flag: '🇦🇺', symbol: 'A$', isPriority: true },
  { code: 'CAD', name: 'Canadian Dollar', country: 'Canada', flag: '🇨🇦', symbol: 'C$', isPriority: true },
  { code: 'CHF', name: 'Swiss Franc', country: 'Switzerland', flag: '🇨🇭', symbol: 'CHF', isPriority: true },
  { code: 'ZAR', name: 'South African Rand', country: 'South Africa', flag: '🇿🇦', symbol: 'R', isPriority: true },
  { code: 'BDT', name: 'Bangladeshi Taka', country: 'Bangladesh', flag: '🇧🇩', symbol: '৳', isPriority: true },
  { code: 'LKR', name: 'Sri Lankan Rupee', country: 'Sri Lanka', flag: '🇱🇰', symbol: 'Rs', isPriority: true },
  { code: 'NPR', name: 'Nepalese Rupee', country: 'Nepal', flag: '🇳🇵', symbol: 'Rs', isPriority: true },
];

/**
 * Extended world currencies metadata dictionary so every ISO currency returned
 * by open.er-api.com displays accurate country, name, and flag.
 */
const WORLD_CURRENCY_DIRECTORY: Record<string, Omit<CurrencyMetadata, 'code'>> = {
  AFN: { name: 'Afghan Afghani', country: 'Afghanistan', flag: '🇦🇫' },
  ALL: { name: 'Albanian Lek', country: 'Albania', flag: '🇦🇱' },
  AMD: { name: 'Armenian Dram', country: 'Armenia', flag: '🇦🇲' },
  ANG: { name: 'Netherlands Antillean Guilder', country: 'Curaçao & Sint Maarten', flag: '🇨🇼' },
  AOA: { name: 'Angolan Kwanza', country: 'Angola', flag: '🇦🇴' },
  ARS: { name: 'Argentine Peso', country: 'Argentina', flag: '🇦🇷' },
  AWG: { name: 'Aruban Florin', country: 'Aruba', flag: '🇦🇼' },
  AZN: { name: 'Azerbaijani Manat', country: 'Azerbaijan', flag: '🇦🇿' },
  BAM: { name: 'Bosnia-Herzegovina Mark', country: 'Bosnia and Herzegovina', flag: '🇧🇦' },
  BBD: { name: 'Barbadian Dollar', country: 'Barbados', flag: '🇧🇧' },
  BGN: { name: 'Bulgarian Lev', country: 'Bulgaria', flag: '🇧🇬' },
  BIF: { name: 'Burundian Franc', country: 'Burundi', flag: '🇧🇮' },
  BMD: { name: 'Bermudian Dollar', country: 'Bermuda', flag: '🇧🇲' },
  BND: { name: 'Brunei Dollar', country: 'Brunei', flag: '🇧🇳' },
  BOB: { name: 'Bolivian Boliviano', country: 'Bolivia', flag: '🇧🇴' },
  BRL: { name: 'Brazilian Real', country: 'Brazil', flag: '🇧🇷', symbol: 'R$' },
  BSD: { name: 'Bahamian Dollar', country: 'Bahamas', flag: '🇧🇸' },
  BTN: { name: 'Bhutanese Ngultrum', country: 'Bhutan', flag: '🇧🇹' },
  BWP: { name: 'Botswanan Pula', country: 'Botswana', flag: '🇧🇼' },
  BYN: { name: 'Belarusian Ruble', country: 'Belarus', flag: '🇧🇾' },
  BZD: { name: 'Belize Dollar', country: 'Belize', flag: '🇧🇿' },
  CDF: { name: 'Congolese Franc', country: 'DR Congo', flag: '🇨🇩' },
  CLP: { name: 'Chilean Peso', country: 'Chile', flag: '🇨🇱' },
  COP: { name: 'Colombian Peso', country: 'Colombia', flag: '🇨🇴' },
  CRC: { name: 'Costa Rican Colón', country: 'Costa Rica', flag: '🇨🇷' },
  CUP: { name: 'Cuban Peso', country: 'Cuba', flag: '🇨🇺' },
  CVE: { name: 'Cape Verdean Escudo', country: 'Cabo Verde', flag: '🇨🇻' },
  CZK: { name: 'Czech Koruna', country: 'Czechia', flag: '🇨🇿' },
  DJF: { name: 'Djiboutian Franc', country: 'Djibouti', flag: '🇩🇯' },
  DKK: { name: 'Danish Krone', country: 'Denmark', flag: '🇩🇰' },
  DOP: { name: 'Dominican Peso', country: 'Dominican Republic', flag: '🇩🇴' },
  DZD: { name: 'Algerian Dinar', country: 'Algeria', flag: '🇩🇿' },
  EGP: { name: 'Egyptian Pound', country: 'Egypt', flag: '🇪🇬' },
  ERN: { name: 'Eritrean Nakfa', country: 'Eritrea', flag: '🇪🇷' },
  ETB: { name: 'Ethiopian Birr', country: 'Ethiopia', flag: '🇪🇹' },
  FJD: { name: 'Fijian Dollar', country: 'Fiji', flag: '🇫🇯' },
  FKP: { name: 'Falkland Islands Pound', country: 'Falkland Islands', flag: '🇫🇰' },
  FOK: { name: 'Faroese Króna', country: 'Faroe Islands', flag: '🇫🇴' },
  GEL: { name: 'Georgian Lari', country: 'Georgia', flag: '🇬🇪' },
  GGP: { name: 'Guernsey Pound', country: 'Guernsey', flag: '🇬🇬' },
  GHS: { name: 'Ghanaian Cedi', country: 'Ghana', flag: '🇬🇭' },
  GIP: { name: 'Gibraltar Pound', country: 'Gibraltar', flag: '🇬🇮' },
  GMD: { name: 'Gambian Dalasi', country: 'Gambia', flag: '🇬🇲' },
  GNF: { name: 'Guinean Franc', country: 'Guinea', flag: '🇬🇳' },
  GTQ: { name: 'Guatemalan Quetzal', country: 'Guatemala', flag: '🇬🇹' },
  GYD: { name: 'Guyanaese Dollar', country: 'Guyana', flag: '🇬🇾' },
  HKD: { name: 'Hong Kong Dollar', country: 'Hong Kong', flag: '🇭🇰', symbol: 'HK$' },
  HNL: { name: 'Honduran Lempira', country: 'Honduras', flag: '🇭🇳' },
  HRK: { name: 'Croatian Kuna', country: 'Croatia', flag: '🇭🇷' },
  HTG: { name: 'Haitian Gourde', country: 'Haiti', flag: '🇭🇹' },
  HUF: { name: 'Hungarian Forint', country: 'Hungary', flag: '🇭🇺' },
  IDR: { name: 'Indonesian Rupiah', country: 'Indonesia', flag: '🇮🇩' },
  ILS: { name: 'Israeli New Shekel', country: 'Israel', flag: '🇮🇱' },
  IMP: { name: 'Manx Pound', country: 'Isle of Man', flag: '🇮🇲' },
  IQD: { name: 'Iraqi Dinar', country: 'Iraq', flag: '🇮🇶' },
  IRR: { name: 'Iranian Rial', country: 'Iran', flag: '🇮🇷' },
  ISK: { name: 'Icelandic Króna', country: 'Iceland', flag: '🇮🇸' },
  JEP: { name: 'Jersey Pound', country: 'Jersey', flag: '🇯🇪' },
  JMD: { name: 'Jamaican Dollar', country: 'Jamaica', flag: '🇯🇲' },
  JOD: { name: 'Jordanian Dinar', country: 'Jordan', flag: '🇯🇴' },
  KES: { name: 'Kenyan Shilling', country: 'Kenya', flag: '🇰🇪' },
  KGS: { name: 'Kyrgystani Som', country: 'Kyrgyzstan', flag: '🇰🇬' },
  KHR: { name: 'Cambodian Riel', country: 'Cambodia', flag: '🇰🇭' },
  KID: { name: 'Kiribati Dollar', country: 'Kiribati', flag: '🇰🇮' },
  KMF: { name: 'Comorian Franc', country: 'Comoros', flag: '🇰🇲' },
  KRW: { name: 'South Korean Won', country: 'South Korea', flag: '🇰🇷', symbol: '₩' },
  KYD: { name: 'Cayman Islands Dollar', country: 'Cayman Islands', flag: '🇰🇾' },
  KZT: { name: 'Kazakhstani Tenge', country: 'Kazakhstan', flag: '🇰🇿' },
  LAK: { name: 'Laotian Kip', country: 'Laos', flag: '🇱🇦' },
  LBP: { name: 'Lebanese Pound', country: 'Lebanon', flag: '🇱🇧' },
  LRD: { name: 'Liberian Dollar', country: 'Liberia', flag: '🇱🇷' },
  LSL: { name: 'Lesotho Loti', country: 'Lesotho', flag: '🇱🇸' },
  LYD: { name: 'Libyan Dinar', country: 'Libya', flag: '🇱🇾' },
  MAD: { name: 'Moroccan Dirham', country: 'Morocco', flag: '🇲🇦' },
  MDL: { name: 'Moldovan Leu', country: 'Moldova', flag: '🇲🇩' },
  MGA: { name: 'Malagasy Ariary', country: 'Madagascar', flag: '🇲🇬' },
  MKD: { name: 'Macedonian Denar', country: 'North Macedonia', flag: '🇲🇰' },
  MMK: { name: 'Myanmar Kyat', country: 'Myanmar', flag: '🇲🇲' },
  MNT: { name: 'Mongolian Tugrik', country: 'Mongolia', flag: '🇲🇳' },
  MOP: { name: 'Macanese Pataca', country: 'Macao', flag: '🇲🇴' },
  MRU: { name: 'Mauritanian Ouguiya', country: 'Mauritania', flag: '🇲🇷' },
  MUR: { name: 'Mauritian Rupee', country: 'Mauritius', flag: '🇲🇺' },
  MVR: { name: 'Maldivian Rufiyaa', country: 'Maldives', flag: '🇲🇻' },
  MWK: { name: 'Malawian Kwacha', country: 'Malawi', flag: '🇲🇼' },
  MXN: { name: 'Mexican Peso', country: 'Mexico', flag: '🇲🇽', symbol: 'Mex$' },
  MZN: { name: 'Mozambican Metical', country: 'Mozambique', flag: '🇲🇿' },
  NAD: { name: 'Namibian Dollar', country: 'Namibia', flag: '🇳🇦' },
  NGN: { name: 'Nigerian Naira', country: 'Nigeria', flag: '🇳🇬' },
  NIO: { name: 'Nicaraguan Córdoba', country: 'Nicaragua', flag: '🇳🇮' },
  NOK: { name: 'Norwegian Krone', country: 'Norway', flag: '🇳🇴' },
  NZD: { name: 'New Zealand Dollar', country: 'New Zealand', flag: '🇳🇿', symbol: 'NZ$' },
  PAB: { name: 'Panamanian Balboa', country: 'Panama', flag: '🇵🇦' },
  PEN: { name: 'Peruvian Sol', country: 'Peru', flag: '🇵🇪' },
  PGK: { name: 'Papua New Guinean Kina', country: 'Papua New Guinea', flag: '🇵🇬' },
  PHP: { name: 'Philippine Peso', country: 'Philippines', flag: '🇵🇭', symbol: '₱' },
  PKR: { name: 'Pakistani Rupee', country: 'Pakistan', flag: '🇵🇰' },
  PLN: { name: 'Polish Zloty', country: 'Poland', flag: '🇵🇱' },
  PYG: { name: 'Paraguayan Guarani', country: 'Paraguay', flag: '🇵🇾' },
  RON: { name: 'Romanian Leu', country: 'Romania', flag: '🇷🇴' },
  RSD: { name: 'Serbian Dinar', country: 'Serbia', flag: '🇷🇸' },
  RUB: { name: 'Russian Ruble', country: 'Russia', flag: '🇷🇺' },
  RWF: { name: 'Rwandan Franc', country: 'Rwanda', flag: '🇷🇼' },
  SBD: { name: 'Solomon Islands Dollar', country: 'Solomon Islands', flag: '🇸🇧' },
  SCR: { name: 'Seychellois Rupee', country: 'Seychelles', flag: '🇸🇨' },
  SDG: { name: 'Sudanese Pound', country: 'Sudan', flag: '🇸🇩' },
  SEK: { name: 'Swedish Krona', country: 'Sweden', flag: '🇸🇪' },
  SHP: { name: 'Saint Helena Pound', country: 'Saint Helena', flag: '🇸🇭' },
  SLE: { name: 'Sierra Leonean Leone', country: 'Sierra Leone', flag: '🇸🇱' },
  SOS: { name: 'Somali Shilling', country: 'Somalia', flag: '🇸🇴' },
  SRD: { name: 'Surinamese Dollar', country: 'Suriname', flag: '🇸🇷' },
  SSP: { name: 'South Sudanese Pound', country: 'South Sudan', flag: '🇸🇸' },
  STN: { name: 'São Tomé & Príncipe Dobra', country: 'São Tomé and Príncipe', flag: '🇸🇹' },
  SYP: { name: 'Syrian Pound', country: 'Syria', flag: '🇸🇾' },
  SZL: { name: 'Swazi Lilangeni', country: 'Eswatini', flag: '🇸🇿' },
  THB: { name: 'Thai Baht', country: 'Thailand', flag: '🇹🇭', symbol: '฿' },
  TJS: { name: 'Tajikistani Somoni', country: 'Tajikistan', flag: '🇹🇯' },
  TMT: { name: 'Turkmenistani Manat', country: 'Turkmenistan', flag: '🇹🇲' },
  TND: { name: 'Tunisian Dinar', country: 'Tunisia', flag: '🇹🇳' },
  TOP: { name: 'Tongan Paʻanga', country: 'Tonga', flag: '🇹🇴' },
  TRY: { name: 'Turkish Lira', country: 'Turkey', flag: '🇹🇷', symbol: '₺' },
  TTD: { name: 'Trinidad & Tobago Dollar', country: 'Trinidad and Tobago', flag: '🇹🇹' },
  TVD: { name: 'Tuvaluan Dollar', country: 'Tuvalu', flag: '🇹🇻' },
  TWD: { name: 'New Taiwan Dollar', country: 'Taiwan', flag: '🇹🇼', symbol: 'NT$' },
  TZS: { name: 'Tanzanian Shilling', country: 'Tanzania', flag: '🇹🇿' },
  UAH: { name: 'Ukrainian Hryvnia', country: 'Ukraine', flag: '🇺🇦' },
  UGX: { name: 'Ugandan Shilling', country: 'Uganda', flag: '🇺🇬' },
  UYU: { name: 'Uruguayan Peso', country: 'Uruguay', flag: '🇺🇾' },
  UZS: { name: 'Uzbekistani Som', country: 'Uzbekistan', flag: '🇺🇿' },
  VES: { name: 'Venezuelan Bolívar', country: 'Venezuela', flag: '🇻🇪' },
  VND: { name: 'Vietnamese Dong', country: 'Vietnam', flag: '🇻🇳', symbol: '₫' },
  VUV: { name: 'Vanuatu Vatu', country: 'Vanuatu', flag: '🇻🇺' },
  WST: { name: 'Samoan Tala', country: 'Samoa', flag: '🇼🇸' },
  XAF: { name: 'Central African CFA Franc', country: 'CEMAC Region', flag: '🌍' },
  XCD: { name: 'East Caribbean Dollar', country: 'Eastern Caribbean', flag: '🌎' },
  XDR: { name: 'IMF Special Drawing Rights', country: 'International Monetary Fund', flag: '🌐' },
  XOF: { name: 'West African CFA Franc', country: 'WAEMU Region', flag: '🌍' },
  XPF: { name: 'CFP Franc', country: 'French Pacific', flag: '🇵🇫' },
  YER: { name: 'Yemeni Rial', country: 'Yemen', flag: '🇾🇪' },
  ZMW: { name: 'Zambian Kwacha', country: 'Zambia', flag: '🇿🇲' },
  ZWL: { name: 'Zimbabwean Dollar', country: 'Zimbabwe', flag: '🇿🇼' },
};

export const QUICK_CONVERSION_PAIRS: QuickConversionPair[] = [
  { from: 'USD', to: 'INR', label: 'USD to INR', subtitle: 'US Dollar → Indian Rupee' },
  { from: 'AED', to: 'INR', label: 'AED to INR', subtitle: 'UAE Dirham → Indian Rupee' },
  { from: 'EUR', to: 'INR', label: 'EUR to INR', subtitle: 'Euro → Indian Rupee' },
  { from: 'GBP', to: 'INR', label: 'GBP to INR', subtitle: 'British Pound → Indian Rupee' },
  { from: 'SAR', to: 'INR', label: 'SAR to INR', subtitle: 'Saudi Riyal → Indian Rupee' },
  { from: 'INR', to: 'USD', label: 'INR to USD', subtitle: 'Indian Rupee → US Dollar' },
];

const PRIORITY_MAP = new Map<string, CurrencyMetadata>(
  PRIORITY_CURRENCIES.map((c) => [c.code, c])
);

let intlCurrencyDisplayNames: Intl.DisplayNames | null = null;
try {
  if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
    intlCurrencyDisplayNames = new Intl.DisplayNames(['en'], { type: 'currency' });
  }
} catch {
  intlCurrencyDisplayNames = null;
}

/**
 * Converts a 2-letter ISO region prefix into a flag emoji when available.
 */
function inferFlagFromCode(code: string): string {
  if (code === 'EUR') return '🇪🇺';
  if (code.startsWith('X')) return '🌐';
  const region = code.slice(0, 2);
  if (!/^[A-Z]{2}$/.test(region)) return '🌐';
  const base = 127397;
  return String.fromCodePoint(
    region.charCodeAt(0) + base,
    region.charCodeAt(1) + base
  );
}

/**
 * Resolves metadata (flag, name, country, code) for any ISO currency code.
 */
export function getCurrencyMetadata(code: string): CurrencyMetadata {
  const upper = code.toUpperCase();
  const priority = PRIORITY_MAP.get(upper);
  if (priority) return priority;

  const entry = WORLD_CURRENCY_DIRECTORY[upper];
  if (entry) {
    return {
      code: upper,
      ...entry,
      isPriority: false,
    };
  }

  let displayName = `${upper} Currency`;
  if (intlCurrencyDisplayNames) {
    try {
      displayName = intlCurrencyDisplayNames.of(upper) || displayName;
    } catch {
      // keep fallback
    }
  }

  return {
    code: upper,
    name: displayName,
    country: 'International',
    flag: inferFlagFromCode(upper),
    isPriority: false,
  };
}

/**
 * Builds the searchable global currency list:
 * Prioritized currencies first, followed by every other currency returned by the API.
 */
export function buildCurrencyCatalog(apiRates?: Record<string, number> | null): CurrencyMetadata[] {
  const seen = new Set<string>();
  const catalog: CurrencyMetadata[] = [];

  for (const item of PRIORITY_CURRENCIES) {
    seen.add(item.code);
    catalog.push(item);
  }

  const extraCodes = new Set<string>(Object.keys(WORLD_CURRENCY_DIRECTORY));
  if (apiRates) {
    Object.keys(apiRates).forEach((code) => extraCodes.add(code.toUpperCase()));
  }

  const remaining = Array.from(extraCodes)
    .filter((code) => !seen.has(code))
    .sort((a, b) => a.localeCompare(b))
    .map((code) => getCurrencyMetadata(code));

  return [...catalog, ...remaining];
}

/**
 * Replaceable Exchange Rate Provider for open.er-api.com.
 * Never fabricates or returns hardcoded fake rates on error.
 */
export const openErApiProvider: ExchangeRateProvider = {
  id: 'open-er-api',
  name: 'ExchangeRate-API (open.er-api.com)',

  async fetchLatestRates(baseCurrency: string, signal?: AbortSignal): Promise<ExchangeRateSnapshot> {
    const cleanBase = baseCurrency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(cleanBase)) {
      throw new Error(`Invalid currency code "${baseCurrency}".`);
    }

    const baseUrl =
      import.meta.env.VITE_CURRENCY_API_URL || 'https://open.er-api.com/v6/latest';
    const endpoint = `${baseUrl.replace(/\/+$/, '')}/${cleanBase}`;

    const response = await axios.get(endpoint, {
      timeout: 8000,
      signal,
    });

    const payload = response.data;
    if (!payload || typeof payload !== 'object') {
      throw new Error('Received an invalid response from the exchange rate API.');
    }

    if (payload.result === 'error') {
      if (payload['error-type'] === 'unsupported-code') {
        throw new Error(`Currency "${cleanBase}" is not supported by the live rate provider.`);
      }
      throw new Error(`Exchange rate provider error (${payload['error-type'] || 'unknown'}).`);
    }

    if (!payload.rates || typeof payload.rates !== 'object') {
      throw new Error('Exchange rate payload did not include valid rate entries.');
    }

    const sanitizedRates: Record<string, number> = {};
    for (const [code, val] of Object.entries(payload.rates)) {
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        sanitizedRates[code.toUpperCase()] = val;
      }
    }

    if (Object.keys(sanitizedRates).length === 0) {
      throw new Error('Exchange rate API returned an empty rates table.');
    }

    return {
      baseCode: (payload.base_code || cleanBase).toUpperCase(),
      rates: sanitizedRates,
      provider: this.name,
      lastUpdatedUtc: payload.time_last_update_utc || new Date().toUTCString(),
      nextUpdateUtc: payload.time_next_update_utc,
      fetchedAt: Date.now(),
    };
  },
};

/**
 * Centralized exchange rate service using the active provider.
 * Supports request cancellation, fresh cache reuse, and honest failure reporting
 * with separate last-successful cached snapshot access.
 */
export async function fetchLiveExchangeRates(
  baseCurrency: string,
  options?: {
    forceRefresh?: boolean;
    signal?: AbortSignal;
    provider?: ExchangeRateProvider;
  }
): Promise<RateFetchResult> {
  const cleanBase = baseCurrency.trim().toUpperCase();
  const provider = options?.provider || openErApiProvider;
  const cached = currencyStorage.getCachedRates(cleanBase);

  if (
    !options?.forceRefresh &&
    cached &&
    Date.now() - cached.fetchedAt < CACHE_TTL_MS &&
    cached.rates &&
    Object.keys(cached.rates).length > 0
  ) {
    return {
      ok: true,
      data: cached,
      fromCache: true,
    };
  }

  try {
    const freshSnapshot = await provider.fetchLatestRates(cleanBase, options?.signal);
    currencyStorage.saveCachedRates(freshSnapshot);
    return {
      ok: true,
      data: freshSnapshot,
      fromCache: false,
    };
  } catch (err: unknown) {
    if (axios.isCancel(err) || (err instanceof Error && err.name === 'CanceledError')) {
      throw err;
    }

    let message = 'Live exchange rates are currently unavailable.';
    if (axios.isAxiosError(err)) {
      if (err.code === 'ECONNABORTED') {
        message = 'Exchange rate request timed out. Please try refreshing.';
      } else if (!err.response) {
        message = 'Network error: Unable to reach the live exchange rate provider.';
      } else {
        message = `API returned HTTP ${err.response.status}. Live rates are unavailable.`;
      }
    } else if (err instanceof Error && err.message) {
      message = err.message;
    }

    return {
      ok: false,
      error: message,
      cached,
    };
  }
}
