import { Link } from 'react-router-dom';
import {
  Calculator,
  ArrowLeftRight,
  TrendingUp,
  FileSpreadsheet,
  Ruler,
  Percent,
  Receipt,
  ArrowUpRight,
  Coins,
} from 'lucide-react';

  interface QuickModule {
    id: string;
    title: string;
    description: string;
    icon: typeof Calculator;
    path: string;
    tag: string;
    accentBg: string;
    iconColor: string;
  }

const MODULES: QuickModule[] = [
  {
    id: 'standard-calc',
    title: 'Standard Calculator',
    description: 'Precision arithmetic, memory registers, and powers with Decimal.js reliability.',
    icon: Calculator,
    path: '/calculator',
    tag: 'Core Engine',
    accentBg: 'bg-[#101827]/5 text-[#101827]',
    iconColor: 'text-[#101827]',
  },
  {
    id: 'currency-converter',
    title: 'Currency Converter',
    description: 'Multi-currency conversion engine with cross-rate comparisons across 150+ pairs.',
    icon: ArrowLeftRight,
    path: '/currency',
    tag: 'Institutional Forex',
    accentBg: 'bg-emerald-50 text-[#10B981]',
    iconColor: 'text-[#10B981]',
  },
  {
    id: 'usd-inr',
    title: 'USD to INR Calculator',
    description: 'Commercial foreign remittance and cross-border invoicing rate calculator.',
    icon: Coins,
    path: '/currency?from=USD&to=INR',
    tag: 'Key Forex Pair',
    accentBg: 'bg-[#D6B875]/15 text-[#B69854]',
    iconColor: 'text-[#B69854]',
  },
  {
    id: 'export-cost',
    title: 'Export Cost Calculator',
    description: 'BOM materials, domestic logistics, export duty, and per-unit FOB export pricing.',
    icon: FileSpreadsheet,
    path: '/costing',
    tag: 'Consignment',
    accentBg: 'bg-teal-50 text-teal-700',
    iconColor: 'text-teal-700',
  },
  {
    id: 'gst-calc',
    title: 'GST Calculator',
    description: 'Commercial GST calculation for 5%, 12%, 18%, and 28% tax slabs with CGST/SGST.',
    icon: Receipt,
    path: '/finance',
    tag: 'Tax & Compliance',
    accentBg: 'bg-indigo-50 text-indigo-700',
    iconColor: 'text-indigo-700',
  },
  {
    id: 'unit-converter',
    title: 'Unit Converter',
    description: 'Metric and imperial conversions for length, mass, volume, temperature, and area.',
    icon: Ruler,
    path: '/converter',
    tag: 'Engineering Metrics',
    accentBg: 'bg-purple-50 text-purple-700',
    iconColor: 'text-purple-700',
  },
  {
    id: 'profit-loss',
    title: 'Profit & Loss',
    description: 'Gross margin, net markup, cost of goods sold, and commercial margin thresholds.',
    icon: TrendingUp,
    path: '/finance',
    tag: 'Commercial Finance',
    accentBg: 'bg-sky-50 text-sky-700',
    iconColor: 'text-sky-700',
  },
  {
    id: 'percentage-calc',
    title: 'Percentage Calculator',
    description: 'Rapid percentage differences, proportional markdowns, growth rates, and margins.',
    icon: Percent,
    path: '/calculator',
    tag: 'Analytical Ratios',
    accentBg: 'bg-amber-50 text-amber-700',
    iconColor: 'text-amber-700',
  },
];

  export const QuickActions = () => {
    return (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                  <h3 className="text-lg font-bold text-[#101827] tracking-tight">
                    Quick Access Modules
                  </h3>
                  <p className="text-xs text-[#5A6A80]">
                    Direct shortcuts to core business, trade, and financial calculating tools
                  </p>
              </div>
            </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {MODULES.map((mod) => {
                    const Icon = mod.icon;
                    return (
                      <Link
                        key={mod.id}
                        to={mod.path}
                        className="group bg-white rounded-2xl p-5 border border-[#E5E9F0] shadow-fintech hover:shadow-fintech-hover hover:border-[#D6B875] transition-all duration-200 flex flex-col justify-between"
                      >
                        <div>
                              <div className="flex items-center justify-between mb-3.5">
                                <div
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-black/5 ${mod.accentBg}`}
                                >
                                  <Icon className={`w-5 h-5 ${mod.iconColor}`} />
                                </div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F5F7FA] text-[#5A6A80] border border-[#E5E9F0]">
                                    {mod.tag}
                                  </span>
                              </div>

                              <h4 className="text-sm font-bold text-[#101827] group-hover:text-[#101827] transition-colors flex items-center gap-1.5">
                                <span>{mod.title}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 text-[#CBD5E1] group-hover:text-[#D6B875] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                              </h4>

                                <p className="mt-1.5 text-xs text-[#5A6A80] leading-relaxed line-clamp-2">
                                  {mod.description}
                                </p>
                            </div>

                              <div className="mt-4 pt-3 border-t border-[#F0F3F7] flex items-center justify-between text-xs font-semibold text-[#101827] group-hover:text-[#D6B875] transition-colors">
                                <span>Open tool</span>
                                <span className="text-sm">→</span>
                              </div>
                            </Link>
                            );
        })}
                          </div>
                        </section>
                        );
};
