import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSettings, type TranslationKey } from '../../features/settings';
import { usePWAStatus } from '../../utils/pwa';
import { BrandLogo } from '../common/BrandLogo';
import {
  Menu,
  Search,
  ChevronRight,
  X,
  Calculator,
  ArrowLeftRight,
  Ship,
  FileSpreadsheet,
  Ruler,
  TrendingUp,
  Landmark,
  History,
  Settings,
  WifiOff,
  Download,
  RefreshCw,
} from 'lucide-react';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
}

  const ROUTE_TITLES: Record<string, { titleKey ?: TranslationKey; title: string }> = {
    '/': { titleKey: 'nav.dashboard', title: 'Home' },
    '/calculator': { titleKey: 'nav.calculator', title: 'Calculator' },
    '/currency': { titleKey: 'nav.currency', title: 'Currency Converter' },
    '/exchange-rates': { titleKey: 'nav.exchange', title: 'Exchange Rates' },
    '/trade': { titleKey: 'nav.trade', title: 'Trade Calculator' },
    '/trade-calculator': { titleKey: 'nav.trade', title: 'Trade Calculator' },
    '/costing': { titleKey: 'nav.costing', title: 'Export Costing' },
    '/export-costing': { titleKey: 'nav.costing', title: 'Export Costing' },
    '/converter': { titleKey: 'nav.converter', title: 'Unit Converter' },
    '/unit-converter': { titleKey: 'nav.converter', title: 'Unit Converter' },
    '/finance': { titleKey: 'nav.finance', title: 'Finance & Tax' },
    '/history': { titleKey: 'nav.history', title: 'History' },
    '/settings': { titleKey: 'nav.settings', title: 'Settings' },
  };

const SEARCHABLE_TOOLS = [
  { label: 'Calculator', path: '/calculator', icon: Calculator, category: 'Core' },
  { label: 'Currency Converter', path: '/currency', icon: ArrowLeftRight, category: 'Forex' },
  { label: 'Exchange Rates', path: '/exchange-rates', icon: TrendingUp, category: 'Forex' },
  { label: 'Trade Calculator', path: '/trade', icon: Ship, category: 'Trade' },
  { label: 'Export Costing', path: '/costing', icon: FileSpreadsheet, category: 'Trade' },
  { label: 'Unit Converter', path: '/converter', icon: Ruler, category: 'Units' },
  { label: 'Finance & Tax', path: '/finance', icon: Landmark, category: 'Finance' },
  { label: 'History & Reports', path: '/history', icon: History, category: 'Records' },
  { label: 'Settings', path: '/settings', icon: Settings, category: 'Preferences' },
];

export const Header = ({ onToggleMobileSidebar }: HeaderProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useSettings();
  const pwa = usePWAStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const routeMeta = ROUTE_TITLES[location.pathname] || { title: 'GLOBAL CALC' };
  const pageTitle = routeMeta.titleKey
    ? t(routeMeta.titleKey, routeMeta.title)
    : routeMeta.title;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTools = SEARCHABLE_TOOLS.filter(
        (item) =>
item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
  item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

return (
      <header className="shrink-0 sticky top-0 z-30 pt-[env(safe-area-inset-top,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] bg-white/95 backdrop-blur-md border-b border-[#E5E9F0] transition-colors">
        <div className="h-14 sm:h-16 px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2">
        {/* Left: Hamburger & Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#101827] hover:bg-[#F5F7FA] lg:hidden transition-colors border border-[#E5E9F0] shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

            <h1 className="text-base sm:text-lg font-bold text-[#101827] tracking-tight truncate">
              {pageTitle}
            </h1>
          </div>

    {/* Right: PWA Status + Quick Search */}
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {!pwa.isOnline && (
        <span
          role="status"
          title="You are offline. Local calculators, history & settings continue working."
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold"
        >
          <WifiOff className="w-3 h-3 shrink-0" />
          <span className="hidden min-[380px]:inline">Offline</span>
        </span>
      )}

      {pwa.updateAvailable && (
        <button
          type="button"
          onClick={pwa.applyUpdate}
          title="Install waiting app update"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-[11px] font-bold transition-colors shadow-xs"
        >
          <RefreshCw className="w-3 h-3 shrink-0" />
          <span>Update</span>
        </button>
      )}

      {pwa.canInstall && (
        <button
          type="button"
          onClick={() => void pwa.promptInstall()}
          title="Install GLOBAL CALC app"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#101827] hover:bg-[#192536] text-[#D6B875] border border-[#192536] text-[11px] font-bold transition-colors"
        >
          <Download className="w-3 h-3 shrink-0" />
          <span className="hidden min-[380px]:inline">Install</span>
        </button>
      )}

      <div ref={searchRef} className="relative">
        <button
          type="button"
          onClick={() => setIsSearchOpen((prev) => !prev)}
          className="sm:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[#E5E9F0] text-[#5A6A80] hover:text-[#101827] hover:bg-[#F5F7FA] transition-colors"
          aria-label="Quick jump to tool"
        >
          <Search className="w-4 h-4" />
        </button>

            <div
              onClick={() => setIsSearchOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#E5E9F0] rounded-xl text-xs text-[#5A6A80] cursor-pointer w-48 md:w-60 transition-all focus-within:border-[#D6B875] focus-within:bg-white"
            >
              <Search className="w-3.5 h-3.5 text-[#8392A7] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Jump to tool..."
                className="bg-transparent text-xs text-[#101827] placeholder-[#8392A7] w-full focus:outline-none"
              />
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[#8392A7] bg-white border border-[#CBD5E1] rounded shrink-0">
                ⌘K
              </kbd>
            </div>

              {isSearchOpen && (
                <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[calc(3.75rem+env(safe-area-inset-top,0px))] sm:top-full sm:mt-2 sm:w-72 max-w-[calc(100vw-1.5rem)] bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech-hover py-2 z-50 animate-modal-in">
                  <div className="sm:hidden px-3 pb-2 border-b border-[#F0F3F7]">
                    <input
                      type="text"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Jump to tool..."
                      className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
                    />
                  </div>
                  <div className="px-3 py-1 border-b border-[#F0F3F7] flex items-center justify-between text-[10px] font-bold text-[#8392A7] uppercase tracking-wider">
                    <span>Modules</span>
                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(false)}
                      className="hover:text-[#101827]"
                      aria-label="Close quick jump"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="max-h-60 overflow-y-auto p-1">
                    {filteredTools.length === 0 ? (
                      <div className="px-4 py-5 text-center text-xs text-[#8392A7]">
                        No modules match "{searchQuery}"
                      </div>
                          ) : (
                  filteredTools.map((tool) => {
                    const Icon = tool.icon;
                          return (
                          <button
                            key={tool.path}
                            type="button"
                            onClick={() => {
                              navigate(tool.path);
                              setIsSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#F5F7FA] flex items-center justify-between text-xs text-[#101827] group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 text-[#5A6A80] group-hover:text-[#101827]" />
                              <span className="font-semibold">{tool.label}</span>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#101827]" />
                          </button>
                          );
                  })
                )}
                        </div>
                      </div>
                    )}
                  </div>

        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#101827] text-[#D6B875] text-[11px] font-bold tracking-wide select-none">
          <BrandLogo className="w-4 h-4 rounded-md" alt="" />
          <span>GLOBAL CALC</span>
        </div>
      </div>
    </div>
  </header>
);
};
