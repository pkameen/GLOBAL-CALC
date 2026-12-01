import { ShieldAlert, Info, Globe2 } from 'lucide-react';
import { Card } from '../../components/common/Card';

interface RateInformationProps {
  providerName?: string;
  baseCurrency: string;
}

export const RateInformation = ({
  providerName = 'ExchangeRate-API (open.er-api.com)',
  baseCurrency,
}: RateInformationProps) => {
  return (
    <Card
      title="Rate Information & Transparency"
      subtitle="Understanding indicative market reference rates vs. commercial bank settlement rates"
      badge={<Info className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs text-amber-950">
            <p className="font-bold">Indicative Reference Rate Notice</p>
            <p className="leading-relaxed">
              Exchange rates displayed here are indicative reference rates. Actual bank TT rates, remittance rates, transfer fees and settlement rates may differ.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#101827]">
              <Globe2 className="w-3.5 h-3.5 text-[#10B981]" />
              <span>Reference Data Source</span>
            </div>
            <p className="text-[#5A6A80] leading-relaxed">
              Live rates are retrieved directly from <strong>{providerName}</strong> relative to{' '}
              <strong>{baseCurrency}</strong>. Cross-currency conversions and inverse rates are calculated using 28-digit Decimal.js arithmetic.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#101827]">
              <Info className="w-3.5 h-3.5 text-[#D6B875]" />
              <span>Commercial Settlement Guidance</span>
            </div>
            <p className="text-[#5A6A80] leading-relaxed">
              For exact invoice settlement, LC negotiation, or remittance quotes, verify your bank&apos;s live buy/sell spread or enter your contracted quote using Manual Mode in the Currency Converter.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};
