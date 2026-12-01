import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { sanitizeTradeDecimal, formatTradeAmount } from '../trade/tradeCalculations';
import { ExpenseCategorySection } from './ExpenseCategorySection';
import type {
  ComputedCategorySummary,
  CostingCurrencyChoice,
  CostingExpenseItem,
  CustomCostingExpense,
  ExportExpenseCategories,
} from './exportCostingTypes';

interface ExportExpenseFormProps {
  expenses: ExportExpenseCategories;
  categorySummaries: ComputedCategorySummary[];
  productsPurchaseTotalBase: string;
  baseCurrency: string;
  invoiceCurrency: string;
  onUpdateCategoryItem: (
    category: keyof Omit<ExportExpenseCategories, 'customExpenses'>,
    key: string,
    patch: Partial<Pick<CostingExpenseItem, 'amount' | 'currency'>>
  ) => void;
  onChangeCustomExpenses: (items: CustomCostingExpense[]) => void;
}

export const ExportExpenseForm = ({
  expenses,
  categorySummaries,
  productsPurchaseTotalBase,
  baseCurrency,
  invoiceCurrency,
  onUpdateCategoryItem,
  onChangeCustomExpenses,
}: ExportExpenseFormProps) => {
  const [showAdditional, setShowAdditional] = useState(false);
  const sameCurrency = baseCurrency.toUpperCase() === invoiceCurrency.toUpperCase();

  const findSummary = (key: ComputedCategorySummary['key']) =>
    categorySummaries.find((s) => s.key === key) || {
      totalBase: '0',
      totalInvoice: '0',
    };

  const handleAddCustomExpense = () => {
    setShowAdditional(true);
    onChangeCustomExpenses([
      ...expenses.customExpenses,
      {
        id: `cexp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        amount: '',
        currency: 'BASE',
        notes: '',
      },
    ]);
  };

    const handleUpdateCustom = (id: string, patch: Partial<CustomCostingExpense>) => {
      onChangeCustomExpenses(
        expenses.customExpenses.map((c) => (c.id === id ? { ...c, ...patch } : c))
      );
    };

    const handleRemoveCustom = (id: string) => {
      onChangeCustomExpenses(expenses.customExpenses.filter((c) => c.id !== id));
    };

    const additionalTotalBase = categorySummaries
      .filter((c) => c.key !== 'purchase')
      .reduce((acc, c) => acc + Number(c.totalBase || 0), 0);

    return (
          <div className="space-y-4">
            {/* 2. Purchase Cost (Always Visible) */}
            <ExpenseCategorySection
              title="2. Purchase Cost"
              items={expenses.purchase}
              totalBase={findSummary('purchase').totalBase}
              totalInvoice={findSummary('purchase').totalInvoice}
              baseCurrency={baseCurrency}
              invoiceCurrency={invoiceCurrency}
              autoPurchaseBaseHint={productsPurchaseTotalBase}
              defaultOpen={true}
              onUpdateItem={(key, patch) => onUpdateCategoryItem('purchase', key, patch)}
            />

                {/* 3. Additional Expenses (Compact Expandable) */}
                <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
                  <div className="px-4 py-3 bg-[#FAFBFD] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAdditional((prev) => !prev)}
                      className="flex items-center gap-2 text-left"
                    >
                      {showAdditional ? (
                        <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
                      )}
                      <div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#101827] block">
                            3. Additional Expenses
                          </span>
                          <span className="text-[11px] font-mono text-[#5A6A80]">
                            Total: {formatTradeAmount(String(additionalTotalBase), baseCurrency)} {baseCurrency}
                          </span>
                      </div>
                    </button>

                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={handleAddCustomExpense}
                    icon={<Plus className="w-3.5 h-3.5 text-[#D6B875]" />}
                  >
                    Add Expense
                  </Button>
                </div>

                            {showAdditional && (
                              <div className="p-3.5 border-t border-[#F0F3F7] space-y-2.5">
                                <ExpenseCategorySection
                                  title="Packaging Cost"
                                  items={expenses.packaging}
                                  totalBase={findSummary('packaging').totalBase}
                                  totalInvoice={findSummary('packaging').totalInvoice}
                                  baseCurrency={baseCurrency}
                                  invoiceCurrency={invoiceCurrency}
                                  defaultOpen={false}
                                  onUpdateItem={(key, patch) => onUpdateCategoryItem('packaging', key, patch)}
                                />

                                <ExpenseCategorySection
                                  title="Domestic Logistics"
                                  items={expenses.domesticLogistics}
                                  totalBase={findSummary('domesticLogistics').totalBase}
                                  totalInvoice={findSummary('domesticLogistics').totalInvoice}
                                  baseCurrency={baseCurrency}
                                  invoiceCurrency={invoiceCurrency}
                                  defaultOpen={false}
                                  onUpdateItem={(key, patch) =>
                                    onUpdateCategoryItem('domesticLogistics', key, patch)
                                  }
                                />

                                <ExpenseCategorySection
                                  title="Export Documentation"
                                  items={expenses.documentation}
                                  totalBase={findSummary('documentation').totalBase}
                                  totalInvoice={findSummary('documentation').totalInvoice}
                                  baseCurrency={baseCurrency}
                                  invoiceCurrency={invoiceCurrency}
                                  defaultOpen={false}
                                  onUpdateItem={(key, patch) =>
                                    onUpdateCategoryItem('documentation', key, patch)
                                  }
                                />

                                <ExpenseCategorySection
                                  title="International Logistics"
                                  items={expenses.internationalLogistics}
                                  totalBase={findSummary('internationalLogistics').totalBase}
                                  totalInvoice={findSummary('internationalLogistics').totalInvoice}
                                  baseCurrency={baseCurrency}
                                  invoiceCurrency={invoiceCurrency}
                                  defaultOpen={false}
                                  onUpdateItem={(key, patch) =>
                                    onUpdateCategoryItem('internationalLogistics', key, patch)
                                  }
                                />

                                <ExpenseCategorySection
                                  title="Financial Expenses"
                                  items={expenses.financial}
                                  totalBase={findSummary('financial').totalBase}
                                  totalInvoice={findSummary('financial').totalInvoice}
                                  baseCurrency={baseCurrency}
                                  invoiceCurrency={invoiceCurrency}
                                  defaultOpen={false}
                                  onUpdateItem={(key, patch) => onUpdateCategoryItem('financial', key, patch)}
                                />

                                {/* Custom Expenses List */}
                                {expenses.customExpenses.length > 0 && (
                                  <div className="space-y-2 pt-2">
                                    {expenses.customExpenses.map((item) => {
                                      const activeCurr: CostingCurrencyChoice = sameCurrency
                                        ? 'BASE'
                                        : item.currency;
                                      return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          handleUpdateCustom(item.id, { name: e.target.value })
                        }
                        placeholder="Expense name"
                        className="sm:col-span-5 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-semibold text-[#101827]"
                      />
                      <div className="sm:col-span-6 flex items-stretch rounded-lg border border-[#E5E9F0] bg-white overflow-hidden">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={item.amount}
                          onChange={(e) =>
                            handleUpdateCustom(item.id, {
                              amount: sanitizeTradeDecimal(e.target.value),
                            })
                          }
                          placeholder="0.00"
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-bold font-mono text-[#101827] focus:outline-none"
                        />
                        {!sameCurrency && (
                          <div className="flex border-l border-[#E5E9F0]">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateCustom(item.id, { currency: 'BASE' })
                              }
                              className={`px-2 text-[10px] font-bold ${
                                activeCurr === 'BASE'
                                  ? 'bg-[#101827] text-[#D6B875]'
                                  : 'text-[#5A6A80]'
                              }`}
                            >
                              {baseCurrency}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateCustom(item.id, { currency: 'INVOICE' })
                              }
                              className={`px-2 text-[10px] font-bold ${
                                activeCurr === 'INVOICE'
                                  ? 'bg-[#101827] text-[#D6B875]'
                                  : 'text-[#5A6A80]'
                              }`}
                            >
                              {invoiceCurrency}
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveCustom(item.id)}
                          className="p-1 text-[#8392A7] hover:text-rose-600"
                          aria-label="Remove custom expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                                  </div>
                                )}
                              </div>
        )}
                        </div>
              </div>
              );
};
