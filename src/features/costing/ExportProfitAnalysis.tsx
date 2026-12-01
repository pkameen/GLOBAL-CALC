import { TrendingUp } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { formatTradeAmount } from '../trade/tradeCalculations';
import type { ExportCostingResult } from './exportCostingTypes';

interface ExportProfitAnalysisProps {
  baseCurrency: string;
  invoiceCurrency: string;
  result: ExportCostingResult;
}

export const ExportProfitAnalysis = ({
  baseCurrency,
  invoiceCurrency,
  result,
}: ExportProfitAnalysisProps) => {
  const sameCurrency = baseCurrency.toUpperCase() === invoiceCurrency.toUpperCase();
  const isProfitPositive = !result.netProfitBase.startsWith('-');

  const cards: {
    label: string;
    value: string;
    sub?: string;
    tone?: 'default' | 'positive' | 'negative' | 'gold';
  }[] = [
    {
      label: 'Total Purchase Investment',
      value: `${formatTradeAmount(result.totalProductPurchaseCostBase, baseCurrency)} ${baseCurrency}`,
    },
    {
      label: 'Total Export Expenses',
      value: `${formatTradeAmount(result.totalExportExpensesBase, baseCurrency)} ${baseCurrency}`,
      sub: 'Categories B through G',
    },
    {
      label: 'Total Export Cost',
      value: `${formatTradeAmount(result.totalExportCostBase, baseCurrency)} ${baseCurrency}`,
      sub: sameCurrency
        ? undefined
        : `${formatTradeAmount(result.totalExportCostInvoice, invoiceCurrency)} ${invoiceCurrency}`,
    },
    {
      label: 'Total Invoice Value',
      value: `${formatTradeAmount(result.totalSellingValueInvoice, invoiceCurrency)} ${invoiceCurrency}`,
      sub: sameCurrency
        ? undefined
        : `${formatTradeAmount(result.totalSellingValueBase, baseCurrency)} ${baseCurrency}`,
    },
    {
      label: 'Total Expected Profit',
      value: `${isProfitPositive ? '+' : ''}${formatTradeAmount(result.netProfitBase, baseCurrency)} ${baseCurrency}`,
      sub: sameCurrency
        ? undefined
        : `${isProfitPositive ? '+' : ''}${formatTradeAmount(result.netProfitInvoice, invoiceCurrency)} ${invoiceCurrency}`,
      tone: isProfitPositive ? 'positive' : 'negative',
    },
    {
      label: 'Net Profit Margin',
      value: `${result.profitMarginPercent}%`,
      sub: 'Net Profit ÷ Revenue',
      tone: isProfitPositive ? 'positive' : 'negative',
    },
    {
      label: 'Return on Investment (ROI)',
      value: `${result.roiPercent}%`,
      sub: 'Net Profit ÷ Total Cost',
      tone: isProfitPositive ? 'gold' : 'negative',
    },
    {
      label: 'Cost Per KG',
      value:
        result.costPerKgBase !== null
          ? `${formatTradeAmount(result.costPerKgBase, baseCurrency)} ${baseCurrency}`
          : 'N/A',
      sub:
        result.costPerKgInvoice !== null && !sameCurrency
          ? `${formatTradeAmount(result.costPerKgInvoice, invoiceCurrency)} ${invoiceCurrency}/KG`
          : undefined,
    },
    {
      label: 'Selling Price Per KG',
      value:
        result.sellingPricePerKgInvoice !== null
          ? `${formatTradeAmount(result.sellingPricePerKgInvoice, invoiceCurrency)} ${invoiceCurrency}`
          : 'N/A',
      sub:
        result.sellingPricePerKgBase !== null && !sameCurrency
          ? `${formatTradeAmount(result.sellingPricePerKgBase, baseCurrency)} ${baseCurrency}/KG`
          : undefined,
    },
    {
      label: 'Break-even Selling Price',
      value: `${formatTradeAmount(result.breakEvenTotalInvoice, invoiceCurrency)} ${invoiceCurrency}`,
      sub:
        result.breakEvenPerKgBase !== null
          ? `${formatTradeAmount(result.breakEvenPerKgBase, baseCurrency)} ${baseCurrency}/KG`
          : undefined,
      tone: 'gold',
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
      title="Export Pricing Analysis"
      subtitle="Key export unit economics, profitability, and break-even benchmarks"
      badge={<TrendingUp className="w-4 h-4 text-[#10B981]" />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-col justify-between gap-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7]">
              {c.label}
            </span>
            <p className={`text-sm sm:text-base font-extrabold font-mono ${getToneClass(c.tone)}`}>
              {c.value}
            </p>
            {c.sub && (
              <span className="text-[10px] text-[#5A6A80] font-mono truncate">
                {c.sub}
              </span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
