import { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Check,
  Plus,
  X,
  Calculator,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { CurrencySelector } from '../currency/CurrencySelector';
import { getCurrencyMetadata } from '../currency/currencyService';
import {
  calculateDecimalConversion,
  computeCrossRate,
  formatDecimalCurrencyDisplay,
  formatExchangeRateDisplay,
  sanitizeDecimalInput,
} from '../currency/currencyCalculations';
import type {
  CurrencyMetadata,
  ExchangeRateSnapshot,
} from '../currency/currencyTypes';
import { exchangeStorage } from './exchangeStorage';

interface CurrencyComparisonProps {
  baseCurrency: string;
  targetCurrencies: string[];
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  snapshot: ExchangeRateSnapshot | null;
  onChangeBaseCurrency: (code: string) => void;
  onChangeTargetCurrencies: (codes: string[]) => void;
  onToggleFavorite: (code: string) => void;
}

export const CurrencyComparison = ({
  baseCurrency,
  targetCurrencies,
  currencies,
  favoriteCodes,
  snapshot,
  onChangeBaseCurrency,
  onChangeTargetCurrencies,
  onToggleFavorite,
}: CurrencyComparisonProps) => {
  const [amount, setAmount] = useState<string>('1000');
  const [addCode, setAddCode] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const primaryTarget = targetCurrencies[0] || (baseCurrency === 'INR' ? 'USD' : 'INR');

  const availableToAdd = useMemo(
    () =>
      currencies.filter(
        (c) => c.code !== baseCurrency && !targetCurrencies.includes(c.code)
      ),
    [baseCurrency, currencies, targetCurrencies]
  );

  const comparisonRows = useMemo(() => {
    const baseRate =
      snapshot?.rates[baseCurrency] ??
      (snapshot?.baseCode === baseCurrency ? 1 : undefined);

    return targetCurrencies
      .filter((code) => code !== baseCurrency)
      .map((code) => {
        const meta = getCurrencyMetadata(code);
        const targetRate =
          snapshot?.rates[code] ?? (snapshot?.baseCode === code ? 1 : undefined);
        const pairRate = snapshot ? computeCrossRate(baseRate, targetRate) : null;
        const conversion = pairRate
          ? calculateDecimalConversion(amount || '0', pairRate)
          : null;

        return {
          code,
          meta,
          pairRate,
          convertedAmount: conversion?.valid ? conversion.convertedAmount : null,
          inverseRate: conversion?.valid ? conversion.inverseRate : null,
        };
      });
  }, [amount, baseCurrency, snapshot, targetCurrencies]);

  const handleSwapWithPrimary = (targetCode: string) => {
    const nextTargets = targetCurrencies.map((c) =>
      c === targetCode ? baseCurrency : c
    );
    const deduped = Array.from(new Set(nextTargets)).filter(
      (c) => c !== targetCode
    );
    onChangeBaseCurrency(targetCode);
    onChangeTargetCurrencies(deduped.length > 0 ? deduped : [baseCurrency]);
    exchangeStorage.saveComparisonTargets(
      deduped.length > 0 ? deduped : [baseCurrency]
    );
  };

  const handleAddTarget = (code: string) => {
    if (!code || targetCurrencies.includes(code) || code === baseCurrency) return;
    const next = [...targetCurrencies, code];
    onChangeTargetCurrencies(next);
    exchangeStorage.saveComparisonTargets(next);
    setAddCode('');
  };

  const handleRemoveTarget = (code: string) => {
    const next = targetCurrencies.filter((c) => c !== code);
    onChangeTargetCurrencies(next);
    exchangeStorage.saveComparisonTargets(next);
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyAll = () => {
    const lines = comparisonRows
      .filter((r) => r.convertedAmount !== null)
      .map(
        (r) =>
          `${formatDecimalCurrencyDisplay(amount || '0', baseCurrency, true)} ${baseCurrency} = ${formatDecimalCurrencyDisplay(r.convertedAmount || '0', r.code, true)} ${r.code} (@ ${r.pairRate})`
      );
    if (lines.length > 0) {
      handleCopy('ALL', lines.join('\n'));
    }
  };

  return (
    <Card
      title="Multi-Currency Comparison"
      subtitle="Compare one amount across multiple target currencies simultaneously using Decimal.js"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 text-[10px] font-bold uppercase">
          <Calculator className="w-3 h-3" />
          Decimal.js
        </span>
      }
      action={
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => handleSwapWithPrimary(primaryTarget)}
            icon={<ArrowLeftRight className="w-3.5 h-3.5" />}
          >
            Swap {baseCurrency} ↔ {primaryTarget}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            disabled={comparisonRows.every((r) => r.convertedAmount === null)}
            onClick={handleCopyAll}
            icon={
              copiedKey === 'ALL' ? (
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )
            }
          >
            {copiedKey === 'ALL' ? 'Copied All' : 'Copy All'}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Base Currency + Amount + Add Target */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <CurrencySelector
              label="Base Currency"
              selectedCode={baseCurrency}
              currencies={currencies}
              favoriteCodes={favoriteCodes}
              onSelect={onChangeBaseCurrency}
              onToggleFavorite={onToggleFavorite}
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="comparison-amount-input"
              className="block text-xs font-semibold text-[#4B5565] mb-1.5"
            >
              Amount ({baseCurrency})
            </label>
            <div className="relative">
              <input
                id="comparison-amount-input"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(sanitizeDecimalInput(e.target.value))}
                placeholder="1000"
                className="w-full min-h-[56px] px-4 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/30 rounded-xl text-xl font-extrabold font-mono text-[#101827] focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="add-target-currency"
              className="block text-xs font-semibold text-[#4B5565] mb-1.5"
            >
              Add Target Currency
            </label>
            <div className="flex items-center gap-2">
              <select
                id="add-target-currency"
                value={addCode}
                onChange={(e) => handleAddTarget(e.target.value)}
                className="w-full min-h-[56px] px-3 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
              >
                <option value="">Select currency to compare...</option>
                {availableToAdd.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} — {c.name}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="md"
                disabled={!addCode}
                onClick={() => handleAddTarget(addCode)}
                icon={<Plus className="w-4 h-4" />}
                aria-label="Add target currency"
              >
                Add
              </Button>
            </div>
          </div>
        </div>

        {/* Comparison Results Grid */}
        {comparisonRows.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] text-center text-xs text-[#8392A7]">
            Add one or more target currencies above to compare equivalent amounts.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {comparisonRows.map((row) => {
              const formattedResult =
                row.convertedAmount !== null
                  ? formatDecimalCurrencyDisplay(row.convertedAmount, row.code, true)
                  : null;
              const copyText = formattedResult
                ? `${formattedResult} ${row.code}`
                : '';

              return (
                <div
                  key={row.code}
                  className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] hover:border-[#D6B875] transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl leading-none">{row.meta.flag}</span>
                      <div className="min-w-0">
                        <span className="text-sm font-extrabold text-[#101827] block">
                          {row.code}
                        </span>
                        <span className="text-[11px] text-[#5A6A80] truncate block">
                          {row.meta.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSwapWithPrimary(row.code)}
                        className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                        title={`Swap ${baseCurrency} with ${row.code}`}
                        aria-label={`Swap base currency with ${row.code}`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                      </button>

                      {formattedResult && (
                        <button
                          type="button"
                          onClick={() => handleCopy(row.code, copyText)}
                          className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                          title={`Copy ${copyText}`}
                          aria-label={`Copy ${row.code} result`}
                        >
                          {copiedKey === row.code ? (
                            <Check className="w-3.5 h-3.5 text-[#10B981]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      {comparisonRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTarget(row.code)}
                          className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title={`Remove ${row.code}`}
                          aria-label={`Remove ${row.code} from comparison`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E5E9F0]/80">
                    {formattedResult && row.pairRate ? (
                      <>
                        <p className="text-xl font-extrabold font-mono text-[#101827] break-all">
                          {formattedResult}{' '}
                          <span className="text-xs font-bold text-[#5A6A80]">
                            {row.code}
                          </span>
                        </p>
                        <p className="text-[11px] font-mono text-[#10B981] mt-1">
                          1 {baseCurrency} = {formatExchangeRateDisplay(row.pairRate)}{' '}
                          {row.code}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs font-semibold text-[#8392A7]">
                        Rate unavailable
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
