import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Calculator,
  ArrowLeftRight,
  TrendingUp,
  Ship,
  FileSpreadsheet,
  Ruler,
  Landmark,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useSettings, type TranslationKey } from '../../features/settings';
import { BrandLogo } from '../common/BrandLogo';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.dashboard', icon: Home },
  { to: '/calculator', labelKey: 'nav.calculator', icon: Calculator },
  { to: '/currency', labelKey: 'nav.currency', icon: ArrowLeftRight },
  { to: '/exchange-rates', labelKey: 'nav.exchange', icon: TrendingUp },
  { to: '/trade', labelKey: 'nav.trade', icon: Ship },
  { to: '/costing', labelKey: 'nav.costing', icon: FileSpreadsheet },
  { to: '/converter', labelKey: 'nav.converter', icon: Ruler },
  { to: '/finance', labelKey: 'nav.finance', icon: Landmark },
  { to: '/history', labelKey: 'nav.history', icon: History },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export const Sidebar = ({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) => {
  const { t } = useSettings();

  useEffect(() => {
    if (!isMobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMobileOpen, onCloseMobile]);

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#101827]/70 backdrop-blur-xs lg:hidden animate-backdrop-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
          className = {`fixed top-0 bottom-0 left-0 z-50 bg-[#101827] text-white flex flex-col pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] lg:pt-0 lg:pb-0 lg:pl-0 transition-all duration-200 ease-out border-r border-[#192536] shadow-xl ${isMobileOpen
              ? 'translate-x-0 w-64'
              : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-[72px]' : 'lg:w-60'}`}
      >
          {/* Compact Brand Header */}
          <div className="h-14 sm:h-16 px-4 flex items-center justify-between border-b border-[#192536]">
            <NavLink
              to="/"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 overflow-hidden group select-none"
            >
                <BrandLogo className="w-9 h-9 rounded-xl border border-[#D6B875]/45 group-hover:border-[#D6B875] transition-colors shadow-xs" />

                {(!isCollapsed || isMobileOpen) && (
                      <div className="min-w-0">
                        <span className="block font-extrabold text-sm tracking-wider text-white uppercase">
                          {t('app.name')}
                        </span>
                          <span className="block text-[10px] text-[#D6B875] font-medium truncate">
                            Financial Suite
                          </span>
                      </div>
            )}
                    </NavLink>

                    <button
                      type="button"
                      onClick={onCloseMobile}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#8392A7] hover:text-white hover:bg-[#192536] lg:hidden transition-colors"
                      aria-label="Close navigation menu"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

        {/* Navigation Links */}
                  <nav
                    aria-label="Primary navigation"
                    className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1"
                  >
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const label = t(item.labelKey);
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={onCloseMobile}
                          end={item.to === '/'}
                          title={isCollapsed && !isMobileOpen ? label : undefined}
                          className={({ isActive }) =>
                              `flex items-center gap-3 px-3 min-h-[42px] py-2 rounded-xl text-[13px] font-medium transition-all group relative ${isActive
                                ? 'bg-[#192536] text-white shadow-xs'
                                : 'text-[#8392A7] hover:bg-[#192536]/60 hover:text-white'
                  } ${isCollapsed && !isMobileOpen ? 'justify-center px-0' : ''}`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-md"
                        style={{ backgroundColor: 'var(--gc-accent)' }}
                      />
                              )}

                              <Icon
                                className={`w-[18px] h-[18px] shrink-0 transition-colors ${isActive
                                    ? 'text-[#D6B875]'
                                    : 'text-[#8392A7] group-hover:text-white'
                                  }`}
                              />

                              {(!isCollapsed || isMobileOpen) && (
                      <span className="truncate tracking-tight">{label}</span>
                              )}
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </nav>

                    {/* Desktop Collapse Toggle */}
                    <div className="p-2.5 border-t border-[#192536]">
                      <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="hidden lg:flex w-full items-center justify-center p-2 rounded-xl text-[#8392A7] hover:text-white hover:bg-[#192536] transition-colors"
                        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                        aria-label="Toggle Sidebar"
                      >
                        {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-[#D6B875]" />
                        ) : (
                            <div className="flex items-center justify-between w-full px-1.5 text-xs">
                              <span className="text-[11px] font-medium text-[#8392A7]">
                                Compact Menu
                              </span>
                              <ChevronLeft className="w-4 h-4 text-[#8392A7]" />
                            </div>
            )}
                          </button>
        </div>
                  </aside>
                </>
                );
};
