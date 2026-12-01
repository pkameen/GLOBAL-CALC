import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { RotateCcw, ChevronDown, ChevronUp, History } from 'lucide-react';
import { Button } from '../components/common/Button';
import { historyService } from '../services/firebaseService';
import { centralHistoryService } from '../features/history';
import { useSettings } from '../features/settings';
import {
  buildCurrencyCatalog,
  fetchLiveExchangeRates,
} from '../features/currency/currencyService';
import { currencyStorage } from '../features/currency/currencyStorage';
import { computeCrossRate } from '../features/currency/currencyCalculations';
import type {
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../features/currency/currencyTypes';
import { formatTradeAmount } from '../features/trade/tradeCalculations';
import {
  ExportProductForm,
  ExportExpenseForm,
  ExportPricingCalculator,
  ExportCostSummary,
  ExportCostingHistory,
  calculateExportCostingSheet,
  createEmptyExportCostingInput,
  exportCostingStorage,
  type CostingExpenseItem,
  type CustomCostingExpense,
  type ExportCostingHeader,
  type ExportCostingSheetInput,
  type ExportExpenseCategories,
  type ExportPricingInput,
  type ExportProductLine,
  type SavedExportCostingRecord,
} from '../features/costing';

export const ExportCosting: React.FC = () => {
  const { settings } = useSettings();
  const buildConfiguredCostingInput = (): ExportCostingSheetInput => {
    const base = createEmptyExportCostingInput();
    const defaultWeightUnit = settings.calculators.costing.defaultWeightUnit;
    return {
      ...base,
      header: {
        ...base.header,
        unit: defaultWeightUnit,
        baseCurrency:
          settings.calculators.costing.defaultCostingCurrency ||
          settings.general.defaultCurrency ||
          base.header.baseCurrency,
        invoiceCurrency:
          settings.calculators.costing.defaultInvoiceCurrency ||
          base.header.invoiceCurrency,
        rateMode:
          settings.currency.defaultExchangeRateMode === 'manual'
            ? 'manual_tt'
            : 'automatic',
      },
      pricing: {
        ...base.pricing,
        method:
          settings.calculators.costing.defaultPricingMethod === 'margin'
            ? 'target_margin'
            : settings.calculators.costing.defaultPricingMethod === 'markup'
            ? 'target_profit'
            : 'fixed_price',
      },
      products: base.products.map((p) => ({ ...p, unit: defaultWeightUnit })),
    };
  };

  const [input, setInput] = useState<ExportCostingSheetInput>(buildConfiguredCostingInput);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [showSavedHistory, setShowSavedHistory] = useState<boolean>(false);

  const [savedRecords, setSavedRecords] = useState<SavedExportCostingRecord[]>(() =>
    exportCostingStorage.list()
  );
  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(() =>
    currencyStorage.getFavoriteCurrencies()
  );

  const [snapshot, setSnapshot] = useState<ExchangeRateSnapshot | null>(() =>
    currencyStorage.getCachedRates('USD')
  );
  const [fetchStatus, setFetchStatus] = useState<RateFetchStatus>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);

  const baseCurr = input.header.baseCurrency.toUpperCase() || 'INR';
  const invoiceCurr = input.header.invoiceCurrency.toUpperCase() || 'USD';

  const loadRates = useCallback(
    async (base: string, forceRefresh = false, signal?: AbortSignal) => {
      if (base.toUpperCase() === baseCurr && invoiceCurr === baseCurr) {
        setFetchStatus('success');
        setFetchError(null);
        return;
      }

      setFetchStatus('loading');
      setFetchError(null);

      try {
        const res = await fetchLiveExchangeRates(base, {
          forceRefresh,
          signal,
        });
        if (res.ok) {
          setSnapshot(res.data);
          setFetchStatus('success');
          setFetchError(null);
        } else {
          setSnapshot(res.cached);
          setFetchStatus('error');
          setFetchError(res.error);
        }
      } catch (err) {
        if (axios.isCancel(err) || (err instanceof Error && err.name === 'CanceledError')) {
          return;
        }
        setFetchStatus('error');
        setFetchError('Unable to reach live exchange rate provider.');
      }
    },
    [baseCurr, invoiceCurr]
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadRates(invoiceCurr, false, controller.signal);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [invoiceCurr, loadRates]);

  const currencyCatalog = useMemo(() => {
    return buildCurrencyCatalog(snapshot?.rates || null);
  }, [snapshot]);

  const liveRateInvoiceToBase = useMemo(() => {
    if (invoiceCurr === baseCurr) return '1';
    if (!snapshot?.rates) return null;
    const invVal =
      snapshot.rates[invoiceCurr] ??
      (snapshot.baseCode === invoiceCurr ? 1 : undefined);
    const baseVal =
      snapshot.rates[baseCurr] ??
      (snapshot.baseCode === baseCurr ? 1 : undefined);
    return computeCrossRate(invVal, baseVal);
  }, [baseCurr, invoiceCurr, snapshot]);

  const result = useMemo(
    () => calculateExportCostingSheet(input, liveRateInvoiceToBase),
    [input, liveRateInvoiceToBase]
  );

  const handleUpdateHeader = <K extends keyof ExportCostingHeader>(
    field: K,
    value: ExportCostingHeader[K]
  ) => {
    setInput((prev) => ({
      ...prev,
      header: {
        ...prev.header,
        [field]: value,
      },
    }));
  };

  const handleChangeProducts = (products: ExportProductLine[]) => {
    setInput((prev) => ({ ...prev, products }));
  };

  const handleUpdateCategoryItem = (
    category: keyof Omit<ExportExpenseCategories, 'customExpenses'>,
    key: string,
    patch: Partial<Pick<CostingExpenseItem, 'amount' | 'currency'>>
  ) => {
    setInput((prev) => ({
      ...prev,
      expenses: {
        ...prev.expenses,
        [category]: prev.expenses[category].map((item) =>
          item.key === key ? { ...item, ...patch } : item
        ),
      },
    }));
  };

  const handleChangeCustomExpenses = (customExpenses: CustomCostingExpense[]) => {
    setInput((prev) => ({
      ...prev,
      expenses: {
        ...prev.expenses,
        customExpenses,
      },
    }));
  };

  const handleUpdatePricing = <K extends keyof ExportPricingInput>(
    field: K,
    value: ExportPricingInput[K]
  ) => {
    setInput((prev) => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [field]: value,
      },
    }));
  };

  const handleToggleFavoriteCurrency = (code: string) => {
    const upper = code.toUpperCase();
    setFavoriteCodes((prev) => {
      const exists = prev.includes(upper);
      const next = exists ? prev.filter((c) => c !== upper) : [...prev, upper];
      currencyStorage.saveFavoriteCurrencies(next);
      return next;
    });
  };

  const buildPayload = () => {
    const productSummaryName =
      input.header.productName.trim() ||
      input.products.map((p) => p.productName.trim()).filter(Boolean).join(', ') ||
      'Export Consignment';

    return {
      input: JSON.parse(JSON.stringify(input)) as ExportCostingSheetInput,
      summary: {
        referenceNumber:
          input.header.referenceNumber.trim() ||
          `COST-${new Date().toISOString().slice(0, 10)}`,
        costingDate: input.header.costingDate,
        exporterName: input.header.exporterName.trim(),
        buyerName: input.header.buyerName.trim(),
        destinationCountry: input.header.destinationCountry.trim(),
        productName: productSummaryName,
        baseCurrency: baseCurr,
        invoiceCurrency: invoiceCurr,
        exchangeRate: result.exchangeRateUsed || '0',
        totalExportCostBase: result.totalExportCostBase,
        totalExportCostInvoice: result.totalExportCostInvoice,
        totalSellingValueInvoice: result.totalSellingValueInvoice,
        netProfitBase: result.netProfitBase,
        netProfitInvoice: result.netProfitInvoice,
        profitMarginPercent: result.profitMarginPercent,
      },
    };
  };

  const handleSave = (forceNew = false) => {
    const payload = buildPayload();
    const updated =
      editingId && !forceNew
        ? exportCostingStorage.update(editingId, payload)
        : exportCostingStorage.save(payload);

    setSavedRecords(updated);
    if (!editingId || forceNew) {
      setEditingId(updated[0]?.id || null);
    }

    historyService.addRecord({
      type: 'costing',
      title: `Export Costing: ${payload.summary.productName}`,
      input: `Ref ${payload.summary.referenceNumber} • Cost ${formatTradeAmount(payload.summary.totalExportCostBase, baseCurr)} ${baseCurr}`,
      result: `Invoice ${formatTradeAmount(payload.summary.totalSellingValueInvoice, invoiceCurr)} ${invoiceCurr} (${payload.summary.profitMarginPercent}% margin)`,
      details: { ...payload },
    });

    centralHistoryService.save({
      category: 'costing',
      calculationType: 'Export Costing Sheet',
      title: `Export Costing: ${payload.summary.productName}`,
      description: `Ref ${payload.summary.referenceNumber} • Dest: ${payload.summary.destinationCountry || 'Export'}`,
      inputSummary: `${result.totalQuantity} units (${result.totalNetWeightKg} kg net) • Cost ${formatTradeAmount(payload.summary.totalExportCostBase, baseCurr)} ${baseCurr}`,
      mainResult: `Invoice ${formatTradeAmount(payload.summary.totalSellingValueInvoice, invoiceCurr)} ${invoiceCurr} (${payload.summary.profitMarginPercent}% margin)`,
      currencyOrUnit: invoiceCurr,
      currency: invoiceCurr,
      inputs: [
        { label: 'Reference Number', value: payload.summary.referenceNumber },
        { label: 'Exporter', value: payload.summary.exporterName || '—' },
        { label: 'Buyer', value: payload.summary.buyerName || '—' },
        { label: 'Destination', value: payload.summary.destinationCountry || '—' },
        { label: 'Base / Invoice FX', value: `1 ${invoiceCurr} = ${payload.summary.exchangeRate} ${baseCurr}` },
        { label: 'Packages / Net Wt', value: `${result.numberOfPackages} pkgs / ${result.totalNetWeightKg} kg` },
      ],
      formulas: [
        `Total Export Cost (${baseCurr}) = Purchase + Packaging + Domestic + Docs + Logistics + Financial + Other`,
        `Selling Price (${invoiceCurr}) = Cost Converted + Target Profit (${payload.summary.profitMarginPercent}% margin)`,
      ],
      breakdown: [
        ...result.productsLines.map((p, idx) => ({
          label: `Product #${idx + 1}: ${p.productName || 'Item'} (${p.quantity} ${p.unit})`,
          value: `${formatTradeAmount(p.totalPurchaseValueBase, baseCurr)} ${baseCurr}`,
        })),
        ...result.categorySummaries.map((c) => ({
          label: c.title,
          value: `${formatTradeAmount(c.totalBase, baseCurr)} ${baseCurr}`,
        })),
      ],
      outputs: [
        {
          label: `Total Export Cost (${baseCurr})`,
          value: `${formatTradeAmount(result.totalExportCostBase, baseCurr)} ${baseCurr}`,
        },
        {
          label: `Total Selling Value (${invoiceCurr})`,
          value: `${formatTradeAmount(result.totalSellingValueInvoice, invoiceCurr)} ${invoiceCurr}`,
        },
        {
          label: `Net Profit (${invoiceCurr})`,
          value: `${formatTradeAmount(result.netProfitInvoice, invoiceCurr)} ${invoiceCurr}`,
        },
        {
          label: 'Profit Margin / ROI',
          value: `${result.profitMarginPercent}% / ${result.roiPercent}%`,
        },
      ],
      details: { ...payload },
      dedupeKey: `costing_${payload.summary.referenceNumber}_${result.totalExportCostBase}_${result.totalSellingValueInvoice}`,
    });

    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleEditRecord = (record: SavedExportCostingRecord) => {
    setInput(JSON.parse(JSON.stringify(record.input)) as ExportCostingSheetInput);
    setEditingId(record.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateRecord = (id: string) => {
    setSavedRecords(exportCostingStorage.duplicate(id));
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords(exportCostingStorage.remove(id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleClearAll = () => {
    setSavedRecords(exportCostingStorage.clearAll());
    setEditingId(null);
  };

  const handleReset = () => {
    setInput(buildConfiguredCostingInput());
    setEditingId(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-3">
      <div className="flex items-center justify-end">
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={handleReset}
          icon={<RotateCcw className="w-3.5 h-3.5" />}
        >
          Reset Sheet
        </Button>
      </div>

      {/* Live Sticky Summary Dock for Mobile & Tablet */}
      <div className="sticky top-[3.65rem] sm:top-[4.15rem] z-20 lg:hidden bg-[#101827]/95 backdrop-blur-md text-white rounded-2xl border border-[#24344B] px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-2">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="min-w-0">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#8392A7] block">
              Total Cost
            </span>
            <span className="text-xs sm:text-sm font-extrabold font-mono tabular-nums text-[#D6B875] truncate block">
              {formatTradeAmount(result.totalExportCostBase, baseCurr)} {baseCurr}
            </span>
          </div>
          <div className="h-6 w-px bg-[#24344B] shrink-0" />
          <div className="min-w-0">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#8392A7] block">
              Net Profit
            </span>
            <span
              className={`text-xs sm:text-sm font-extrabold font-mono tabular-nums truncate block ${
                result.netProfitInvoice.startsWith('-') ? 'text-rose-400' : 'text-[#10B981]'
              }`}
            >
              {formatTradeAmount(result.netProfitInvoice, invoiceCurr)} {invoiceCurr}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById('costing-summary-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#192536] hover:bg-[#223247] border border-[#D6B875]/35 text-[11px] font-bold text-[#D6B875] inline-flex items-center gap-1 transition-colors"
        >
          <span>Summary</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Structured Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <ExportProductForm
            header={input.header}
            products={result.productsLines}
            totalQuantity={result.totalQuantity}
            totalNetWeightKg={result.totalNetWeightKg}
            totalGrossWeightKg={result.totalGrossWeightKg}
            productsPurchaseTotalBase={result.productsPurchaseTotalBase}
            currencies={currencyCatalog}
            favoriteCodes={favoriteCodes}
            liveRateInvoiceToBase={liveRateInvoiceToBase}
            fetchStatus={fetchStatus}
            fetchError={fetchError}
            snapshot={snapshot}
            onUpdateHeader={handleUpdateHeader}
            onChangeProducts={handleChangeProducts}
            onToggleFavoriteCurrency={handleToggleFavoriteCurrency}
            onRefreshRate={() => loadRates(invoiceCurr, true)}
          />

          <ExportExpenseForm
            expenses={input.expenses}
            categorySummaries={result.categorySummaries}
            productsPurchaseTotalBase={result.productsPurchaseTotalBase}
            baseCurrency={baseCurr}
            invoiceCurrency={invoiceCurr}
            onUpdateCategoryItem={handleUpdateCategoryItem}
            onChangeCustomExpenses={handleChangeCustomExpenses}
          />

          <ExportPricingCalculator
            pricing={input.pricing}
            result={result}
            baseCurrency={baseCurr}
            invoiceCurrency={invoiceCurr}
            unitLabel={input.header.unit}
            onUpdatePricing={handleUpdatePricing}
          />
        </div>

        <div id="costing-summary-section" className="lg:col-span-5 min-w-0 lg:sticky lg:top-20 scroll-mt-24">
          <ExportCostSummary
            input={input}
            result={result}
            isEditing={Boolean(editingId)}
            justSaved={justSaved}
            onSave={() => handleSave(false)}
            onSaveAsNew={() => handleSave(true)}
          />
        </div>
      </div>

      {/* Collapsible Saved Costing Records */}
      {savedRecords.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSavedHistory((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#101827] hover:bg-[#FAFBFD]"
          >
            <span className="inline-flex items-center gap-2">
              <History className="w-4 h-4 text-[#D6B875]" />
              Saved Costing Sheets ({savedRecords.length})
            </span>
            {showSavedHistory ? (
              <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
            )}
          </button>

          {showSavedHistory && (
            <div className="p-4 border-t border-[#F0F3F7]">
              <ExportCostingHistory
                records={savedRecords}
                editingId={editingId}
                onEdit={handleEditRecord}
                onDuplicate={handleDuplicateRecord}
                onDelete={handleDeleteRecord}
                onClearAll={handleClearAll}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
