import { Languages, Check, ShieldCheck } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { SUPPORTED_LANGUAGES } from './i18n';
import { useSettings } from './SettingsContext';

export const LanguageSettings = () => {
  const { settings, updateSettings, t } = useSettings();
  const activeLang = settings.general.preferredLanguage;

  return (
    <Card
      title={t('settings.language.title')}
      subtitle={t('settings.language.subtitle')}
      badge={<Languages className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = activeLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    general: { ...prev.general, preferredLanguage: lang.code },
                  }))
                }
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#101827] text-white border-[#101827] shadow-sm'
                    : 'bg-[#FAFBFD] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold">{lang.nativeName}</p>
                    <p
                      className={`text-xs font-semibold ${
                        active ? 'text-[#D6B875]' : 'text-[#5A6A80]'
                      }`}
                    >
                      {lang.name} ({lang.code.toUpperCase()})
                    </p>
                  </div>
                  {active && <Check className="w-5 h-5 text-[#10B981]" />}
                </div>
                <p
                  className={`text-[11px] mt-2 leading-relaxed ${
                    active ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'
                  }`}
                >
                  {lang.note}
                </p>
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex items-start gap-2.5 text-xs text-[#4B5565]">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Controlled Localization Dictionary:</strong> All UI labels are resolved through centralized translation dictionaries in{' '}
            <code>i18n.ts</code> with safe English fallback so financial, tax, and Incoterms terminology is never altered unpredictably.
          </p>
        </div>
      </div>
    </Card>
  );
};
