import React, { useState, useMemo } from 'react';
import { RotateCcw, ChevronDown, ChevronUp, History } from 'lucide-react';
import { Button } from '../components/common/Button';
import { historyService } from '../services/firebaseService';
import { centralHistoryService } from '../features/history';
import { useSettings } from '../features/settings';
import { CurrencySelector } from '../features/currency/CurrencySelector';
import { buildCurrencyCatalog } from '../features/currency/currencyService';
import { currencyStorage } from '../features/currency/currencyStorage';
import {
  FINANCE_CATEGORIES,
  GSTCalculator,
  ProfitLossCalculator,
  ProfitMarginCalculator,
  DiscountCalculator,
  CommissionCalculator,
  InterestCalculator,
  LoanEMICalculator,
  TaxCalculator,
  BreakEvenCalculator,
  BusinessFinanceCalculator,
  FinanceHistory,
  financeHistoryStorage,
  type FinanceCategoryId,
  type FinanceHistoryRecord,
  type FinanceReportPayload,
} from '../features/finance';

type FinanceToolId =
  | 'gst'
  | 'profit_loss'
  | 'profit_margin'
  | 'markup'
  | 'discount'
  | 'commission'
  | 'simple_interest'
  | 'compound_interest'
  | 'loan_emi'
  | 'general_tax'
  | 'break_even'
  | 'roi'
  | 'cash_flow';

interface FinanceToolOption {
  id: FinanceToolId;
  label: string;
  category: FinanceCategoryId;
}

const FINANCE_TOOL_OPTIONS: FinanceToolOption[] = [
  { id: 'gst', label: 'GST Calculator', category: 'gst' },
  { id: 'profit_loss', label: 'Profit & Loss', category: 'profit_loss' },
  { id: 'profit_margin', label: 'Profit Margin', category: 'margin_markup' },
  { id: 'markup', label: 'Markup', category: 'margin_markup' },
  { id: 'discount', label: 'Discount', category: 'discount' },
  { id: 'commission', label: 'Commission', category: 'commission' },
  { id: 'simple_interest', label: 'Simple Interest', category: 'interest' },
  { id: 'compound_interest', label: 'Compound Interest', category: 'interest' },
  { id: 'loan_emi', label: 'Loan EMI', category: 'loan_emi' },
  { id: 'general_tax', label: 'General Tax', category: 'tax' },
  { id: 'break_even', label: 'Break-even', category: 'break_even' },
  { id: 'roi', label: 'ROI', category: 'business' },
  { id: 'cash_flow', label: 'Cash Flow', category: 'business' },
];

function mapPreferredToTool(pref: FinanceCategoryId): FinanceToolId {
  if (pref === 'margin_markup') return 'profit_margin';
  if (pref === 'interest') return 'compound_interest';
  if (pref === 'tax') return 'general_tax';
  if (pref === 'business') return 'roi';
  return pref;
}

export const FinanceCalculator: React.FC = () => {
  const { settings } = useSettings();
  const [selectedTool, setSelectedTool] = useState<FinanceToolId>(() =>
      mapPreferredToTool(settings.calculators.finance.preferredCalculator || 'gst')
    );
  const [currency, setCurrency] = useState<string>(
    () =>
      settings.calculators.finance.defaultCurrency ||
      settings.general.defaultCurrency ||
      'INR'
  );
  const [resetNonce, setResetNonce] = useState(0);
  const [showSavedHistory, setShowSavedHistory] = useState(false);

  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(() =>
    currencyStorage.getFavoriteCurrencies()
  );
  const [history, setHistory] = useState<FinanceHistoryRecord[]>(() =>
    financeHistoryStorage.list()
  );

  const currencyCatalog = useMemo(() => buildCurrencyCatalog(null), []);

  const activeOption = useMemo(
      () =>
        FINANCE_TOOL_OPTIONS.find((t) => t.id === selectedTool) ||
        FINANCE_TOOL_OPTIONS[0],
      [selectedTool]
    );

  const handleToggleFavoriteCurrency = (code: string) => {
    const upper = code.toUpperCase();
    setFavoriteCodes((prev) => {
      const exists = prev.includes(upper);
      const next = exists ? prev.filter((c) => c !== upper) : [...prev, upper];
      currencyStorage.saveFavoriteCurrencies(next);
      return next;
    });
  };

  const handleSaveRecord = (
    title: string,
    inputSummary: string,
    resultSummary: string,
    reportPayload: FinanceReportPayload
  ) => {
    const meta =
      FINANCE_CATEGORIES.find((c) => c.id === activeOption.category) ||
      FINANCE_CATEGORIES[0];

    const updated = financeHistoryStorage.add({
      category: activeOption.category,
      categoryLabel: activeOption.label,
      title,
      currency,
      inputSummary,
      resultSummary,
      reportPayload,
    });
    setHistory(updated);

    historyService.addRecord({
      type: 'finance',
      title,
      input: inputSummary,
      result: resultSummary,
      details: { category: activeOption.category, currency, reportPayload },
    });

    centralHistoryService.save({
      category: 'finance',
      calculationType: reportPayload.calculatorType || activeOption.label,
      title,
      description: `${meta.label} (${currency})`,
      inputSummary,
      mainResult: resultSummary,
      currencyOrUnit: currency,
      currency,
      inputs: reportPayload.inputs,
      formulas: reportPayload.appliedRates.map((r) => `${r.label}: ${r.value}`),
      breakdown: [...reportPayload.appliedRates, ...reportPayload.breakdown],
      outputs: reportPayload.finalResults,
      details: { category: activeOption.category, currency, reportPayload },
      dedupeKey: `fin_${selectedTool}_${currency}_${inputSummary}_${resultSummary}`,
    });
  };

  const handleDeleteRecord = (id: string) => {
    setHistory(financeHistoryStorage.remove(id));
  };

  const handleClearHistory = () => {
    setHistory(financeHistoryStorage.clearAll());
  };

  const instanceKey = `${selectedTool}-${resetNonce}`;

  return (
            <div className="max-w-4xl mx-auto space-y-3">
              {/* Compact Workspace Toolbar: Calculator Selector + Currency + Reset */}
              <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech p-3 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="finance-tool-select"
                      className="block text-xs font-semibold text-[#4B5565] mb-1.5"
                    >
                      Calculation Type
                    </label>
                    <select
                      id="finance-tool-select"
                      value={selectedTool}
                      onChange={(e) => setSelectedTool(e.target.value as FinanceToolId)}
                      className="w-full min-h-[56px] px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold text-[#101827] focus:outline-none transition-all"
                    >
                      {FINANCE_TOOL_OPTIONS.map((tool) => (
                        <option key={tool.id} value={tool.id}>
                          {tool.label}
                        </option>
                      ))}
                    </select>
                  </div>

                    <div className="sm:col-span-4 min-w-0">
                      <CurrencySelector
                        label="Currency"
                        selectedCode={currency}
                        currencies={currencyCatalog}
                        favoriteCodes={favoriteCodes}
                        onSelect={setCurrency}
                        onToggleFavorite={handleToggleFavoriteCurrency}
                      />
                    </div>

                        <div className="sm:col-span-2 flex justify-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="md"
                            onClick={() => setResetNonce((n) => n + 1)}
                            icon={<RotateCcw className="w-4 h-4" />}
                            className="w-full min-h-[56px]"
                          >
                            Reset
                          </Button>
                        </div>
                      </div>

                      {/* Scrollable Quick Tabs across all devices */}
                      <div
                        role="tablist"
                        aria-label="Finance calculation types"
                        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar snap-x pb-0.5"
                      >
                        {FINANCE_TOOL_OPTIONS.map((tool) => {
                          const active = selectedTool === tool.id;
                          return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTool(tool.id)}
                className={`snap-start px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#101827] text-[#D6B875] shadow-xs'
                    : 'bg-[#F5F7FA] text-[#5A6A80] hover:text-[#101827]'
                }`}
              >
                {tool.label}
              </button>
                    );
          })}
                  </div>
            </div>

      {/* Single Active Calculator Workspace */}
              <div key={instanceKey} className="animate-page-in">
                {selectedTool === 'gst' && (
                  <GSTCalculator
                    currency={currency}
                    defaultMode={settings.calculators.finance.defaultGstMode}
                    onSave={handleSaveRecord}
                  />
                )}
                  { selectedTool === 'profit_loss' && (
                    <ProfitLossCalculator currency={currency} onSave={handleSaveRecord} />
                  )}
        {selectedTool === 'profit_margin' && (
                  <ProfitMarginCalculator
                    currency={currency}
                    initialMode="margin"
                    onSave={handleSaveRecord}
                  />
                )}
                  { selectedTool === 'markup' && (
                    <ProfitMarginCalculator
                      currency={currency}
                      initialMode="markup"
                      onSave={handleSaveRecord}
                    />
                  )}
                {selectedTool === 'discount' && (
                  <DiscountCalculator currency={currency} onSave={handleSaveRecord} />
                )}
                  { selectedTool === 'commission' && (
                    <CommissionCalculator currency={currency} onSave={handleSaveRecord} />
                  )}
        {selectedTool === 'simple_interest' && (
                  <InterestCalculator
                    currency={currency}
                    initialMode="simple"
                    onSave={handleSaveRecord}
                  />
                )}
                  { selectedTool === 'compound_interest' && (
                    <InterestCalculator
                      currency={currency}
                      initialMode="compound"
                      onSave={handleSaveRecord}
                    />
                  )}
                {selectedTool === 'loan_emi' && (
                  <LoanEMICalculator currency={currency} onSave={handleSaveRecord} />
                )}
                  { selectedTool === 'general_tax' && (
                    <TaxCalculator currency={currency} onSave={handleSaveRecord} />
                  )}
                  { selectedTool === 'break_even' && (
                    <BreakEvenCalculator currency={currency} onSave={handleSaveRecord} />
                  )}
        {selectedTool === 'roi' && (
                  <BusinessFinanceCalculator
                    currency={currency}
                    initialTab="roi"
                    onSave={handleSaveRecord}
                  />
                )}
                {selectedTool === 'cash_flow' && (
                  <BusinessFinanceCalculator
                    currency={currency}
                    initialTab="cash_flow"
                    onSave={handleSaveRecord}
                  />
                )}
              </div>

              {/* Collapsible Saved Finance History */}
              {history.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowSavedHistory((prev) => !prev)}
                    className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#101827] hover:bg-[#FAFBFD]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <History className="w-4 h-4 text-[#D6B875]" />
                      Saved Finance Records ({history.length})
                    </span>
                    {showSavedHistory ? (
                      <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
                    )}
                  </button>

                  {showSavedHistory && (
                    <div className="p-4 border-t border-[#F0F3F7]">
                      <FinanceHistory
                        records={history}
                        onDelete={handleDeleteRecord}
                        onClearAll={handleClearHistory}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
            );
};
