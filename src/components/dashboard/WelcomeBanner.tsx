import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Calculator, ArrowLeftRight, Sparkles, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';
import { useSettings } from '../../features/settings';

export const WelcomeBanner = () => {
  const { settings, t, formatDateTime } = useSettings();
  const [mountDate] = useState<Date>(() => new Date());
  const currentDateFormatted = formatDateTime(mountDate, false);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#101827] via-[#162238] to-[#192536] text-white p-6 sm:p-8 lg:p-10 border border-[#192536] shadow-xl">
      {/* Subtle Geometric Glow Accents */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-[#D6B875]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 bg-[#10B981]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          {/* Date & Status Pill */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#192536]/80 text-[#D6B875] text-xs font-semibold border border-[#D6B875]/30 shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-[#D6B875]" />
              <span>{currentDateFormatted}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981]/15 text-[#10B981] text-xs font-semibold border border-[#10B981]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>System Online</span>
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {t('dashboard.welcomeTitle')}
          </h2>

          {/* Subheading */}
          <p className="text-sm sm:text-base text-[#CBD5E1] font-normal leading-relaxed">
            {t('dashboard.welcomeSub')}
          </p>

          <p className="text-xs text-[#8392A7] leading-relaxed pt-1">
            Engineered with high-precision <span className="text-white font-medium">Decimal.js</span> for multi-currency trade, commercial taxation, FOB export consignments, and institutional wealth planning.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
          <Link to={settings.general.defaultCalculator}>
            <Button
              variant="gold"
              size="md"
              className="w-full sm:w-auto"
              icon={<Calculator className="w-4 h-4" />}
            >
              {t('dashboard.launchCalc')}
            </Button>
          </Link>

          <Link to="/currency">
            <Button
              variant="outline"
              size="md"
              className="w-full sm:w-auto bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/40"
              icon={<ArrowLeftRight className="w-4 h-4 text-[#D6B875]" />}
            >
              {t('dashboard.convertCurrency')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Feature Strip */}
      <div className="mt-8 pt-6 border-t border-[#192536] grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
        <div className="flex items-center gap-2 text-[#CBD5E1]">
          <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>Institutional Grade Reliability</span>
        </div>
        <div className="flex items-center gap-2 text-[#CBD5E1]">
          <Sparkles className="w-4 h-4 text-[#D6B875] shrink-0" />
          <span>Zero Calculation Deviation</span>
        </div>
        <div className="flex items-center gap-2 text-[#CBD5E1] col-span-2 sm:col-span-1">
          <span className="w-2 h-2 rounded-full bg-[#D6B875] shrink-0" />
          <span>Private Client-Side Execution</span>
        </div>
      </div>
    </div>
  );
};
