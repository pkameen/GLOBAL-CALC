import { useState } from 'react';
import {
  Clock,
  Trash2,
  Database,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import type { StoredRateSnapshotEntry } from './exchangeStorage';

interface RateHistoryProps {
  snapshots: StoredRateSnapshotEntry[];
  onSelectBaseFromSnapshot: (baseCode: string) => void;
  onDeleteSnapshot: (id: string) => void;
  onClearSnapshots: () => void;
}

export const RateHistory = ({
  snapshots,
  onSelectBaseFromSnapshot,
  onDeleteSnapshot,
  onClearSnapshots,
}: RateHistoryProps) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleConfirmClear = () => {
    onClearSnapshots();
    setConfirmClear(false);
  };

  return (
    <Card
      title="Locally Collected Rate Snapshots"
      subtitle="Genuine timestamped API snapshots stored locally when you load or refresh rates"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7FA] text-[#5A6A80] border border-[#E5E9F0] text-[10px] font-bold">
          <Database className="w-3 h-3" />
          {snapshots.length}
        </span>
      }
      action={
        snapshots.length > 0 && !confirmClear ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setConfirmClear(true)}
            icon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Clear Snapshots
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {/* Notice */}
        <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] text-[11px] text-[#5A6A80]">
          <strong className="text-[#101827]">Locally Collected Snapshots:</strong>{' '}
          The public API provides current reference rates without historical series.
          GLOBAL CALC stores genuine timestamped snapshots in your browser whenever rates are retrieved or refreshed.
        </div>

        {/* Clear Confirmation */}
        {confirmClear && snapshots.length > 0 && (
          <div
            role="alertdialog"
            aria-label="Confirm clear locally collected snapshots"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Clear all stored rate snapshots?</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  This removes all {snapshots.length} locally collected snapshots.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={handleConfirmClear}
              >
                Confirm Clear
              </Button>
            </div>
          </div>
        )}

        {/* Snapshot List or Empty State */}
        {snapshots.length === 0 ? (
          <div className="py-10 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#101827]">
              No rate snapshots recorded yet
            </h4>
            <p className="text-xs text-[#5A6A80] mt-1 max-w-sm mx-auto">
              Refresh or load live exchange rates above to record a genuine timestamped snapshot here.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {snapshots.map((snap) => {
              const previewPairs = Object.entries(snap.sampleRates)
                .filter(([code]) => code !== snap.baseCode)
                .slice(0, 4);

              return (
                <div
                  key={snap.id}
                  className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-colors space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#101827] text-[#D6B875] text-xs font-extrabold">
                        Base: {snap.baseCode}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200">
                        Local Snapshot
                      </span>
                      <span className="text-[11px] text-[#5A6A80]">
                        {snap.currencyCount} currencies
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectBaseFromSnapshot(snap.baseCode)}
                        className="text-[11px] font-semibold text-[#B69854] hover:text-[#101827] inline-flex items-center gap-1"
                      >
                        <span>Load {snap.baseCode}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSnapshot(snap.id)}
                        className="p-1 rounded text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete snapshot"
                        aria-label="Delete snapshot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {previewPairs.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {previewPairs.map(([code, val]) => (
                        <div
                          key={code}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E9F0] text-[11px] font-mono"
                        >
                          <span className="text-[#8392A7]">{code}: </span>
                          <span className="font-bold text-[#101827]">
                            {formatExchangeRateDisplay(String(val))}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-1.5 border-t border-[#E5E9F0]/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#8392A7]">
                    <span>API Updated: {snap.lastUpdatedUtc}</span>
                    <span>Captured Locally: {formatDateTime(snap.capturedAt)}</span>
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
