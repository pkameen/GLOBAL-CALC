import { TrendingUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { formatTradeAmount } from './tradeCalculations';
import type { QuantityUnit, TradeCalculationOutput } from './tradeTypes';

interface TradeProfitAnalysisProps {
  currency: string;
  unit: QuantityUnit;
  output: TradeCalculationOutput;
}

export const TradeProfitAnalysis = ({
  currency,
  unit,
  output,
}: TradeProfitAnalysisProps) => {
  const curr = currency.toUpperCase() || 'USD';
  const isNetPositive = !output.netProfitTxn.startsWith('-');
  const isGrossPositive = !output.grossProfitTxn.startsWith('-');

  const metrics: {
    label: string;
    primary: string;
    secondary?: string;
    tone?: 'default' | 'positive' | 'negative' | 'gold';
  }[] = [
    {
      label: 'Total Investment',
      primary: `${formatTradeAmount(output.totalInvestmentTxn, curr)} ${curr}`,
      secondary: `₹${formatTradeAmount(output.totalInvestmentInr, 'INR')} INR`,
    },
    {
      label: 'Total Revenue',
      primary: `${formatTradeAmount(output.totalRevenueTxn, curr)} ${curr}`,
      secondary: `₹${formatTradeAmount(output.totalRevenueInr, 'INR')} INR`,
    },
    {
      label: 'Total Expenses',
      primary: `${formatTradeAmount(output.totalExpensesTxn, curr)} ${curr}`,
      secondary: 'Operational, freight & customs charges',
    },
    {
      label: 'Gross Profit',
      primary: `${isGrossPositive ? '+' : ''}${formatTradeAmount(output.grossProfitTxn, curr)} ${curr}`,
      tone: isGrossPositive ? 'positive' : 'negative',
      secondary: 'Revenue minus direct goods cost',
    },
    {
      label: 'Net Profit',
      primary: `${isNetPositive ? '+' : ''}${formatTradeAmount(output.netProfitTxn, curr)} ${curr}`,
      secondary: `₹${formatTradeAmount(output.netProfitInr, 'INR')} INR`,
      tone: isNetPositive ? 'positive' : 'negative',
    },
    {
      label: 'Profit Margin',
      primary: `${output.profitMarginPercent}%`,
      secondary: 'Net Profit / Total Revenue',
      tone: isNetPositive ? 'positive' : 'negative',
    },
    {
      label: 'Return on Investment (ROI)',
      primary: `${output.roiPercent}%`,
      secondary: 'Net Profit / Total Investment',
      tone: isNetPositive ? 'gold' : 'negative',
    },
    {
      label: `Cost Per ${unit}`,
      primary: `${formatTradeAmount(output.costPerUnitTxn, curr)} ${curr}`,
      secondary: `₹${formatTradeAmount(output.costPerUnitInr, 'INR')} INR`,
    },
    {
      label: `Profit Per ${unit}`,
      primary: `${!output.profitPerUnitTxn.startsWith('-') ? '+' : ''}${formatTradeAmount(output.profitPerUnitTxn, curr)} ${curr}`,
      tone: !output.profitPerUnitTxn.startsWith('-') ? 'positive' : 'negative',
      secondary:
        output.costPerKgTxn !== null
          ? `Cost/KG: ${formatTradeAmount(output.costPerKgTxn, curr)} ${curr}`
          : undefined,
    },
  ];

  const getToneClass = (tone?: 'default' | 'positive' | 'negative' | 'gold') => {
    if (tone === 'positive') return 'text-[#10B981]';
    if (tone === 'negative') return 'text-rose-600';
    if (tone === 'gold') return 'text-[#B69854]';
    return 'text-[#101827]';
  };

  return (
    <Card
      title="Profitability & Financial Analysis"
      subtitle="Decimal.js unit economics, margin ratios, and return on investment"
      badge={<TrendingUp className="w-4 h-4 text-[#10B981]" />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-col justify-between gap-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7]">
              {m.label}
            </span>
            <p className={`text-base sm:text-lg font-extrabold font-mono ${getToneClass(m.tone)}`}>
              {m.primary}
            </p>
            {m.secondary && (
              <span className="text-[11px] text-[#5A6A80] font-mono truncate">
                {m.secondary}
              </span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
