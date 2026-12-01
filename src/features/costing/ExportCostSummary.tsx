import Decimal from 'decimal.js';
import { AlertCircle, BookmarkPlus, Check } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import { formatTradeAmount } from '../trade/tradeCalculations';
import { ExportCostingReport } from './ExportCostingReport';
import type { ExportCostingResult, ExportCostingSheetInput } from './exportCostingTypes';

interface ExportCostSummaryProps {
  input: ExportCostingSheetInput;
  result: ExportCostingResult;
  isEditing: boolean;
  justSaved: boolean;
  onSave: () => void;
  onSaveAsNew: () => void;
}

export const ExportCostSummary = ({
  input,
  result,
  isEditing,
  justSaved,
  onSave,
  onSaveAsNew,
}: ExportCostSummaryProps) => {
  const { header } = input;
  const baseCurr = header.baseCurrency.toUpperCase() || 'INR';
  const invoiceCurr = header.invoiceCurrency.toUpperCase() || 'USD';
  const sameCurrency = baseCurr === invoiceCurr;
  const isProfitPositive = !result.netProfitBase.startsWith('-');

  const purchaseTotalBase =
    result.categorySummaries.find((c) => c.key === 'purchase')?.totalBase || '0';
  const additionalExpensesBase = new Decimal(result.totalExportCostBase || 0)
    .minus(new Decimal(purchaseTotalBase || 0))
    .toFixed(2);

  return (
    <Card
      title="5. Final Cost Summary"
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
        {result.validationErrors.length > 0 && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1 text-xs text-amber-900">
            {result.validationErrors.map((err) => (
              <div key={err} className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {/* Hero Totals */}
        <div className="p-4 rounded-2xl bg-[#101827] text-white border border-[#192536] space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[#8392A7]">
              Total Export Cost
            </span>
            {!sameCurrency && (
              <span className="font-mono text-[#D6B875]">
                {result.exchangeRateUsed
                  ? `1 ${invoiceCurr} = ${formatExchangeRateDisplay(result.exchangeRateUsed)} ${baseCurr}`
                  : 'FX Pending'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#D6B875]">
              {formatTradeAmount(result.totalExportCostBase, baseCurr)}{' '}
              <span className="text-sm text-white/80">{baseCurr}</span>
            </p>
            {!sameCurrency && (
              <span className="text-xs font-mono text-[#CBD5E1]">
                {formatTradeAmount(result.totalExportCostInvoice, invoiceCurr)} {invoiceCurr}
              </span>
            )}
          </div>
        </div>

        {/* All Required Cost & Profit Metrics */}
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 text-xs tabular-nums">
            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Total Product Cost
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {formatTradeAmount(purchaseTotalBase, baseCurr)} {baseCurr}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Additional Expenses
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {formatTradeAmount(additionalExpensesBase, baseCurr)} {baseCurr}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Cost Per KG
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {result.costPerKgBase !== null
                  ? `${formatTradeAmount(result.costPerKgBase, baseCurr)} ${baseCurr}`
                  : 'N/A'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Cost Per Package
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {result.costPerPackageBase !== null
                  ? `${formatTradeAmount(result.costPerPackageBase, baseCurr)} ${baseCurr}`
                  : 'N/A'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Selling Price
              </span>
              <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                {formatTradeAmount(result.totalSellingValueInvoice, invoiceCurr)} {invoiceCurr}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                Net Profit & Margin
              </span>
              <span
                className={`font-mono font-extrabold mt-0.5 block ${isProfitPositive ? 'text-[#10B981]' : 'text-rose-600'
                  }`}
              >
                {isProfitPositive ? '+' : ''}
                {formatTradeAmount(result.netProfitBase, baseCurr)} ({result.profitMarginPercent}%)
              </span>
            </div>
          </div>

          {/* Compact PDF & Excel Export Actions */}
          <div className="pt-2 border-t border-[#F0F3F7]">
            <ExportCostingReport input={input} result={result} />
          </div>
        </div>
    </Card>
  );
};
