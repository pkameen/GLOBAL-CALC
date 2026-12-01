import { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Star,
  X,
  RefreshCw,
} from 'lucide-react';
import Decimal from 'decimal.js';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { buildCurrencyCatalog } from '../currency/currencyService';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import type { ExchangeRateSnapshot, RateFetchStatus } from '../currency/currencyTypes';
import {
  HIGHLIGHTED_CURRENCY_CODES,
  getCurrencySymbol,
} from './exchangeStorage';

type SortField = 'priority' | 'code' | 'rate';
type SortDir = 'asc' | 'desc';

interface ExchangeRateTableProps {
  baseCurrency: string;
  snapshot: ExchangeRateSnapshot | null;
  fetchStatus: RateFetchStatus;
  onRetry: () => void;
  onSelectCurrency?: (code: string) => void;
}

export const ExchangeRateTable = ({
  baseCurrency,
  snapshot,
  fetchStatus,
  onRetry,
  onSelectCurrency,
}: ExchangeRateTableProps) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('priority');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const rows = useMemo(() => {
    if (!snapshot || !snapshot.rates) return [];

    const catalog = buildCurrencyCatalog(snapshot.rates);
    const baseRate =
      snapshot.rates[baseCurrency] ??
      (snapshot.baseCode === baseCurrency ? 1 : undefined);

    if (!baseRate || baseRate <= 0) return [];

    return catalog
      .filter((c) => snapshot.rates[c.code] !== undefined)
      .map((c) => {
        const rawTarget = snapshot.rates[c.code];
        const rateDec = new Decimal(rawTarget).dividedBy(new Decimal(baseRate));
        const inverseDec = rateDec.isZero()
          ? new Decimal(0)
          : new Decimal(1).dividedBy(rateDec);

        return {
          code: c.code,
          name: c.name,
          country: c.country,
          flag: c.flag,
          symbol: getCurrencySymbol(c.code),
          rateNum: rateDec.toNumber(),
          rateStr: rateDec.toFixed(),
          inverseStr: inverseDec.toFixed(),
          isHighlighted: HIGHLIGHTED_CURRENCY_CODES.has(c.code),
          isBase: c.code === baseCurrency,
        };
      });
  }, [baseCurrency, snapshot]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? rows.filter(
          (r) =>
            r.code.toLowerCase().includes(q) ||
            r.name.toLowerCase().includes(q) ||
            r.country.toLowerCase().includes(q)
        )
      : rows;

    const sorted = [...filtered];
    if (sortField === 'code') {
      sorted.sort((a, b) =>
        sortDir === 'asc'
          ? a.code.localeCompare(b.code)
          : b.code.localeCompare(a.code)
      );
    } else if (sortField === 'rate') {
      sorted.sort((a, b) =>
        sortDir === 'asc' ? a.rateNum - b.rateNum : b.rateNum - a.rateNum
      );
    }
    // 'priority' preserves buildCurrencyCatalog's priority order
    return sorted;
  }, [rows, search, sortDir, sortField]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-[#8392A7]" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#D6B875]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#D6B875]" />
    );
  };

  return (
    <Card
      title={`Global Currency Rate Table (Base: ${baseCurrency})`}
      subtitle={
        snapshot
          ? `Showing ${filteredAndSorted.length} of ${rows.length} API-supported currencies`
          : 'Waiting for exchange rate feed'
      }
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSortField('priority')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              sortField === 'priority'
                ? 'bg-[#101827] text-white border-[#101827]'
                : 'bg-white text-[#5A6A80] border-[#E5E9F0] hover:text-[#101827]'
            }`}
          >
            Priority Order
          </button>
          <button
            type="button"
            onClick={() => handleSort('code')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 transition-colors ${
              sortField === 'code'
                ? 'bg-[#101827] text-white border-[#101827]'
                : 'bg-white text-[#5A6A80] border-[#E5E9F0] hover:text-[#101827]'
            }`}
          >
            <span>Code</span>
            {renderSortIcon('code')}
          </button>
          <button
            type="button"
            onClick={() => handleSort('rate')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 transition-colors ${
              sortField === 'rate'
                ? 'bg-[#101827] text-white border-[#101827]'
                : 'bg-white text-[#5A6A80] border-[#E5E9F0] hover:text-[#101827]'
            }`}
          >
            <span>Rate</span>
            {renderSortIcon('rate')}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search currency by code, name or country..."
            className="w-full pl-9 pr-9 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
              aria-label="Clear table search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Loading State */}
        {fetchStatus === 'loading' && !snapshot ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-12 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0]"
              />
            ))}
          </div>
        ) : !snapshot ? (
          <div className="py-10 px-4 text-center rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-3">
            <p className="text-sm font-bold text-[#101827]">
              Currency rate table is unavailable
            </p>
            <p className="text-xs text-[#5A6A80] max-w-md mx-auto">
              Live exchange rates could not be loaded from the provider. Retry to retrieve all supported world currencies.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Retry Fetch
            </Button>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#8392A7]">
            No currencies match "{search}".
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Scrollable Table */}
            <div className="hidden md:block overflow-x-auto max-h-[580px] overflow-y-auto rounded-2xl border border-[#E5E9F0]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-[#101827] text-white uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('code')}
                        className="inline-flex items-center gap-1.5 font-bold hover:text-[#D6B875]"
                      >
                        <span>Currency</span>
                        {renderSortIcon('code')}
                      </button>
                    </th>
                    <th className="py-3.5 px-4">Currency Name</th>
                    <th className="py-3.5 px-4 text-center">Symbol</th>
                    <th className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('rate')}
                        className="inline-flex items-center gap-1.5 font-bold hover:text-[#D6B875] ml-auto"
                      >
                        <span>Exchange Rate</span>
                        {renderSortIcon('rate')}
                      </button>
                    </th>
                    <th className="py-3.5 px-4 text-right">Inverse Rate</th>
                    <th className="py-3.5 px-4 text-right">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F7] bg-white">
                  {filteredAndSorted.map((row) => {
                    const rowHighlight = row.isBase
                      ? 'bg-[#D6B875]/15'
                      : row.isHighlighted
                      ? 'bg-[#FAFBFD]'
                      : 'bg-white';

                    return (
                      <tr
                        key={row.code}
                        onClick={() => onSelectCurrency && onSelectCurrency(row.code)}
                        className={`${rowHighlight} hover:bg-[#F5F7FA] transition-colors ${
                          onSelectCurrency ? 'cursor-pointer' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg leading-none">{row.flag}</span>
                            <span className="font-extrabold text-[#101827]">
                              {row.code}
                            </span>
                            {row.isBase && (
                              <span className="px-1.5 py-0.5 rounded bg-[#101827] text-[#D6B875] text-[9px] font-bold uppercase">
                                Base
                              </span>
                            )}
                            {!row.isBase && row.isHighlighted && (
                              <span
                                title="Commonly used currency"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#D6B875]/15 text-[#9A7B38] text-[9px] font-bold uppercase"
                              >
                                <Star className="w-2.5 h-2.5 fill-[#D6B875] text-[#D6B875]" />
                                Key
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#101827] block">
                            {row.name}
                          </span>
                          <span className="text-[10px] text-[#8392A7]">
                            {row.country}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-semibold text-[#4B5565]">
                          {row.symbol}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#101827]">
                          {formatExchangeRateDisplay(row.rateStr)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#5A6A80]">
                          {formatExchangeRateDisplay(row.inverseStr)} {baseCurrency}
                        </td>
                        <td className="py-3 px-4 text-right text-[11px] text-[#8392A7] whitespace-nowrap">
                          {snapshot.lastUpdatedUtc}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Cards */}
            <div className="md:hidden space-y-2.5 max-h-[540px] overflow-y-auto pr-0.5">
              {filteredAndSorted.map((row) => (
                <div
                  key={row.code}
                  onClick={() => onSelectCurrency && onSelectCurrency(row.code)}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    row.isBase
                      ? 'bg-[#D6B875]/15 border-[#D6B875]'
                      : row.isHighlighted
                      ? 'bg-[#FAFBFD] border-[#E5E9F0]'
                      : 'bg-white border-[#E5E9F0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl">{row.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-extrabold text-[#101827]">
                            {row.code}
                          </span>
                          <span className="text-[11px] font-mono text-[#5A6A80]">
                            ({row.symbol})
                          </span>
                          {row.isHighlighted && (
                            <Star className="w-3 h-3 text-[#D6B875] fill-[#D6B875]" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#5A6A80] truncate">
                          {row.name}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold font-mono text-[#101827]">
                        {formatExchangeRateDisplay(row.rateStr)}
                      </p>
                      <p className="text-[10px] font-mono text-[#8392A7]">
                        1 {row.code} = {formatExchangeRateDisplay(row.inverseStr)} {baseCurrency}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
};
