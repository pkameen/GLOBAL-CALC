import { Sun, Moon, Monitor, Palette, Check } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { ACCENT_PALETTES } from './settingsService';
import { useSettings } from './SettingsContext';
import { ToggleRow } from './SettingsFieldControls';
import type {
  AccentColorId,
  LayoutDensity,
  SidebarDefaultState,
  ThemeMode,
} from './settingsTypes';

export const AppearanceSettings = () => {
  const { settings, effectiveTheme, updateSettings, t } = useSettings();
  const a = settings.appearance;

  const updateAppearance = (patch: Partial<typeof a>) => {
    updateSettings((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  };

  const themes: { id: ThemeMode; label: string; desc: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light Theme', desc: 'Clean bright workspace (#F5F7FA)', icon: Sun },
    { id: 'dark', label: 'Dark Theme', desc: 'High-contrast deep slate canvas', icon: Moon },
    {
      id: 'system',
      label: 'System Default',
      desc: `Follow OS preference (currently ${effectiveTheme})`,
      icon: Monitor,
    },
  ];

  const accents: AccentColorId[] = ['emerald', 'blue', 'purple', 'gold'];

  return (
    <Card
      title={t('settings.appearance.title')}
      subtitle={t('settings.appearance.subtitle')}
      badge={<Palette className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-6">
        {/* Theme Selector */}
        <div>
          <p className="text-xs font-bold text-[#101827] mb-2.5">Color Theme</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themes.map((th) => {
              const Icon = th.icon;
              const active = a.theme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => updateAppearance({ theme: th.id })}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#101827] text-white border-[#101827] shadow-sm'
                      : 'bg-[#FAFBFD] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon
                      className={`w-4 h-4 ${
                        active ? 'text-[#D6B875]' : 'text-[#5A6A80]'
                      }`}
                    />
                    {active && <Check className="w-4 h-4 text-[#10B981]" />}
                  </div>
                  <p className="text-xs font-bold">{th.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'
                    }`}
                  >
                    {th.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color Options */}
        <div>
          <p className="text-xs font-bold text-[#101827] mb-2.5">
            Primary Accent Palette
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {accents.map((id) => {
              const pal = ACCENT_PALETTES[id];
              const active = a.accentColor === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateAppearance({ accentColor: id })}
                  className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer ${
                    active
                      ? 'border-[#101827] bg-[#FAFBFD] ring-2 ring-[#D6B875]'
                      : 'border-[#E5E9F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: pal.primary }}
                  />
                  <span className="text-xs font-bold text-[#101827] truncate">
                    {pal.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Density & Sidebar Behavior */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold text-[#101827] mb-2">Layout Density</p>
            <div className="grid grid-cols-2 gap-2 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              {(
                [
                  { id: 'comfortable', label: 'Comfortable Layout' },
                  { id: 'compact', label: 'Compact Layout' },
                ] as { id: LayoutDensity; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateAppearance({ layoutDensity: opt.id })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    a.layoutDensity === opt.id
                      ? 'bg-[#101827] text-white'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-[#101827] mb-2">
              Default Sidebar State
            </p>
            <div className="grid grid-cols-2 gap-2 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
              {(
                [
                  { id: 'expanded', label: 'Sidebar Expanded' },
                  { id: 'collapsed', label: 'Sidebar Collapsed' },
                ] as { id: SidebarDefaultState; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateAppearance({ sidebarState: opt.id })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    a.sidebarState === opt.id
                      ? 'bg-[#101827] text-white'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dashboard Visibility Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ToggleRow
            label="Show Welcome Banner"
            description="Display the executive hero banner at the top of Dashboard."
            checked={a.showWelcomeBanner}
            onChange={(checked) => updateAppearance({ showWelcomeBanner: checked })}
          />
          <ToggleRow
            label="Show Quick Actions"
            description="Display quick module launch cards on Dashboard."
            checked={a.showQuickActions}
            onChange={(checked) => updateAppearance({ showQuickActions: checked })}
          />
        </div>
      </div>
    </Card>
  );
};
