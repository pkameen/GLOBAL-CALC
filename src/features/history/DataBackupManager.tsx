import { useState, useRef } from 'react';
import {
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  HISTORY_CATEGORY_LABELS,
  centralHistoryService,
} from './historyService';
import type {
  HistoryBackupPayload,
  HistoryCategory,
  UnifiedHistoryRecord,
} from './historyTypes';

interface DataBackupManagerProps {
  records: UnifiedHistoryRecord[];
  onImportComplete: (updated: UnifiedHistoryRecord[]) => void;
}

export const DataBackupManager = ({
  records,
  onImportComplete,
}: DataBackupManagerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingRecords, setPendingRecords] = useState<UnifiedHistoryRecord[] | null>(
    null
  );
  const [skippedCount, setSkippedCount] = useState(0);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleExportJSON = () => {
    const payload: HistoryBackupPayload = {
      app: 'GLOBAL CALC',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      recordCount: records.length,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `global-calc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    setConfirmReplace(false);

    try {
      const text = await file.text();
      const validation = centralHistoryService.validateBackupPayload(text);
      if (!validation.valid) {
        setPendingRecords(null);
        setStatusMessage({
          type: 'error',
          text: validation.error || 'Backup validation failed.',
        });
        return;
      }

      setPendingRecords(validation.records);
      setSkippedCount(validation.skippedCount);
    } catch {
      setPendingRecords(null);
      setStatusMessage({
        type: 'error',
        text: 'Unable to read the selected JSON backup file.',
      });
    }
  };

  const handleApplyImport = () => {
    if (!pendingRecords) return;
    if (importMode === 'replace' && !confirmReplace) return;

    const updated = centralHistoryService.importBackup(pendingRecords, importMode);
    onImportComplete(updated);
    setStatusMessage({
      type: 'success',
      text: `Imported ${pendingRecords.length} records (${importMode === 'merge' ? 'merged with existing history' : 'replaced previous history'}). Total records: ${updated.length}.`,
    });
    setPendingRecords(null);
    setConfirmReplace(false);
  };

  const previewCounts = (pendingRecords || []).reduce<Record<string, number>>(
    (acc, r) => {
      const label = HISTORY_CATEGORY_LABELS[r.category as HistoryCategory] || r.category;
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <Card
      title="Backup & Restore"
      subtitle="Export full JSON backups or safely validate and restore previous archives"
      badge={<ShieldCheck className="w-4 h-4 text-[#10B981]" />}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleExportJSON}
            icon={<Download className="w-4 h-4 text-[#D6B875]" />}
          >
            Export All Data (JSON)
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            icon={<Upload className="w-4 h-4" />}
          >
            Import JSON Backup
          </Button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-2">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss backup notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Import Preview & Merge/Replace Confirmation */}
        {pendingRecords && (
          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#D6B875] space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-extrabold text-[#101827]">
                Backup Import Preview ({pendingRecords.length} valid records)
              </h4>
              <button
                type="button"
                onClick={() => setPendingRecords(null)}
                className="text-[#8392A7] hover:text-[#101827]"
                aria-label="Cancel import"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {skippedCount > 0 && (
              <p className="text-[11px] text-amber-800">
                Skipped {skippedCount} invalid or malformed record(s) during validation.
              </p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {Object.entries(previewCounts).map(([label, count]) => (
                <span
                  key={label}
                  className="px-2 py-0.5 rounded-md bg-white border border-[#E5E9F0] text-[11px] font-semibold text-[#101827]"
                >
                  {label}: {count}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setImportMode('merge');
                  setConfirmReplace(false);
                }}
                className={`p-2.5 rounded-xl border text-left ${
                  importMode === 'merge'
                    ? 'bg-[#101827] text-white border-[#D6B875]'
                    : 'bg-white text-[#101827] border-[#E5E9F0]'
                }`}
              >
                <span className="font-bold block">Merge (Recommended)</span>
                <span className="text-[10px] opacity-80">
                  Keep existing records and add missing entries
                </span>
              </button>

              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`p-2.5 rounded-xl border text-left ${
                  importMode === 'replace'
                    ? 'bg-rose-950 text-white border-rose-500'
                    : 'bg-white text-[#101827] border-[#E5E9F0]'
                }`}
              >
                <span className="font-bold block">Replace All</span>
                <span className="text-[10px] opacity-80">
                  Overwrite current history with this backup
                </span>
              </button>
            </div>

            {importMode === 'replace' && (
              <label className="flex items-start gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmReplace}
                  onChange={(e) => setConfirmReplace(e.target.checked)}
                  className="mt-0.5"
                />
                <span className="text-[11px] font-semibold">
                  I confirm replacing all {records.length} current records with the {pendingRecords.length} records from this backup.
                </span>
              </label>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setPendingRecords(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant={importMode === 'replace' ? 'danger' : 'emerald'}
                size="xs"
                disabled={importMode === 'replace' && !confirmReplace}
                onClick={handleApplyImport}
              >
                {importMode === 'replace' ? 'Confirm Replace & Import' : 'Confirm Merge Import'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
