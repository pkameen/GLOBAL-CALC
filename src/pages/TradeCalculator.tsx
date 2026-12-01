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
import {
  TradeInformationForm,
  ExportCostForm,
  ImportCostForm,
  TradeFinancialSummary,
  TradeHistory,
  calculateTradeFinancials,
  createEmptyTradeInput,
  formatTradeAmount,
  tradeStorage,
  type ExportCostsInput,
  type ImportCostsInput,
  type SavedTradeRecord,
  type TradeCalculationInput,
  type TradeInformation,
  type TradeType,
} from '../features/trade';

export const TradeCalculator: React.FC = () => {
  const { settings } = useSettings();
  const buildConfiguredTradeInput = (): TradeCalculationInput => {
    const base = createEmptyTradeInput();
    return {
      ...base,
      info: {
        ...base.info,
        country: settings.general.defaultCountry || base.info.country,
        unit: settings.general.defaultMeasurementUnit || base.info.unit,
        currency:
          settings.calculators.trade.defaultTradeCurrency ||
          settings.general.defaultCurrency ||
          base.info.currency,
        rateMode: settings.calculators.trade.defaultRateMode || base.info.rateMode,
      },
    };
  };

  const [input, setInput] = useState<TradeCalculationInput>(buildConfiguredTradeInput);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [showSavedHistory, setShowSavedHistory] = useState<boolean>(false);

  const [savedRecords, setSavedRecords] = useState<SavedTradeRecord[]>(() =>
    tradeStorage.list()
  );
  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(() =>
    currencyStorage.getFavoriteCurrencies()
  );

  const [snapshot, setSnapshot] = useState<ExchangeRateSnapshot | null>(() =>
    currencyStorage.getCachedRates('USD')
  );
  const [fetchStatus, setFetchStatus] = useState<RateFetchStatus>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);

  const activeCurrency = input.info.currency.toUpperCase() || 'USD';

  const loadRates = useCallback(
    async (base: string, forceRefresh = false, signal?: AbortSignal) => {
      if (base.toUpperCase() === 'INR') {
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
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadRates(activeCurrency, false, controller.signal);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeCurrency, loadRates]);

  const currencyCatalog = useMemo(() => {
    return buildCurrencyCatalog(snapshot?.rates || null);
  }, [snapshot]);

  const liveRateTxnToInr = useMemo(() => {
    if (activeCurrency === 'INR') return '1';
    if (!snapshot?.rates) return null;
    const baseVal =
      snapshot.rates[activeCurrency] ??
      (snapshot.baseCode === activeCurrency ? 1 : undefined);
    const inrVal = snapshot.rates['INR'];
    return computeCrossRate(baseVal, inrVal);
  }, [activeCurrency, snapshot]);

  const output = useMemo(
    () => calculateTradeFinancials(input, liveRateTxnToInr),
    [input, liveRateTxnToInr]
  );

  const handleTradeTypeChange = (tradeType: TradeType) => {
    setInput((prev) => ({ ...prev, tradeType }));
  };

  const handleUpdateInfo = <K extends keyof TradeInformation>(
    field: K,
    value: TradeInformation[K]
  ) => {
    setInput((prev) => ({
      ...prev,
      info: {
        ...prev.info,
        [field]: value,
      },
    }));
  };

  const handleUpdateExportCost = <K extends keyof ExportCostsInput>(
    field: K,
    value: ExportCostsInput[K]
  ) => {
    setInput((prev) => ({
      ...prev,
      exportCosts: {
        ...prev.exportCosts,
        [field]: value,
      },
    }));
  };

  const handleUpdateImportCost = <K extends keyof ImportCostsInput>(
    field: K,
    value: ImportCostsInput[K]
  ) => {
    setInput((prev) => ({
      ...prev,
      importCosts: {
        ...prev.importCosts,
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

  const buildRecordPayload = () => {
    const totalCostTxn =
      input.tradeType === 'export'
        ? output.totalExportCostTxn
        : output.landedCostTxn;

    const totalTransactionValueTxn =
      input.tradeType === 'export'
        ? output.totalRevenueTxn
        : output.totalCifValueTxn;

    return {
      tradeType: input.tradeType,
      input: JSON.parse(JSON.stringify(input)) as TradeCalculationInput,
      summary: {
        referenceNumber:
          input.info.referenceNumber.trim() ||
          `${input.tradeType.toUpperCase()}-${new Date().toISOString().slice(0, 10)}`,
        transactionDate: input.info.transactionDate,
        productName: input.info.productName.trim() || 'Trade Consignment',
        country: input.info.country.trim(),
        currency: activeCurrency,
        exchangeRate: output.exchangeRateUsed || '0',
        totalTransactionValueTxn,
        totalCostTxn,
        totalCostInr: output.totalCostInInr,
        netProfitTxn: output.netProfitTxn,
        profitMarginPercent: output.profitMarginPercent,
      },
    };
  };

  const handleSave = (forceNew = false) => {
    const payload = buildRecordPayload();
    const updated =
      editingId && !forceNew
        ? tradeStorage.update(editingId, payload)
        : tradeStorage.save(payload);

    setSavedRecords(updated);
    if (!editingId || forceNew) {
      setEditingId(updated[0]?.id || null);
    }

    historyService.addRecord({
      type: 'trade',
      title: `${input.tradeType === 'export' ? 'Export' : 'Import'}: ${payload.summary.productName}`,
      input: `Ref ${payload.summary.referenceNumber} • Cost ${formatTradeAmount(payload.summary.totalCostTxn, activeCurrency)} ${activeCurrency}`,
      result: `Net Profit: ${formatTradeAmount(payload.summary.netProfitTxn, activeCurrency)} ${activeCurrency} (${payload.summary.profitMarginPercent}%)`,
      details: { ...payload },
    });

    centralHistoryService.save({
      category: 'trade',
      calculationType:
        input.tradeType === 'export'
          ? 'Export Trade Calculation'
          : 'Import Trade Calculation',
      title: `${input.tradeType === 'export' ? 'Export' : 'Import'}: ${payload.summary.productName}`,
      description: `Ref ${payload.summary.referenceNumber} • ${payload.summary.country || 'International Trade'}`,
      inputSummary: `${input.info.quantity} ${input.info.unit} • Cost ${formatTradeAmount(payload.summary.totalCostTxn, activeCurrency)} ${activeCurrency}`,
      mainResult: `Net Profit ${formatTradeAmount(payload.summary.netProfitTxn, activeCurrency)} ${activeCurrency} (${payload.summary.profitMarginPercent}%)`,
      currencyOrUnit: activeCurrency,
      currency: activeCurrency,
      unit: input.info.unit,
      inputs: [
        { label: 'Reference Number', value: payload.summary.referenceNumber },
        { label: 'Trade Type', value: input.tradeType.toUpperCase() },
        { label: 'Product', value: payload.summary.productName },
        { label: 'Country', value: payload.summary.country || '—' },
        { label: 'Quantity', value: `${input.info.quantity} ${input.info.unit}` },
        { label: 'Currency & FX Rate', value: `${activeCurrency} @ ${payload.summary.exchangeRate} INR` },
      ],
      formulas: [
        input.tradeType === 'export'
          ? `Net Profit = Total Revenue (${formatTradeAmount(output.totalRevenueTxn, activeCurrency)}) - Total Export Cost (${formatTradeAmount(output.totalExportCostTxn, activeCurrency)})`
          : `Landed Cost = CIF Value (${formatTradeAmount(output.totalCifValueTxn, activeCurrency)}) + Customs & Import Expenses`,
        `Profit Margin = ${payload.summary.profitMarginPercent}% • ROI = ${output.roiPercent}%`,
      ],
      breakdown: output.breakdown.map((b) => ({
        label: b.label,
        value: `${formatTradeAmount(b.amountInTxn, activeCurrency)} ${activeCurrency}`,
      })),
      outputs: [
        {
          label: input.tradeType === 'export' ? 'Total Export Cost' : 'Landed Cost',
          value: `${formatTradeAmount(payload.summary.totalCostTxn, activeCurrency)} ${activeCurrency}`,
        },
        {
          label: 'Total Revenue',
          value: `${formatTradeAmount(output.totalRevenueTxn, activeCurrency)} ${activeCurrency}`,
        },
        {
          label: 'Net Profit',
          value: `${formatTradeAmount(output.netProfitTxn, activeCurrency)} ${activeCurrency}`,
        },
        {
          label: 'Profit Margin / ROI',
          value: `${output.profitMarginPercent}% / ${output.roiPercent}%`,
        },
      ],
      details: { ...payload },
      dedupeKey: `trade_${payload.summary.referenceNumber}_${payload.summary.totalCostTxn}_${payload.summary.netProfitTxn}`,
    });

    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  const handleEditRecord = (record: SavedTradeRecord) => {
    setInput(JSON.parse(JSON.stringify(record.input)) as TradeCalculationInput);
    setEditingId(record.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateRecord = (id: string) => {
    setSavedRecords(tradeStorage.duplicate(id));
  };

  const handleDeleteRecord = (id: string) => {
    setSavedRecords(tradeStorage.remove(id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleClearAllRecords = () => {
    setSavedRecords(tradeStorage.clearAll());
    setEditingId(null);
  };

  const handleResetForm = () => {
    setInput(buildConfiguredTradeInput());
    setEditingId(null);
  };

  return (
          <div className="max-w-5xl mx-auto space-y-3">
            {/* Compact Segmented Mode Control & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-2xl border border-[#E5E9F0] shadow-fintech">
              <div
                role="tablist"
                aria-label="Trade calculation mode"
                className="inline-flex rounded-xl bg-[#F5F7FA] p-1 border border-[#E5E9F0]"
              >
                {(['export', 'import'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={input.tradeType === mode}
                    onClick={() => handleTradeTypeChange(mode)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${input.tradeType === mode
                        ? 'bg-[#101827] text-white shadow-xs'
                        : 'text-[#5A6A80] hover:text-[#101827]'
                      }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleResetForm}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset
              </Button>
            </div>

                {/* Live Sticky Summary Dock for Mobile & Tablet */}
                <div className="sticky top-[3.65rem] sm:top-[4.15rem] z-20 lg:hidden bg-[#101827]/95 backdrop-blur-md text-white rounded-2xl border border-[#24344B] px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="min-w-0">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#8392A7] block">
                        {input.tradeType === 'export' ? 'Export Cost' : 'Landed Cost'}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold font-mono tabular-nums text-[#D6B875] truncate block">
                        {formatTradeAmount(
                          input.tradeType === 'export'
                            ? output.totalExportCostTxn
                            : output.landedCostTxn,
                          activeCurrency
                        )}{' '}
                        {activeCurrency}
                      </span>
                    </div>
                    <div className="h-6 w-px bg-[#24344B] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#8392A7] block">
                        Net Profit
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-extrabold font-mono tabular-nums truncate block ${
                          output.netProfitTxn.startsWith('-') ? 'text-rose-400' : 'text-[#10B981]'
                        }`}
                      >
                        {formatTradeAmount(output.netProfitTxn, activeCurrency)} {activeCurrency}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('trade-summary-section')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#192536] hover:bg-[#223247] border border-[#D6B875]/35 text-[11px] font-bold text-[#D6B875] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Summary</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Main Responsive Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-7 space-y-4 min-w-0">
                    <TradeInformationForm
                      tradeType={input.tradeType}
                      info={input.info}
                      currencies={currencyCatalog}
                      favoriteCodes={favoriteCodes}
                      liveRateTxnToInr={liveRateTxnToInr}
                      fetchStatus={fetchStatus}
                      fetchError={fetchError}
                      snapshot={snapshot}
                      onUpdateInfo={handleUpdateInfo}
                      onToggleFavoriteCurrency={handleToggleFavoriteCurrency}
                      onRefreshRate={() => loadRates(activeCurrency, true)}
                    />

                    {input.tradeType === 'export' ? (
                      <ExportCostForm
                        costs={input.exportCosts}
                        txnCurrency={activeCurrency}
                        unit={input.info.unit}
                        onUpdateField={handleUpdateExportCost}
                      />
                    ) : (
                      <ImportCostForm
                        costs={input.importCosts}
                        txnCurrency={activeCurrency}
                        unit={input.info.unit}
                        onUpdateField={handleUpdateImportCost}
                      />
                    )}
                  </div>

                    <div id="trade-summary-section" className="lg:col-span-5 min-w-0 lg:sticky lg:top-20 scroll-mt-24">
                      <TradeFinancialSummary
                        input={input}
                        output={output}
                        isEditing={Boolean(editingId)}
                        justSaved={justSaved}
                        onSave={() => handleSave(false)}
                        onSaveAsNew={() => handleSave(true)}
                      />
                    </div>
                  </div>

                  {/* Collapsible Saved Trade History */}
                  {savedRecords.length > 0 && (
                    <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowSavedHistory((prev) => !prev)}
                        className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#101827] hover:bg-[#FAFBFD]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <History className="w-4 h-4 text-[#D6B875]" />
                          Saved Trade Records ({savedRecords.length})
                        </span>
                        {showSavedHistory ? (
                          <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
                        )}
                      </button>

                      {showSavedHistory && (
                        <div className="p-4 border-t border-[#F0F3F7]">
                          <TradeHistory
                            records={savedRecords}
                            editingId={editingId}
                            onEdit={handleEditRecord}
                            onDuplicate={handleDuplicateRecord}
                            onDelete={handleDeleteRecord}
                            onClearAll={handleClearAllRecords}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                );
};
