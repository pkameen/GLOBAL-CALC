import type { LanguageCode } from './settingsTypes';

const EN_DICTIONARY = {
  'app.name': 'GLOBAL CALC',
  'app.tagline': 'Calculate Beyond Borders.',
  'nav.workspace': 'Workspace',
  'nav.dashboard': 'Home',
  'nav.calculator': 'Calculator',
  'nav.currency': 'Currency Converter',
  'nav.exchange': 'Exchange Rates',
  'nav.trade': 'Trade Calculator',
  'nav.costing': 'Export Costing',
  'nav.converter': 'Unit Converter',
  'nav.finance': 'Finance & Tax',
  'nav.history': 'History',
  'nav.settings': 'Settings',

  'common.save': 'Save',
  'common.saved': 'Saved',
  'common.reset': 'Reset',
  'common.cancel': 'Cancel',
  'common.confirm': 'Confirm',
  'common.export': 'Export',
  'common.import': 'Import',
  'common.clear': 'Clear',
  'common.apply': 'Apply',
  'common.refresh': 'Refresh',

  'settings.title': 'Settings & Preferences',
  'settings.subtitle': 'Personalize your GLOBAL CALC experience.',
  'settings.autoSavedBadge': 'Auto-saved to browser storage',
  'settings.tab.general': 'General',
  'settings.tab.currency': 'Currency',
  'settings.tab.numbers': 'Numbers & Precision',
  'settings.tab.appearance': 'Appearance',
  'settings.tab.language': 'Language',
  'settings.tab.regional': 'Regional',
  'settings.tab.calculators': 'Calculators',
  'settings.tab.privacy': 'History & Privacy',
  'settings.tab.data': 'Data & Storage',
  'settings.tab.about': 'About GLOBAL CALC',

  'settings.general.title': 'General Preferences',
  'settings.general.subtitle': 'Workspace defaults for currency, country, date, time, and startup tools.',
  'settings.currency.title': 'Currency Preferences',
  'settings.currency.subtitle': 'Base/target pairs, automatic vs. manual FX rates, and precision display.',
  'settings.numbers.title': 'Number & Calculation Preferences',
  'settings.numbers.subtitle': 'Control formatting style, separators, formulas, and Decimal.js display rounding.',
  'settings.appearance.title': 'Appearance Settings',
  'settings.appearance.subtitle': 'Customize color theme, accent palette, layout density, and dashboard visibility.',
  'settings.language.title': 'Language & Localization',
  'settings.language.subtitle': 'Select your interface language using curated financial translation dictionaries.',
  'settings.regional.title': 'Regional Preferences',
  'settings.regional.subtitle': 'Country, timezone, number grouping, and metric/imperial measurement standard.',
  'settings.calculators.title': 'Calculator Defaults',
  'settings.calculators.subtitle': 'Set intelligent initial defaults for each calculation module without overriding active edits.',
  'settings.privacy.title': 'History & Privacy Preferences',
  'settings.privacy.subtitle': 'Control auto-saving, history retention limits, deletion confirmations, and local privacy.',
  'settings.data.title': 'Data & Storage Management',
  'settings.data.subtitle': 'Export/import settings JSON backups, reset preferences cleanly, and manage browser caches.',
  'settings.about.title': 'About GLOBAL CALC',
  'settings.about.subtitle': 'Platform information, active theme & language diagnostics, and storage status.',

  'dashboard.welcomeTitle': 'Welcome to GLOBAL CALC',
  'dashboard.welcomeSub': 'Your intelligent financial and business calculation workspace.',
  'dashboard.launchCalc': 'Launch Smart Calculator',
  'dashboard.convertCurrency': 'Convert Currency',
  'dashboard.quickActions': 'Quick Calculator Access',
  'dashboard.recentCalculations': 'Recent Calculations',
} as const;

export type TranslationKey = keyof typeof EN_DICTIONARY;

const ML_DICTIONARY: Partial<Record<TranslationKey, string>> = {
  'app.name': 'GLOBAL CALC',
  'app.tagline': 'അതിർത്തികൾക്കപ്പുറത്തുള്ള കണക്കുകൂട്ടലുകൾ.',
  'nav.workspace': 'സാമ്പത്തിക വർക്ക്‌സ്‌പേസ്',
  'nav.dashboard': 'ഡാഷ്ബോർഡ്',
  'nav.calculator': 'സ്മാർട്ട് കാൽക്കുലേറ്റർ',
  'nav.currency': 'കറൻസി കൺവെർട്ടർ',
  'nav.exchange': 'വിനിമയ നിരക്കുകൾ',
  'nav.trade': 'ട്രേഡ് കാൽക്കുലേറ്റർ',
  'nav.costing': 'എക്‌സ്‌പോർട്ട് കോസ്റ്റിംഗ്',
  'nav.converter': 'യൂണിറ്റ് കൺവെർട്ടർ',
  'nav.finance': 'ഫിനാൻസ് & ടാക്സ്',
  'nav.history': 'ഹിസ്റ്ററി & റിപ്പോർട്ടുകൾ',
  'nav.settings': 'സെറ്റിംഗ്സ്',

  'common.save': 'സേവ് ചെയ്യുക',
  'common.saved': 'സേവ് ചെയ്തു',
  'common.reset': 'റീസെറ്റ്',
  'common.cancel': 'റദ്ദാക്കുക',
  'common.confirm': 'ഉറപ്പാക്കുക',
  'common.export': 'എക്‌സ്‌പോർട്ട്',
  'common.import': 'ഇംപോർട്ട്',
  'common.clear': 'ക്ലിയർ ചെയ്യുക',
  'common.apply': 'പ്രയോഗിക്കുക',
  'common.refresh': 'റിഫ്രഷ്',

  'settings.title': 'സെറ്റിംഗ്സും മുൻഗണനകളും',
  'settings.subtitle': 'നിങ്ങളുടെ GLOBAL CALC അനുഭവം വ്യക്തിഗതമാക്കുക.',
  'settings.autoSavedBadge': 'ബ്രൗസർ സ്റ്റോറേജിൽ ഓട്ടോ-സേവ് ചെയ്തു',
  'settings.tab.general': 'പൊതുവായവ',
  'settings.tab.currency': 'കറൻസി',
  'settings.tab.numbers': 'സംഖ്യകളും കൃത്യതയും',
  'settings.tab.appearance': 'രൂപകൽപ്പന',
  'settings.tab.language': 'ഭാഷ',
  'settings.tab.regional': 'പ്രാദേശികം',
  'settings.tab.calculators': 'കാൽക്കുലേറ്ററുകൾ',
  'settings.tab.privacy': 'ഹിസ്റ്ററിയും സ്വകാര്യതയും',
  'settings.tab.data': 'ഡാറ്റ & സ്റ്റോറേജ്',
  'settings.tab.about': 'GLOBAL CALC വിവരങ്ങൾ',

  'settings.general.title': 'പൊതുവായ മുൻഗണനകൾ',
  'settings.general.subtitle': 'കറൻസി, രാജ്യം, തീയതി, സമയം എന്നിവയ്ക്കുള്ള അടിസ്ഥാന ക്രമീകരണങ്ങൾ.',
  'settings.currency.title': 'കറൻസി മുൻഗണനകൾ',
  'settings.currency.subtitle': 'പ്രിയപ്പെട്ട കറൻസികൾ, ഓട്ടോമാറ്റിക്/മാനുവൽ വിനിമയ നിരക്ക്, ദശാംശ കൃത്യത.',
  'settings.numbers.title': 'സംഖ്യയും കണക്കുകൂട്ടൽ ക്രമീകരണങ്ങളും',
  'settings.numbers.subtitle': 'അന്താരാഷ്ട്ര / ഇന്ത്യൻ നമ്പർ ഫോർമാറ്റ്, ദശാംശ ചിഹ്നങ്ങൾ, Decimal.js കൃത്യത.',
  'settings.appearance.title': 'തീം & ലേഔട്ട് ക്രമീകരണങ്ങൾ',
  'settings.appearance.subtitle': 'ലൈറ്റ് / ഡാർക്ക് തീം, ആക്സന്റ് നിറം, ലേഔട്ട് സാന്ദ്രത എന്നിവ മാറ്റുക.',
  'settings.language.title': 'ഭാഷയും പ്രാദേശികവൽക്കരണവും',
  'settings.language.subtitle': 'ഇന്റർഫേസ് ഭാഷ തിരഞ്ഞെടുക്കുക (ഇംഗ്ലീഷ് / മലയാളം).',
  'settings.regional.title': 'പ്രാദേശിക മുൻഗണനകൾ',
  'settings.regional.subtitle': 'രാജ്യം, സമയമേഖല, തീയതി ഫോർമാറ്റ്, മെട്രിക്/ഇമ്പീരിയൽ യൂണിറ്റുകൾ.',
  'settings.calculators.title': 'കാൽക്കുലേറ്റർ ഡിഫോൾട്ടുകൾ',
  'settings.calculators.subtitle': 'ഓരോ കാൽക്കുലേറ്ററിനും പ്രാരംഭ കറൻസിയും യൂണിറ്റ് മുൻഗണനകളും സജ്ജമാക്കുക.',
  'settings.privacy.title': 'ഹിസ്റ്ററിയും സ്വകാര്യതാ ക്രമീകരണങ്ങളും',
  'settings.privacy.subtitle': 'ഓട്ടോ-സേവ്, പരമാവധി റെക്കോർഡ് പരിധി, ഡിലീറ്റ് സ്ഥിരീകരണങ്ങൾ.',
  'settings.data.title': 'ഡാറ്റയും സ്റ്റോറേജ് മാനേജ്‌മെന്റും',
  'settings.data.subtitle': 'സെറ്റിംഗ്സ് JSON ബാക്കപ്പ്, റീസെറ്റ്, കാഷ് ക്ലിയർ ചെയ്യൽ.',
  'settings.about.title': 'GLOBAL CALC-നെക്കുറിച്ച്',
  'settings.about.subtitle': 'ആപ്ലിക്കേഷൻ പതിപ്പ്, സാങ്കേതികവിദ്യ, നിലവിലെ തീം വിവരങ്ങൾ.',

  'dashboard.welcomeTitle': 'GLOBAL CALC-ലേക്ക് സ്വാഗതം',
  'dashboard.welcomeSub': 'സാമ്പത്തിക, ബിസിനസ് കണക്കുകൂട്ടലുകൾക്കായുള്ള മികച്ച വർക്ക്‌സ്‌പേസ്.',
  'dashboard.launchCalc': 'സ്മാർട്ട് കാൽക്കുലേറ്റർ തുറക്കുക',
  'dashboard.convertCurrency': 'കറൻസി മാറ്റുക',
  'dashboard.quickActions': 'വേഗത്തിലുള്ള കാൽക്കുലേറ്ററുകൾ',
  'dashboard.recentCalculations': 'സമീപകാല കണക്കുകൂട്ടലുകൾ',
};

export const SUPPORTED_LANGUAGES: {
  code: LanguageCode;
  name: string;
  nativeName: string;
  note: string;
}[] = [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      note: 'Default international financial & commercial terminology',
    },
    {
      code: 'ml',
      name: 'Malayalam',
      nativeName: 'മലയാളം',
      note: 'Curated Malayalam navigation & settings dictionary with safe English fallback',
    },
  ];

export function translate(
  language: LanguageCode,
  key: TranslationKey,
  customFallback?: string
): string {
  if (language === 'ml') {
    const translated = ML_DICTIONARY[key];
    if (translated) return translated;
  }
  return EN_DICTIONARY[key] ?? customFallback ?? key;
}
