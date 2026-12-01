import {
  Sliders,
  Coins,
  Hash,
  Palette,
  Languages,
  Globe2,
  Calculator,
  ShieldCheck,
  Database,
  Info,
} from 'lucide-react';
import { useSettings } from './SettingsContext';
import type { TranslationKey } from './i18n';
import type { SettingsSectionId } from './settingsTypes';

interface SettingsSidebarProps {
  activeSection: SettingsSectionId;
  onSelect: (section: SettingsSectionId) => void;
}

const SECTION_ITEMS: {
  id: SettingsSectionId;
  titleKey: TranslationKey;
  icon: typeof Sliders;
}[] = [
    { id: 'general', titleKey: 'settings.tab.general', icon: Sliders },
    { id: 'currency', titleKey: 'settings.tab.currency', icon: Coins },
    { id: 'numbers', titleKey: 'settings.tab.numbers', icon: Hash },
    { id: 'appearance', titleKey: 'settings.tab.appearance', icon: Palette },
    { id: 'language', titleKey: 'settings.tab.language', icon: Languages },
    { id: 'regional', titleKey: 'settings.tab.regional', icon: Globe2 },
    { id: 'calculators', titleKey: 'settings.tab.calculators', icon: Calculator },
    { id: 'privacy', titleKey: 'settings.tab.privacy', icon: ShieldCheck },
    { id: 'data', titleKey: 'settings.tab.data', icon: Database },
    { id: 'about', titleKey: 'settings.tab.about', icon: Info },
  ];

export const SettingsSidebar = ({
  activeSection,
  onSelect,
}: SettingsSidebarProps) => {
  const { t } = useSettings();

  return (
      <aside className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech p-2 lg:sticky lg:top-20">
        <nav
          aria-label="Settings categories"
          className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0"
        >
          {SECTION_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all shrink-0 lg:w-full cursor-pointer ${
                active
                  ? 'bg-[#101827] text-white shadow-xs'
                  : 'text-[#4B5565] hover:bg-[#F5F7FA] hover:text-[#101827]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#D6B875]' : 'text-[#5A6A80]'
                }`}
              />
              <span className="text-xs font-bold truncate">{t(item.titleKey)}</span>
            </button>
        );
        })}
      </nav>
    </aside>
  );
};
