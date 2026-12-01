import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type {
  CurrencyMetadata,
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../currency/currencyTypes';
import { QUANTITY_UNITS, sanitizeTradeDecimal } from './tradeCalculations';
import { TradeCurrencySelector } from './TradeCurrencySelector';
import type {
  ExchangeRateMode,
  QuantityUnit,
  TradeInformation,
  TradeType,
} from './tradeTypes';

interface TradeInformationFormProps {
  tradeType: TradeType;
  info: TradeInformation;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  liveRateTxnToInr: string | null;
  fetchStatus: RateFetchStatus;
  fetchError: string | null;
  snapshot: ExchangeRateSnapshot | null;
  onUpdateInfo: <K extends keyof TradeInformation>(
    field: K,
    value: TradeInformation[K]
  ) => void;
  onToggleFavoriteCurrency: (code: string) => void;
  onRefreshRate: () => void;
}

const WEIGHT_UNITS = new Set<QuantityUnit>(['KG', 'Gram', 'Metric Ton']);

export const TradeInformationForm = ({
  tradeType,
  info,
  currencies,
  favoriteCodes,
  liveRateTxnToInr,
  fetchStatus,
  fetchError,
  snapshot,
  onUpdateInfo,
  onToggleFavoriteCurrency,
  onRefreshRate,
}: TradeInformationFormProps) => {
  const [isSectionOpen, setIsSectionOpen] = useState(true);
  const [showOptionalMeta, setShowOptionalMeta] = useState(false);
  const isDiscreteUnit = !WEIGHT_UNITS.has(info.unit);

  const inputClass =
  'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/25 rounded-xl text-xs sm:text-sm font-semibold text-[#101827] focus:outline-none transition-all';

  return (
          <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-hidden">
            <button
              type="button"
              onClick={() => setIsSectionOpen((prev) => !prev)}
              className="w-full px-4 py-3.5 bg-[#FAFBFD] hover:bg-[#F5F7FA] flex items-center justify-between gap-2 text-left transition-colors"
            >
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#101827] block">
                  1. Trade Details
                </span>
                <span className="text-[11px] text-[#5A6A80]">
                  {info.productName.trim() || 'Product'} • {info.quantity || '0'} {info.unit} • {info.currency}
                </span>
              </div>
              {isSectionOpen ? (
                <ChevronUp className="w-4 h-4 text-[#5A6A80]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5A6A80]" />
              )}
            </button>

              {isSectionOpen && (
                <div className="p-4 border-t border-[#F0F3F7] space-y-3.5">
                  {/* Essential Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="trade-product"
                        className="block text-xs font-semibold text-[#4B5565] mb-1"
                      >
                        Product Name
                      </label>
                      <input
                        id="trade-product"
                        type="text"
                        value={info.productName}
                        onChange={(e) => onUpdateInfo('productName', e.target.value)}
                        placeholder="e.g. Basmati Rice"
                        className={inputClass}
                      />
                    </div>

                        <div>
                          <label
                            htmlFor="trade-quantity"
                            className="block text-xs font-semibold text-[#4B5565] mb-1"
                          >
                            Quantity
                          </label>
                          <input
                            id="trade-quantity"
                            type="text"
                            inputMode="decimal"
                            value={info.quantity}
                            onChange={(e) =>
                  onUpdateInfo('quantity', sanitizeTradeDecimal(e.target.value))
                }
                          placeholder="e.g. 5000"
                          className={`${inputClass} font-mono font-bold`}
              />
                          </div>

                          <div>
                            <label
                              htmlFor="trade-unit"
                              className="block text-xs font-semibold text-[#4B5565] mb-1"
                            >
                              Unit
                            </label>
                            <select
                              id="trade-unit"
                              value={info.unit}
                              onChange={(e) =>
                                onUpdateInfo('unit', e.target.value as QuantityUnit)
                              }
                              className={inputClass}
                            >
                              {QUANTITY_UNITS.map((u) => (
                                <option key={u.value} value={u.value}>
                                  {u.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

          {/* Currency & Exchange Rate */}
                      <TradeCurrencySelector
                        currency={info.currency}
                        rateMode={info.rateMode}
                        manualExchangeRate={info.manualExchangeRate}
                        liveRateTxnToInr={liveRateTxnToInr}
                        currencies={currencies}
                        favoriteCodes={favoriteCodes}
                        fetchStatus={fetchStatus}
                        fetchError={fetchError}
                        snapshot={snapshot}
                        onChangeCurrency={(code) => onUpdateInfo('currency', code)}
                        onChangeRateMode={(mode: ExchangeRateMode) =>
                          onUpdateInfo('rateMode', mode)
                        }
                        onChangeManualRate={(val) => onUpdateInfo('manualExchangeRate', val)}
                        onToggleFavorite={onToggleFavoriteCurrency}
                        onRefreshRate={onRefreshRate}
                      />

                      {/* Collapsible Optional Metadata */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setShowOptionalMeta((prev) => !prev)}
                          className="text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] inline-flex items-center gap-1"
                        >
                          {showOptionalMeta ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {showOptionalMeta ? 'Hide' : 'Show'} Optional Reference, Party & Weight Details
                          </span>
                        </button>

                        {showOptionalMeta && (
                          <div className="mt-3 pt-3 border-t border-[#F0F3F7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            <div>
                              <label htmlFor="trade-ref" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                Reference Number
                              </label>
                              <input
                                id="trade-ref"
                                type="text"
                                value={info.referenceNumber}
                                onChange={(e) => onUpdateInfo('referenceNumber', e.target.value)}
                                placeholder="e.g. GC-TRD-001"
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="trade-date" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                Date
                              </label>
                              <input
                                id="trade-date"
                                type="date"
                                value={info.transactionDate}
                                onChange={(e) => onUpdateInfo('transactionDate', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="trade-party" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                {tradeType === 'export' ? 'Buyer Name' : 'Supplier Name'}
                              </label>
                              <input
                                id="trade-party"
                                type="text"
                                value={info.partyName}
                                onChange={(e) => onUpdateInfo('partyName', e.target.value)}
                                placeholder="Optional"
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="trade-country" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                {tradeType === 'export' ? 'Destination Country' : 'Origin Country'}
                              </label>
                              <input
                                id="trade-country"
                                type="text"
                                value={info.country}
                                onChange={(e) => onUpdateInfo('country', e.target.value)}
                                placeholder="Optional"
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="trade-grade" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                Grade / Spec
                              </label>
                              <input
                                id="trade-grade"
                                type="text"
                                value={info.productGrade}
                                onChange={(e) => onUpdateInfo('productGrade', e.target.value)}
                                placeholder="Optional"
                                className={inputClass}
                              />
                            </div>
                            {isDiscreteUnit && (
                              <div>
                                <label htmlFor="trade-unit-weight" className="block text-[11px] font-semibold text-[#4B5565] mb-1">
                                  Weight per {info.unit} (KG)
                                </label>
                                <input
                                  id="trade-unit-weight"
                                  type="text"
                                  inputMode="decimal"
                                  value={info.weightPerUnitKg}
                                  onChange={(e) =>
                                    onUpdateInfo('weightPerUnitKg', sanitizeTradeDecimal(e.target.value))
                                  }
                                  placeholder="Optional"
                                  className={`${inputClass} font-mono`}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
              )}
            </div>
            );
};
