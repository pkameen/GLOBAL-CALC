import { useState } from 'react';
import {
  Plus,
  Trash2,
  Globe2,
  Sliders,
  RefreshCw,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { CurrencySelector } from '../currency/CurrencySelector';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import type {
  CurrencyMetadata,
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../currency/currencyTypes';
import { QUANTITY_UNITS, sanitizeTradeDecimal, formatTradeAmount } from '../trade/tradeCalculations';
import type { QuantityUnit } from '../trade/tradeTypes';
import { createEmptyProductLine } from './exportCostingStorage';
import type {
  ComputedProductLine,
  CostingRateMode,
  ExportCostingHeader,
  ExportProductLine,
} from './exportCostingTypes';

interface ExportProductFormProps {
  header: ExportCostingHeader;
  products: ComputedProductLine[];
  totalQuantity: string;
  totalNetWeightKg: string;
  totalGrossWeightKg: string;
  productsPurchaseTotalBase: string;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  liveRateInvoiceToBase: string | null;
  fetchStatus: RateFetchStatus;
  fetchError: string | null;
  snapshot: ExchangeRateSnapshot | null;
  onUpdateHeader: <K extends keyof ExportCostingHeader>(
    field: K,
    value: ExportCostingHeader[K]
  ) => void;
  onChangeProducts: (lines: ExportProductLine[]) => void;
  onToggleFavoriteCurrency: (code: string) => void;
  onRefreshRate: () => void;
}

export const ExportProductForm = ({
  header,
  products,
  totalQuantity,
  totalNetWeightKg,
  totalGrossWeightKg,
  productsPurchaseTotalBase,
  currencies,
  favoriteCodes,
  liveRateInvoiceToBase,
  fetchStatus,
  fetchError,
  snapshot,
  onUpdateHeader,
  onChangeProducts,
  onToggleFavoriteCurrency,
  onRefreshRate,
}: ExportProductFormProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [showProductLines, setShowProductLines] = useState(false);

  const baseCurr = header.baseCurrency.toUpperCase() || 'INR';
  const invoiceCurr = header.invoiceCurrency.toUpperCase() || 'USD';
  const sameCurrency = baseCurr === invoiceCurr;

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/25 rounded-xl text-xs sm:text-sm font-semibold text-[#101827] focus:outline-none transition-all';

    const handleUpdateLine = (id: string, patch: Partial<ExportProductLine>) => {
      onChangeProducts(products.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    };

    const handleAddLine = () => {
      onChangeProducts([...products, createEmptyProductLine()]);
      setShowProductLines(true);
    };

    const handleRemoveLine = (id: string) => {
      if (products.length <= 1) return;
      onChangeProducts(products.filter((p) => p.id !== id));
    };

    const rateModes: { id: CostingRateMode; label: string }[] = [
      { id: 'automatic', label: 'Automatic' },
      { id: 'manual_tt', label: 'Manual TT' },
      { id: 'custom', label: 'Custom' },
    ];

    return (
    <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="w-full px-4 py-3.5 bg-[#FAFBFD] hover:bg-[#F5F7FA] flex items-center justify-between gap-2 text-left transition-colors"
          >
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#101827] block">
                        1. Product Details & Currencies
                      </span>
                      <span className="text-[11px] text-[#5A6A80]">
                        {header.productName.trim() || 'Export Item'} • {totalQuantity || '0'} {header.unit} • {baseCurr} / {invoiceCurr}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 border-t border-[#F0F3F7] space-y-4">
                      {/* Essential Product & Quantity Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label htmlFor="cost-prod-name" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                            Product Name
                          </label>
                          <input
                            id="cost-prod-name"
                            type="text"
                            value={header.productName}
                            onChange={(e) => onUpdateHeader('productName', e.target.value)}
                            placeholder="e.g. Premium Spices"
                            className={inputClass}
                          />
                        </div>

                        <div>
                            <label htmlFor="cost-qty" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                              Quantity & Unit
                            </label>
                            <div className="flex gap-1.5">
                              <input
                                id="cost-qty"
                                type="text"
                                inputMode="decimal"
                                value={header.quantity}
                                onChange={(e) =>
                                  onUpdateHeader('quantity', sanitizeTradeDecimal(e.target.value))
                                }
                                placeholder={totalQuantity || '0'}
                                className={`${inputClass} font-mono`}
                              />
                              <select
                                aria-label="Unit"
                                value={header.unit}
                                onChange={(e) =>
                                  onUpdateHeader('unit', e.target.value as QuantityUnit)
                                }
                                className="px-2 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
                              >
                                {QUANTITY_UNITS.map((u) => (
                                  <option key={u.value} value={u.value}>
                                    {u.value}
                                  </option>
                                ))}
                              </select>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="cost-pkgs" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                              Packages
                            </label>
                            <input
                              id="cost-pkgs"
                              type="text"
                              inputMode="decimal"
                              value={header.numberOfPackages}
                              onChange={(e) =>
                                onUpdateHeader('numberOfPackages', sanitizeTradeDecimal(e.target.value))
                              }
                              placeholder="e.g. 200"
                              className={`${inputClass} font-mono`}
                            />
                        </div>
                      </div>

                          {/* Currencies & Exchange Rate */}
          <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <CurrencySelector
                              label="Base Cost Currency"
                              selectedCode={baseCurr}
                              currencies={currencies}
                              favoriteCodes={favoriteCodes}
                              onSelect={(code) => onUpdateHeader('baseCurrency', code)}
                              onToggleFavorite={onToggleFavoriteCurrency}
                            />

                            <CurrencySelector
                              label="Invoice Currency"
                              selectedCode={invoiceCurr}
                              currencies={currencies}
                              favoriteCodes={favoriteCodes}
                              onSelect={(code) => onUpdateHeader('invoiceCurrency', code)}
                              onToggleFavorite={onToggleFavoriteCurrency}
                            />
                          </div>

                            {!sameCurrency && (
                              <div className="space-y-2 pt-2 border-t border-[#E5E9F0]">
                                <div className="grid grid-cols-3 gap-1.5">
                                  {rateModes.map((mode) => {
                                    const isActive = header.rateMode === mode.id;
                                    return (
                                      <button
                                        key={mode.id}
                                        type="button"
                                        onClick={() => onUpdateHeader('rateMode', mode.id)}
                                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border inline-flex items-center justify-center gap-1 transition-all ${isActive
                                            ? 'bg-[#101827] text-[#D6B875] border-[#D6B875]'
                                            : 'bg-white text-[#5A6A80] border-[#E5E9F0]'
                                          }`}
                                      >
                                        {mode.id === 'automatic' ? (
                                          <Globe2 className="w-3 h-3" />
                                        ) : (
                                          <Sliders className="w-3 h-3" />
                                        )}
                                        <span>{mode.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                {header.rateMode === 'automatic' ? (
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-mono font-bold text-[#101827]">
                                      {liveRateInvoiceToBase
                                        ? `1 ${invoiceCurr} = ${formatExchangeRateDisplay(liveRateInvoiceToBase)} ${baseCurr}`
                                        : fetchError || 'Rate unavailable'}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      {snapshot?.lastUpdatedUtc && (
                                        <span className="text-[10px] text-[#8392A7]">
                                          {snapshot.lastUpdatedUtc}
                                        </span>
                                      )}
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        isLoading={fetchStatus === 'loading'}
                                        onClick={onRefreshRate}
                                        icon={<RefreshCw className="w-3 h-3" />}
                                      >
                                        Refresh
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 bg-white border border-[#D6B875]/60 rounded-xl px-3 py-1.5">
                                    <span className="text-[11px] font-bold font-mono text-[#5A6A80]">
                                      1 {invoiceCurr} =
                                    </span>
                                    <input
                                      id="cost-manual-rate"
                                      type="text"
                                      inputMode="decimal"
                                      value={header.manualRate}
                                      onChange={(e) =>
                                        onUpdateHeader('manualRate', sanitizeTradeDecimal(e.target.value))
                                      }
                                      placeholder="Enter rate"
                                      className="flex-1 min-w-0 bg-transparent text-sm font-extrabold font-mono text-[#101827] focus:outline-none"
                                    />
                                    <span className="text-[11px] font-bold font-mono text-[#101827]">
                                      {baseCurr}
                                    </span>
                                  </div>
                                )}

                                {header.rateMode === 'automatic' && fetchError && !liveRateInvoiceToBase && (
                                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-center gap-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                    <span>Switch to Manual TT or Custom rate to continue.</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Expandable Optional Party/Ref/Weight & Multi-Product Lines */}
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowMoreDetails((prev) => !prev)}
                              className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
                            >
                              {showMoreDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              <span>{showMoreDetails ? 'Hide' : 'Show'} Exporter, Buyer & Weight Overrides</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setShowProductLines((prev) => !prev)}
                              className="text-[11px] font-semibold text-[#B69854] hover:underline inline-flex items-center gap-1"
                            >
                              {showProductLines ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              <span>Product Lines ({products.length})</span>
                            </button>
                          </div>

                          {showMoreDetails && (
            <div className="pt-3 border-t border-[#F0F3F7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={header.referenceNumber}
                onChange={(e) => onUpdateHeader('referenceNumber', e.target.value)}
                placeholder="Reference No."
                aria-label="Costing reference number"
                className={inputClass}
              />
              <input
                type="date"
                value={header.costingDate}
                onChange={(e) => onUpdateHeader('costingDate', e.target.value)}
                aria-label="Costing date"
                className={inputClass}
              />
              <input
                type="text"
                value={header.destinationCountry}
                onChange={(e) => onUpdateHeader('destinationCountry', e.target.value)}
                placeholder="Destination Country"
                aria-label="Destination country"
                className={inputClass}
              />
              <input
                type="text"
                value={header.exporterName}
                onChange={(e) => onUpdateHeader('exporterName', e.target.value)}
                placeholder="Exporter Name"
                aria-label="Exporter name"
                className={inputClass}
              />
                            <input
                              type="text"
                              value={header.buyerName}
                              onChange={(e) => onUpdateHeader('buyerName', e.target.value)}
                              placeholder="Buyer Name"
                              aria-label="Buyer name"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              inputMode="decimal"
                              value={header.packageWeightKg}
                              onChange={(e) =>
                  onUpdateHeader('packageWeightKg', sanitizeTradeDecimal(e.target.value))
                }
                            placeholder="Weight / Package (KG)"
                            aria-label="Package weight in KG"
                            className={`${inputClass} font-mono`}
              />
                            <input
                              type="text"
                              inputMode="decimal"
                              value={header.netWeightKgOverride}
                              onChange={(e) =>
                  onUpdateHeader('netWeightKgOverride', sanitizeTradeDecimal(e.target.value))
                }
                            placeholder={`Net Wt Override (${totalNetWeightKg} KG)`}
                            aria-label="Total net weight override"
                            className={`${inputClass} font-mono`}
              />
                            <input
                              type="text"
                              inputMode="decimal"
                              value={header.grossWeightKgOverride}
                              onChange={(e) =>
                  onUpdateHeader('grossWeightKgOverride', sanitizeTradeDecimal(e.target.value))
                }
                            placeholder={`Gross Wt Override (${totalGrossWeightKg} KG)`}
                            aria-label="Total gross weight override"
                            className={`${inputClass} font-mono`}
              />
                          </div>
          )}

                              {showProductLines && (
                                <div className="pt-3 border-t border-[#F0F3F7] space-y-2.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-[#101827]">
                                      Multi-Product Lines (Total: {formatTradeAmount(productsPurchaseTotalBase, baseCurr)} {baseCurr})
                                    </span>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="xs"
                                      onClick={handleAddLine}
                                      icon={<Plus className="w-3 h-3" />}
                                    >
                                      Add Product
                                    </Button>
                                  </div>
                                      {products.map((line, index) => (
                <div
                  key={line.id}
                  className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] grid grid-cols-2 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={line.productName}
                    onChange={(e) =>
                      handleUpdateLine(line.id, { productName: e.target.value })
                    }
                    placeholder={`Product #${index + 1}`}
                    className="col-span-2 sm:col-span-4 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-semibold"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    value={line.quantity}
                    onChange={(e) =>
                      handleUpdateLine(line.id, {
                        quantity: sanitizeTradeDecimal(e.target.value),
                      })
                    }
                    placeholder="Qty"
                    className="sm:col-span-3 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-mono font-bold"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    value={line.purchasePricePerUnit}
                    onChange={(e) =>
                      handleUpdateLine(line.id, {
                        purchasePricePerUnit: sanitizeTradeDecimal(e.target.value),
                      })
                    }
                    placeholder={`Price (${baseCurr})`}
                    className="sm:col-span-4 px-2.5 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs font-mono font-bold"
                  />
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    {products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(line.id)}
                        className="p-1 text-[#8392A7] hover:text-rose-600"
                        aria-label={`Remove product ${index + 1}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
                                  </div>
          )}
                                </div>
      )}
                          </div>
                          );
};
