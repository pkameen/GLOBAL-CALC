import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { BrandLogo } from '../common/BrandLogo';
import {
  Home,
  Calculator,
  ArrowLeftRight,
  Landmark,
  Menu,
} from 'lucide-react';
import { useSettings } from '../../features/settings';

export const MainLayout = () => {
  const { settings, updateSettings } = useSettings();
  const location = useLocation();
  const isCollapsed = settings.appearance.sidebarState === 'collapsed';
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleToggleCollapse = () => {
    updateSettings((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        sidebarState:
          prev.appearance.sidebarState === 'collapsed' ? 'expanded' : 'collapsed',
      },
    }));
  };

  const mobileQuickNav = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/calculator', label: 'Calc', icon: Calculator },
    { to: '/currency', label: 'FX', icon: ArrowLeftRight },
    { to: '/finance', label: 'Finance', icon: Landmark },
  ];

  return (
    <div className="gc-mobile-shell lg:min-h-dvh bg-[#F5F7FA] text-[#101827] flex overflow-x-clip antialiased">
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 min-h-0 h-full lg:h-auto transition-all duration-200 ease-out ${isCollapsed ? 'lg:pl-[72px]' : 'lg:pl-60'
          }`}
      >
        <Header onToggleMobileSidebar={() => setIsMobileOpen(true)} />

        <main className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain lg:flex-none lg:overflow-visible px-3 pt-2.5 pb-4 sm:px-5 sm:pt-4 lg:px-6 lg:pt-4 lg:pb-4 max-w-6xl w-full mx-auto min-w-0">
          <div key={location.pathname} className="animate-page-in">
            <Outlet />
          </div>
        </main>

        <footer className="hidden lg:flex mt-4 border-t border-[#E5E9F0] bg-white/80 py-2.5 px-6 items-center justify-between text-[11px] text-[#8392A7]">
          <span className="inline-flex items-center gap-2 font-semibold text-[#101827]">
            <BrandLogo className="w-4 h-4 rounded-md" alt="" />
            <span>
              GLOBAL CALC <span className="text-[#D6B875] font-medium">• Calculate Beyond Borders</span>
            </span>
          </span>
          <span>Decimal.js Precision Engine</span>
        </footer>

        {/* Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="shrink-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E5E9F0] pl-[max(0.375rem,env(safe-area-inset-left,0px))] pr-[max(0.375rem,env(safe-area-inset-right,0px))] pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom,0px))] grid grid-cols-5 items-center shadow-[0_-4px_20px_rgba(16,24,39,0.06)]"
        >
          {mobileQuickNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center min-h-[46px] py-1 rounded-xl text-[10px] leading-tight font-semibold transition-all ${isActive
                    ? 'text-[#101827]'
                    : 'text-[#8392A7] hover:text-[#101827]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`px-3 py-0.5 rounded-full transition-colors mb-0.5 ${isActive ? 'bg-[#101827] text-[#D6B875]' : ''
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`leading-none truncate max-w-full ${isActive ? 'font-bold' : ''}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className="flex flex-col items-center justify-center min-h-[46px] py-1 rounded-xl text-[10px] leading-tight font-semibold text-[#8392A7] hover:text-[#101827] transition-colors"
            aria-label="Open all modules menu"
          >
            <div className="px-3 py-0.5 rounded-full mb-0.5">
              <Menu className="w-4 h-4" />
            </div>
            <span className="leading-none truncate max-w-full">More</span>
          </button>
        </nav>
      </div >
    </div >
  );
};
