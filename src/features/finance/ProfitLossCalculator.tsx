import { useState, useMemo } from 'react';
import { Card } from '../../components/common/Card';
import {
  calculateProfitLoss,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { FinanceReportPayload } from './financeTypes';

interface ProfitLossCalculatorProps {
  currency: string;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const ProfitLossCalculator = ({
  currency,
  onSave,
}: ProfitLossCalculatorProps) => {
  const [purchaseCost, setPurchaseCost] = useState('500');
  const [sellingPrice, setSellingPrice] = useState('680');
  const [quantity, setQuantity] = useState('100');
  const [additionalExpenses, setAdditionalExpenses] = useState('4500');
  const [discount, setDiscount] = useState('1000');
  const [taxPercent, setTaxPercent] = useState('0');

  const result = useMemo(
    () =>
      calculateProfitLoss({
        purchaseCost,
        sellingPrice,
        quantity,
        additionalExpenses,
        discount,
        taxPercent,
      }),
    [additionalExpenses, discount, purchaseCost, quantity, sellingPrice, taxPercent]
  );

  const reportPayload: FinanceReportPayload = {
    calculatorType: 'Profit & Loss Calculator',
    currency,
    inputs: [
      { label: 'Purchase Cost / Unit', value: formatFinanceCurrency(purchaseCost || '0', currency) },
      { label: 'Selling Price / Unit', value: formatFinanceCurrency(sellingPrice || '0', currency) },
      { label: 'Quantity', value: quantity || '0' },
      { label: 'Additional Expenses', value: formatFinanceCurrency(additionalExpenses || '0', currency) },
      { label: 'Discount', value: formatFinanceCurrency(discount || '0', currency) },
    ],
    appliedRates: [{ label: 'Optional Sales Tax %', value: `${taxPercent || '0'}%` }],
    breakdown: [
      { label: 'Total Purchase Value', value: formatFinanceCurrency(result.totalPurchaseValue, currency) },
      { label: 'Total Sales Value (Net of Discount)', value: formatFinanceCurrency(result.totalSalesValue, currency) },
      { label: 'Total Expenses (Incl. Tax)', value: formatFinanceCurrency(result.totalExpenses, currency) },
      { label: 'Gross Profit', value: formatFinanceCurrency(result.grossProfit, currency) },
      { label: 'Gross Profit Margin', value: `${result.grossProfitMarginPercent}%` },
    ],
    finalResults: [
      {
        label: result.isProfit ? 'Net Profit' : 'Net Loss',
        value: formatFinanceCurrency(
          result.isProfit ? result.netProfit : result.lossAmount,
          currency
        ),
      },
      { label: 'Net Profit Margin', value: `${result.netProfitMarginPercent}%` },
      {
        label: result.isProfit ? 'Profit Per Unit' : 'Loss Per Unit',
        value: formatFinanceCurrency(
          result.isProfit ? result.profitPerUnit : result.lossPerUnit,
          currency
        ),
      },
    ],
  };

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Profit & Loss Calculator"
      subtitle="Evaluate total purchase value, net sales, expenses, unit profitability, and margins"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
            <div>
              <label htmlFor="pl-purchase" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Purchase Cost / Unit
              </label>
              <input
                id="pl-purchase"
                type="text"
                inputMode="decimal"
                value={purchaseCost}
                onChange={(e) => setPurchaseCost(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pl-selling" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Selling Price / Unit
              </label>
              <input
                id="pl-selling"
                type="text"
                inputMode="decimal"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pl-qty" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Quantity (Units)
              </label>
              <input
                id="pl-qty"
                type="text"
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pl-expenses" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Additional Expenses
              </label>
              <input
                id="pl-expenses"
                type="text"
                inputMode="decimal"
                value={additionalExpenses}
                onChange={(e) => setAdditionalExpenses(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pl-discount" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Total Discount Amount
              </label>
              <input
                id="pl-discount"
                type="text"
                inputMode="decimal"
                value={discount}
                onChange={(e) => setDiscount(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pl-tax" className="block text-xs font-semibold text-[#4B5565] mb-1">
                Optional Tax on Sales (%)
              </label>
              <input
                id="pl-tax"
                type="text"
                inputMode="decimal"
                value={taxPercent}
                onChange={(e) => setTaxPercent(sanitizeFinanceInput(e.target.value))}
                className={inputClass}
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {!result.valid ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">
                {result.error}
              </div>
            ) : (
              <>
                <div
                  className={`p-5 rounded-2xl border space-y-1.5 ${
                    result.isProfit
                      ? 'bg-[#101827] text-white border-[#10B981]/50'
                      : 'bg-rose-950 text-white border-rose-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                      {result.isProfit ? 'Net Profit' : 'Net Loss'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        result.isProfit
                          ? 'bg-[#10B981]/20 text-[#10B981]'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {result.isProfit ? 'Profitable' : 'Loss'}
                    </span>
                  </div>
                  <p
                    className={`text-3xl font-extrabold font-mono ${
                      result.isProfit ? 'text-[#10B981]' : 'text-rose-300'
                    }`}
                  >
                    {result.isProfit ? '+' : '-'}
                    {formatFinanceCurrency(
                      result.isProfit ? result.netProfit : result.lossAmount,
                      currency
                    )}
                  </p>
                  <p className="text-xs text-[#CBD5E1] font-mono">
                    Net Margin: {result.netProfitMarginPercent}% •{' '}
                    {result.isProfit
                      ? `Profit/Unit: ${formatFinanceCurrency(result.profitPerUnit, currency)}`
                      : `Loss/Unit: ${formatFinanceCurrency(result.lossPerUnit, currency)}`}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Total Purchase Value
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.totalPurchaseValue, currency)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Total Sales Value
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.totalSalesValue, currency)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Total Expenses
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.totalExpenses, currency)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
                    <span className="text-[10px] font-bold uppercase text-[#8392A7] block">
                      Gross Profit ({result.grossProfitMarginPercent}%)
                    </span>
                    <span className="font-mono font-bold text-[#101827] mt-0.5 block">
                      {formatFinanceCurrency(result.grossProfit, currency)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <FinanceReport
          payload={reportPayload}
          canSave={result.valid}
          onSave={() =>
            onSave(
              'Profit & Loss Calculation',
              `${quantity} units • Sales ${formatFinanceCurrency(result.totalSalesValue, currency)}`,
              `${result.isProfit ? 'Net Profit' : 'Net Loss'}: ${formatFinanceCurrency(result.isProfit ? result.netProfit : result.lossAmount, currency)} (${result.netProfitMarginPercent}%)`,
              reportPayload
            )
          }
        />
      </div>
    </Card>
  );
};
