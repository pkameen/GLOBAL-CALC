import { useState } from 'react';
import {
  History as HistoryIcon,
  Copy,
  Check,
  Trash2,
  RotateCcw,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';
import type { ConversionHistoryRecord } from './converterTypes';

interface ConversionHistoryProps {
  history: ConversionHistoryRecord[];
  onReuseRecord: (record: ConversionHistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
}

export const ConversionHistory = ({
  history,
  onReuseRecord,
  onDeleteRecord,
  onClearHistory,
}: ConversionHistoryProps) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleCopy = async (id: string, text: string) => {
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
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <Card
      title="Conversion History"
      subtitle="Recent saved unit conversions"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7FA] border border-[#E5E9F0] text-[10px] font-bold text-[#5A6A80]">
          <HistoryIcon className="w-3 h-3" />
          {history.length}
        </span>
      }
      action={
        history.length > 0 && !confirmClear ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setConfirmClear(true)}
            icon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Clear
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-3">
        {confirmClear && history.length > 0 && (
          <div
            role="alertdialog"
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>Clear all {history.length} saved unit conversions?</span>
            </div>
            <div className="flex justify-end gap-2">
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
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
              >
                Confirm Clear
              </Button>
            </div>
          </div>
        )}

        {history.length === 0 ? (
          <div className="py-10 px-3 text-center">
            <div className="w-11 h-11 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-2.5">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#101827]">
              No conversion history yet
            </h4>
            <p className="text-xs text-[#5A6A80] mt-1 max-w-xs mx-auto">
              Click <strong>Save History</strong> on any conversion result to record it here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-white border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#101827] text-[#D6B875]">
                    {item.categoryLabel}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(item.id, `${item.formattedResult} ${item.toSymbol}`)
                      }
                      className="p-1 rounded text-[#8392A7] hover:text-[#101827] transition-colors"
                      title="Copy result"
                      aria-label="Copy conversion result"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onReuseRecord(item)}
                      className="p-1 rounded text-[#B69854] hover:text-[#101827] transition-colors"
                      title="Load conversion"
                      aria-label="Reuse conversion"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(item.id)}
                      className="p-1 rounded text-[#8392A7] hover:text-rose-600 transition-colors"
                      title="Delete entry"
                      aria-label="Delete conversion history entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onReuseRecord(item)}
                  className="w-full text-left block"
                >
                  <p className="text-xs font-mono text-[#5A6A80]">
                    {item.amount} {item.fromSymbol} =
                  </p>
                  <p className="text-base font-extrabold font-mono text-[#101827] break-all">
                    {item.formattedResult} {item.toSymbol}
                  </p>
                </button>

                <div className="pt-1 border-t border-[#E5E9F0]/60 text-[10px] text-[#8392A7]">
                  {formatDateTime(item.timestamp)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
