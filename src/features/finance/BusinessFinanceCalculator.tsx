import { useState, useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  calculateBusinessExpensesTotal,
  calculateBusinessRevenue,
  calculateCashFlow,
  calculateROI,
  calculateWorkingCapitalAndRatio,
  formatFinanceCurrency,
  sanitizeFinanceInput,
} from './financeCalculations';
import { FinanceReport } from './FinanceReport';
import type { BusinessExpenseEntry, FinanceReportPayload } from './financeTypes';

type BusinessToolTab = 'revenue' | 'expenses' | 'cash_flow' | 'roi' | 'working_capital';

interface BusinessFinanceCalculatorProps {
  currency: string;
  initialTab?: BusinessToolTab;
  onSave: (
    title: string,
    inputSummary: string,
    resultSummary: string,
    payload: FinanceReportPayload
  ) => void;
}

export const BusinessFinanceCalculator = ({
  currency,
  initialTab = 'revenue',
  onSave,
}: BusinessFinanceCalculatorProps) => {
  const [subTab, setSubTab] = useState<BusinessToolTab>(initialTab);

  // A. Revenue
  const [unitPrice, setUnitPrice] = useState('1200');
  const [quantity, setQuantity] = useState('150');

  // B. Expenses
  const [expenseEntries, setExpenseEntries] = useState<BusinessExpenseEntry[]>([
    { id: 'exp1', category: 'Operations & Logistics', amount: '25000' },
    { id: 'exp2', category: 'Payroll & Admin', amount: '40000' },
  ]);

  // C. Cash Flow
  const [openingBalance, setOpeningBalance] = useState('100000');
  const [cashInflow, setCashInflow] = useState('85000');
  const [cashOutflow, setCashOutflow] = useState('52000');

  // D. ROI
  const [initialInvestment, setInitialInvestment] = useState('200000');
  const [netReturn, setNetReturn] = useState('56000');

  // E & F. Working Capital & Current Ratio
  const [currentAssets, setCurrentAssets] = useState('450000');
  const [currentLiabilities, setCurrentLiabilities] = useState('225000');

  const totalRevenue = useMemo(
    () => calculateBusinessRevenue(unitPrice, quantity),
    [quantity, unitPrice]
  );

  const totalExpenses = useMemo(
    () => calculateBusinessExpensesTotal(expenseEntries),
    [expenseEntries]
  );

  const cashFlow = useMemo(
    () => calculateCashFlow(openingBalance, cashInflow, cashOutflow),
    [cashInflow, cashOutflow, openingBalance]
  );

  const roiResult = useMemo(
    () => calculateROI(initialInvestment, netReturn),
    [initialInvestment, netReturn]
  );

  const wcResult = useMemo(
    () => calculateWorkingCapitalAndRatio(currentAssets, currentLiabilities),
    [currentAssets, currentLiabilities]
  );

  const reportPayload: FinanceReportPayload = useMemo(() => {
    if (subTab === 'revenue') {
      return {
        calculatorType: 'Business Revenue Calculator',
        currency,
        inputs: [
          { label: 'Unit Price', value: formatFinanceCurrency(unitPrice || '0', currency) },
          { label: 'Quantity', value: quantity || '0' },
        ],
        appliedRates: [],
        breakdown: [],
        finalResults: [
          { label: 'Total Revenue', value: formatFinanceCurrency(totalRevenue, currency) },
        ],
      };
    }
    if (subTab === 'expenses') {
      return {
        calculatorType: 'Business Expense Calculator',
        currency,
        inputs: [{ label: 'Expense Categories', value: String(expenseEntries.length) }],
        appliedRates: [],
        breakdown: expenseEntries.map((e) => ({
          label: e.category || 'Expense',
          value: formatFinanceCurrency(e.amount || '0', currency),
        })),
        finalResults: [
          { label: 'Total Expenses', value: formatFinanceCurrency(totalExpenses, currency) },
        ],
      };
    }
    if (subTab === 'cash_flow') {
      return {
        calculatorType: 'Cash Flow Calculator',
        currency,
        inputs: [
          { label: 'Opening Balance', value: formatFinanceCurrency(openingBalance || '0', currency) },
          { label: 'Cash Inflow', value: formatFinanceCurrency(cashInflow || '0', currency) },
          { label: 'Cash Outflow', value: formatFinanceCurrency(cashOutflow || '0', currency) },
        ],
        appliedRates: [],
        breakdown: [
          { label: 'Net Cash Flow', value: formatFinanceCurrency(cashFlow.netCashFlow, currency) },
        ],
        finalResults: [
          { label: 'Closing Cash Balance', value: formatFinanceCurrency(cashFlow.closingBalance, currency) },
        ],
      };
    }
    if (subTab === 'roi') {
      return {
        calculatorType: 'ROI Calculator',
        currency,
        inputs: [
          { label: 'Initial Investment', value: formatFinanceCurrency(initialInvestment || '0', currency) },
          { label: 'Net Return', value: formatFinanceCurrency(netReturn || '0', currency) },
        ],
        appliedRates: [],
        breakdown: [
          { label: 'Total Ending Value', value: formatFinanceCurrency(roiResult.totalValue, currency) },
        ],
        finalResults: [{ label: 'ROI Percentage', value: `${roiResult.roiPercent}%` }],
      };
    }
    return {
      calculatorType: 'Working Capital & Current Ratio',
      currency,
      inputs: [
        { label: 'Current Assets', value: formatFinanceCurrency(currentAssets || '0', currency) },
        { label: 'Current Liabilities', value: formatFinanceCurrency(currentLiabilities || '0', currency) },
      ],
      appliedRates: [],
      breakdown: [],
      finalResults: [
        { label: 'Working Capital', value: formatFinanceCurrency(wcResult.workingCapital, currency) },
        { label: 'Current Ratio', value: wcResult.currentRatio !== null ? `${wcResult.currentRatio}x` : 'N/A' },
      ],
    };
  }, [
    cashFlow.closingBalance,
    cashFlow.netCashFlow,
    cashInflow,
    cashOutflow,
    currency,
    currentAssets,
    currentLiabilities,
    expenseEntries,
    initialInvestment,
    netReturn,
    openingBalance,
    quantity,
    roiResult.roiPercent,
    roiResult.totalValue,
    subTab,
    totalExpenses,
    totalRevenue,
    unitPrice,
    wcResult.currentRatio,
    wcResult.workingCapital,
  ]);

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Business Financial Calculators"
      subtitle="Revenue, multi-entry expenses, cash flow, ROI, working capital, and current liquidity ratio"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-1.5 bg-[#F5F7FA] p-1 rounded-xl border border-[#E5E9F0]">
          {(
            [
              { id: 'revenue', label: 'A. Revenue' },
              { id: 'expenses', label: 'B. Expenses' },
              { id: 'cash_flow', label: 'C. Cash Flow' },
              { id: 'roi', label: 'D. ROI' },
              { id: 'working_capital', label: 'E & F. Working Capital & Ratio' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${subTab === t.id
                  ? 'bg-[#101827] text-white shadow-xs'
                  : 'text-[#5A6A80] hover:text-[#101827]'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Sub-tab A: Revenue */}
        {subTab === 'revenue' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="biz-unit-price" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Unit Price
                </label>
                <input
                  id="biz-unit-price"
                  type="text"
                  inputMode="decimal"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="biz-qty" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Quantity
                </label>
                <input
                  id="biz-qty"
                  type="text"
                  inputMode="decimal"
                  value={quantity}
                  onChange={(e) => setQuantity(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="md:col-span-6 p-5 rounded-2xl bg-[#101827] text-white">
              <span className="text-[10px] uppercase font-bold text-[#8392A7] block">
                Total Revenue
              </span>
              <p className="text-3xl font-extrabold font-mono text-[#D6B875] mt-1">
                {formatFinanceCurrency(totalRevenue, currency)}
              </p>
            </div>
          </div>
        )}

        {/* Sub-tab B: Expenses */}
        {subTab === 'expenses' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#101827]">
                Business Expense Entries ({expenseEntries.length})
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  setExpenseEntries((prev) => [
                    ...prev,
                    { id: `exp_${Date.now()}`, category: '', amount: '' },
                  ])
                }
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Expense
              </Button>
            </div>

            <div className="space-y-2">
              {expenseEntries.map((entry, idx) => (
                <div key={entry.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={entry.category}
                    onChange={(e) =>
                      setExpenseEntries((prev) =>
                        prev.map((item) =>
                          item.id === entry.id ? { ...item, category: e.target.value } : item
                        )
                      )
                    }
                    placeholder={`Category #${idx + 1}`}
                    className="col-span-7 px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827]"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    value={entry.amount}
                    onChange={(e) =>
                      setExpenseEntries((prev) =>
                        prev.map((item) =>
                          item.id === entry.id
                            ? { ...item, amount: sanitizeFinanceInput(e.target.value) }
                            : item
                        )
                      )
                    }
                    placeholder="0.00"
                    className="col-span-4 px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-bold font-mono text-[#101827]"
                  />
                  <div className="col-span-1 flex justify-end">
                    {expenseEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpenseEntries((prev) => prev.filter((item) => item.id !== entry.id))
                        }
                        className="p-1.5 text-[#8392A7] hover:text-rose-600"
                        aria-label="Remove expense row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#101827] text-white flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#8392A7]">
                Total Expenses
              </span>
              <span className="text-2xl font-extrabold font-mono text-[#D6B875]">
                {formatFinanceCurrency(totalExpenses, currency)}
              </span>
            </div>
          </div>
        )}

        {/* Sub-tab C: Cash Flow */}
        {subTab === 'cash_flow' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="cf-open" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Opening Balance
                </label>
                <input
                  id="cf-open"
                  type="text"
                  inputMode="decimal"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(sanitizeFinanceInput(e.target.value, true))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cf-in" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Cash Inflow
                </label>
                <input
                  id="cf-in"
                  type="text"
                  inputMode="decimal"
                  value={cashInflow}
                  onChange={(e) => setCashInflow(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="cf-out" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Cash Outflow
                </label>
                <input
                  id="cf-out"
                  type="text"
                  inputMode="decimal"
                  value={cashOutflow}
                  onChange={(e) => setCashOutflow(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#101827] text-white space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-[#8392A7] block">
                Closing Cash Balance
              </span>
              <p className="text-2xl font-extrabold font-mono text-[#D6B875]">
                {formatFinanceCurrency(cashFlow.closingBalance, currency)}
              </p>
              <p
                className={`text-xs font-mono font-semibold ${cashFlow.netCashFlow.startsWith('-') ? 'text-rose-400' : 'text-[#10B981]'
                  }`}
              >
                Net Cash Flow: {formatFinanceCurrency(cashFlow.netCashFlow, currency)}
              </p>
            </div>
          </div>
        )}

        {/* Sub-tab D: ROI */}
        {subTab === 'roi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="roi-inv" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Initial Investment
                </label>
                <input
                  id="roi-inv"
                  type="text"
                  inputMode="decimal"
                  value={initialInvestment}
                  onChange={(e) => setInitialInvestment(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="roi-ret" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Net Return
                </label>
                <input
                  id="roi-ret"
                  type="text"
                  inputMode="decimal"
                  value={netReturn}
                  onChange={(e) => setNetReturn(sanitizeFinanceInput(e.target.value, true))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="lg:col-span-6 p-5 rounded-2xl bg-[#101827] text-white">
              {!roiResult.valid ? (
                <p className="text-xs text-rose-300 font-semibold">{roiResult.error}</p>
              ) : (
                <>
                  <span className="text-[10px] uppercase font-bold text-[#8392A7] block">
                    Return on Investment (ROI)
                  </span>
                  <p className="text-3xl font-extrabold font-mono text-[#10B981] mt-1">
                    {roiResult.roiPercent}%
                  </p>
                  <p className="text-xs text-[#CBD5E1] font-mono mt-1">
                    Total Ending Value: {formatFinanceCurrency(roiResult.totalValue, currency)}
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Sub-tab E & F: Working Capital & Current Ratio */}
        {subTab === 'working_capital' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="wc-assets" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Current Assets
                </label>
                <input
                  id="wc-assets"
                  type="text"
                  inputMode="decimal"
                  value={currentAssets}
                  onChange={(e) => setCurrentAssets(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="wc-liab" className="block text-xs font-semibold text-[#4B5565] mb-1">
                  Current Liabilities
                </label>
                <input
                  id="wc-liab"
                  type="text"
                  inputMode="decimal"
                  value={currentLiabilities}
                  onChange={(e) => setCurrentLiabilities(sanitizeFinanceInput(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#101827] text-white">
                <span className="text-[10px] uppercase font-bold text-[#8392A7] block">
                  Working Capital
                </span>
                <p
                  className={`text-xl font-extrabold font-mono mt-1 ${wcResult.workingCapital.startsWith('-') ? 'text-rose-400' : 'text-[#D6B875]'
                    }`}
                >
                  {formatFinanceCurrency(wcResult.workingCapital, currency)}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase font-bold text-[#8392A7] block">
                  Current Ratio
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {wcResult.currentRatio !== null ? `${wcResult.currentRatio}x` : 'N/A'}
                </p>
                {wcResult.error && (
                  <span className="text-[10px] text-rose-600 block mt-0.5">{wcResult.error}</span>
                )}
              </div>
            </div>
          </div>
        )}

        <FinanceReport
          payload={reportPayload}
          canSave={subTab !== 'roi' || roiResult.valid}
          onSave={() => {
            const firstRes = reportPayload.finalResults[0];
            onSave(
              reportPayload.calculatorType,
              reportPayload.inputs.map((i) => `${i.label}: ${i.value}`).join(' • '),
              firstRes ? `${firstRes.label}: ${firstRes.value}` : '',
              reportPayload
            );
          }}
        />
      </div>
    </Card>
  );
};
