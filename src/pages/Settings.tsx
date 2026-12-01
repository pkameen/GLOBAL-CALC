import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  useSettings,
  SettingsSidebar,
  GeneralPreferences,
  CurrencyPreferences,
  NumberPreferences,
  AppearanceSettings,
  LanguageSettings,
  RegionalSettings,
  CalculatorPreferences,
  PrivacySettings,
  DataManagement,
  AboutGlobalCalc,
  type SettingsSectionId,
} from '../features/settings';

  export const Settings = () => {
    const { settings, t, formatDateTime } = useSettings();
    const [activeSection, setActiveSection] = useState<SettingsSectionId>('general');

          return (
          <div className="max-w-6xl mx-auto space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#5A6A80]">{t('settings.subtitle')}</p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E5E9F0] text-[11px] font-semibold text-[#101827]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>{t('settings.autoSavedBadge')}</span>
                <span className="text-[#8392A7] hidden sm:inline">
                  • {formatDateTime(settings.updatedAt, true)}
                </span>
              </div>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-3">
              <SettingsSidebar
                activeSection={activeSection}
                onSelect={setActiveSection}
              />
            </div>

          <div className="lg:col-span-9 min-w-0 animate-page-in" key={activeSection}>
            {activeSection === 'general' && <GeneralPreferences />}
            {activeSection === 'currency' && <CurrencyPreferences />}
            {activeSection === 'numbers' && <NumberPreferences />}
            {activeSection === 'appearance' && <AppearanceSettings />}
            {activeSection === 'language' && <LanguageSettings />}
            {activeSection === 'regional' && <RegionalSettings />}
            {activeSection === 'calculators' && <CalculatorPreferences />}
            {activeSection === 'privacy' && <PrivacySettings />}
            {activeSection === 'data' && <DataManagement />}
            {activeSection === 'about' && <AboutGlobalCalc />}
          </div>
        </div>
      </div>
    );
  };
