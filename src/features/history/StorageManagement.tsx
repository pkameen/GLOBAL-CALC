import { useState, useMemo } from 'react';
import { Database, AlertTriangle, Trash2, Shield } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  HISTORY_CATEGORY_LABELS,
  centralHistoryService,
} from './historyService';
import { useSettings } from '../settings';
import type { HistoryCategory, UnifiedHistoryRecord } from './historyTypes';

interface StorageManagementProps {
  records: UnifiedHistoryRecord[];
  selectedIds: string[];
  onClearSelected: () => void;
  onClearAll: () => void;
}

export const StorageManagement = ({
  records,
  selectedIds,
  onClearSelected,
  onClearAll,
}: StorageManagementProps) => {
  const { settings } = useSettings();
  const [confirmClearSelected, setConfirmClearSelected] = useState(false);
  const [confirmClearAllText, setConfirmClearAllText] = useState('');
  const [showClearAllDialog, setShowClearAllDialog] = useState(false);

  const stats = useMemo(
    () => centralHistoryService.getStorageStats(records),
    [records]
  );

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Card
      title="Storage & Privacy Management"
      subtitle="Browser-local storage usage, per-category counts, and safe data cleanup"
      badge={<Database className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-4 text-xs">
        {/* Quota Bar */}
        <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#101827]">
              History Data: {formatBytes(stats.historyBytes)} ({stats.totalRecords} records)
            </span>
            <span className="font-mono text-[#5A6A80]">
              Total Browser Quota Used: {stats.usagePercent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#E5E9F0] overflow-hidden">
            <div
              className={`h-full transition-all ${stats.isNearLimit ? 'bg-rose-500' : 'bg-[#10B981]'
                }`}
              style={{ width: `${Math.min(100, Math.max(2, stats.usagePercent))}%` }}
            />
          </div>
          {stats.isNearLimit && (
            <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2 text-[11px]">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                Local storage is approaching browser limits ({stats.usagePercent}%). Export a JSON backup and archive older records.
              </span>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(HISTORY_CATEGORY_LABELS) as HistoryCategory[]).map((cat) => (
            <div
              key={cat}
              className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex items-center justify-between gap-2"
            >
              <span className="text-[11px] text-[#5A6A80] truncate">
                {HISTORY_CATEGORY_LABELS[cat]}
              </span>
              <span className="font-mono font-extrabold text-[#101827]">
                {stats.byCategory[cat]}
              </span>
            </div>
          ))}
        </div>

        {/* Actions: Clear Selected / Clear All */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {selectedIds.length > 0 && !confirmClearSelected && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setConfirmClearSelected(true)}
              icon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            >
              Clear Selected ({selectedIds.length})
            </Button>
          )}

          {records.length > 0 && !showClearAllDialog && (
            <Button
              type="button"
              variant="danger"
              size="xs"
              onClick={() => {
                if (settings.privacy.confirmBeforeClearAll) {
                  setShowClearAllDialog(true);
                } else {
                  onClearAll();
                }
              }}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Clear All History
            </Button>
          )}
        </div>

        {confirmClearSelected && selectedIds.length > 0 && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
            <span className="text-rose-900 font-semibold">
              Delete {selectedIds.length} selected record(s)?
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setConfirmClearSelected(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => {
                  onClearSelected();
                  setConfirmClearSelected(false);
                }}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        )}

        {showClearAllDialog && (
          <div
            role="alertdialog"
            className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3"
          >
            <div className="flex items-start gap-2 text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Permanently clear all {records.length} history records?
                </p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Type <strong>CLEAR</strong> below to confirm. This action cannot be undone unless you exported a JSON backup.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={confirmClearAllText}
                onChange={(e) => setConfirmClearAllText(e.target.value)}
                placeholder="Type CLEAR to confirm"
                className="px-3 py-1.5 bg-white border border-rose-300 rounded-lg text-xs font-mono text-[#101827] focus:outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => {
                  setShowClearAllDialog(false);
                  setConfirmClearAllText('');
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                disabled={confirmClearAllText.trim().toUpperCase() !== 'CLEAR'}
                onClick={() => {
                  onClearAll();
                  setShowClearAllDialog(false);
                  setConfirmClearAllText('');
                }}
              >
                Delete Everything
              </Button>
            </div>
          </div>
        )}

        {/* Privacy & Local Storage Notice */}
        <div className="p-3 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-start gap-2 text-[11px] text-[#5A6A80]">
          <Shield className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Privacy & Data Integrity:</strong> All history records remain private in your current browser&apos;s localStorage without automatic transmission to external servers. Clearing browser site data will erase localStorage records—export JSON backups regularly. Cloud sync with Firebase can be enabled in a later phase.
          </p>
        </div>
      </div>
    </Card>
  );
};
