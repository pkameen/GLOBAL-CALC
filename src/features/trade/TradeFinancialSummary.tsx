import { AlertCircle, BookmarkPlus, Check } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import { formatTradeAmount } from './tradeCalculations';
import { TradeReport } from './TradeReport';
import type { TradeCalculationInput, TradeCalculationOutput } from './tradeTypes';

interface TradeFinancialSummaryProps {
  input: TradeCalculationInput;
  output: TradeCalculationOutput;
  isEditing: boolean;
  justSaved: boolean;
  onSave: () => void;
  onSaveAsNew: () => void;
}

export const TradeFinancialSummary = ({
  input,
  output,
  isEditing,
  justSaved,
  onSave,
  onSaveAsNew,
}: TradeFinancialSummaryProps) => {
  const { tradeType, info } = input;
  const curr = info.currency.toUpperCase() || 'USD';
  const isExport = tradeType === 'export';
  const isProfitPositive = !output.netProfitTxn.startsWith('-');

  const primaryTotalCostTxn = isExport
    ? output.totalExportCostTxn
    : output.landedCostTxn;

  const invoiceValueTxn = isExport
    ? output.totalRevenueTxn
    : output.breakdown.find((b) => b.key === 'invoiceValue')?.amountInTxn || '0';

  return (
    <Card
      title="Financial Summary"
      action={
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="gold"
            size="xs"
            onClick={onSave}
            icon={justSaved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
          >
            {justSaved ? 'Saved' : isEditing ? 'Update' : 'Save'}
          </Button>
          {isEditing && (
            <Button type="button" variant="outline" size="xs" onClick={onSaveAsNew}>
              New
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-3.5">
        {output.validationMessage && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{output.validationMessage}</span>
          </div>
        )}

        {/* Compact Midnight Navy Result Card */}
        <div className="p-4 rounded-2xl bg-[#101827] text-white border border-[#192536] space-y-2.5">
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[#8392A7]">
              {isExport ? 'Total Export Cost' : 'Total Landed Cost'}
            </span>
            <span className="font-mono text-[#D6B875]">
              {output.exchangeRateUsed
                ? `1 ${curr} = ${formatExchangeRateDisplay(output.exchangeRateUsed)} INR`
                : 'Rate Pending'}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#D6B875]">
              {formatTradeAmount(primaryTotalCostTxn, curr)}{' '}
              <span className="text-sm text-white/80">{curr}</span>
            </p>
            <span className="text-xs font-mono text-[#CBD5E1]">
              ₹{formatTradeAmount(output.totalCostInInr, 'INR')} INR
            </span>
          </div>
        </div>

        {/* Key Required Metrics Grid */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 text-xs tabular-nums">
            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Invoice Value
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {formatTradeAmount(invoiceValueTxn, curr)} {curr}
              </span>
            </div>

            {!isExport && (
              <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                  CIF Value
                </span>
                <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                  {formatTradeAmount(output.totalCifValueTxn, curr)} {curr}
                </span>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Cost Per {info.unit}
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {formatTradeAmount(output.costPerUnitTxn, curr)} {curr}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Profit & Margin
              </span>
              <span
                className={`font-mono font-extrabold mt-0.5 block ${isProfitPositive ? 'text-[#10B981]' : 'text-rose-600'
                  }`}
              >
                {isProfitPositive ? '+' : ''}
                {formatTradeAmount(output.netProfitTxn, curr)} ({output.profitMarginPercent}%)
              </span>
            </div>
          </div>

          {/* Compact Export PDF / Excel Actions */}
          <div className="pt-2 border-t border-[#F0F3F7]">
            <TradeReport input={input} output={output} />
          </div>
        </div>
    </Card>
  );
};
