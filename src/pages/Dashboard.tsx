import { useState } from 'react';
import { Link } from 'react-router-dom';
import { centralHistoryService, type UnifiedHistoryRecord } from '../features/history';
import { useSettings } from '../features/settings';
import {
  Compass,
  Calculator,
  ArrowLeftRight,
  TrendingUp,
  Ship,
  FileSpreadsheet,
  Ruler,
  Landmark,
  History,
  ArrowRight,
  Clock,
} from 'lucide-react';

const SHORTCUTS = [
  { label: 'Calculator', path: '/calculator', icon: Calculator },
  { label: 'Currency', path: '/currency', icon: ArrowLeftRight },
  { label: 'Rates', path: '/exchange-rates', icon: TrendingUp },
  { label: 'Trade', path: '/trade', icon: Ship },
  { label: 'Export', path: '/costing', icon: FileSpreadsheet },
  { label: 'Units', path: '/converter', icon: Ruler },
  { label: 'Finance', path: '/finance', icon: Landmark },
  { label: 'History', path: '/history', icon: History },
];

export const Dashboard = () => {
  const { settings, t } = useSettings();
  const [recentHistory] = useState<UnifiedHistoryRecord[]>(() =>
    centralHistoryService.getAll().slice(0, 3)
  );

  return (
    <div className="max-w-2xl mx-auto space-y-2.5 sm:space-y-3">
      {/* Compact Brand Header & Greeting */}
      {settings.appearance.showWelcomeBanner && (
        <div className="flex items-center justify-between gap-2.5 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#192536] to-[#101827] border border-[#D6B875]/35 flex items-center justify-center text-[#D6B875] shadow-xs shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-[#101827] tracking-tight leading-tight truncate">
                {t('app.name')}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#5A6A80] truncate">
                {t('dashboard.welcomeSub')}
              </p>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] font-bold text-[#059669]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            Ready
          </span>
        </div>
      )}

      {/* Primary Calculator Access Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#101827] via-[#152033] to-[#192536] text-white p-3.5 sm:p-4 border border-[#D6B875]/25 shadow-fintech flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-[#D6B875]/10 blur-2xl" />
        <div className="relative">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#D6B875]">
            Primary Workspace
          </span>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight mt-0.5">
            Smart Financial Calculator
          </h3>
          <p className="text-[11px] sm:text-xs text-[#CBD5E1] mt-0.5">
            Precision math, live currency conversion, voice & history.
          </p>
        </div>

        <div className="relative flex items-center gap-2 shrink-0">
          <Link
            to={settings.general.defaultCalculator || '/calculator'}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#D6B875] hover:bg-[#E7CF9B] active:scale-[0.98] text-[#101827] text-xs font-extrabold transition-all shadow-sm"
          >
            <Calculator className="w-4 h-4" />
            <span>Open Calculator</span>
          </Link>
          <Link
            to="/currency"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#192536] hover:bg-[#223247] active:scale-[0.98] text-white text-xs font-semibold border border-[#2C3E58] transition-all"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#10B981]" />
            <span>FX</span>
          </Link>
        </div>
      </div>

      {/* Compact Quick-Access Shortcuts */}
      {settings.appearance.showQuickActions && (
        <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech p-2 sm:p-2.5">
          <div className="grid grid-cols-2 min-[360px]:grid-cols-4 gap-1 sm:gap-1.5">
            {SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl hover:bg-[#F5F7FA] active:scale-[0.97] text-center transition-all group"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0]/70 group-hover:bg-[#101827] group-hover:border-[#101827] text-[#101827] group-hover:text-[#D6B875] flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#101827] truncate w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Recent Activity */}
      <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech px-3.5 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#101827] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#10B981]" />
            {t('dashboard.recentCalculations')}
          </span>
          {recentHistory.length > 0 ? (
            <Link
              to="/history"
              className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
            >
              <span>All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ) : (
            <span className="text-[11px] text-[#8392A7]">No recent entries</span>
          )}
        </div>

        {recentHistory.length > 0 && (
          <div className="divide-y divide-[#F0F3F7] mt-1.5">
            {recentHistory.map((item) => (
              <div
                key={item.id}
                className="py-1.5 flex items-center justify-between gap-3 text-xs"
              >
                <span className="font-medium text-[#101827] truncate">
                  {item.title}
                </span>
                <span className="font-mono tabular-nums font-bold text-[#10B981] shrink-0">
                  {item.mainResult}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
