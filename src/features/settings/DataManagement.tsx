import { useRef, useState } from 'react';
import {
  Database,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { centralHistoryService } from '../history';
import { settingsService } from './settingsService';
import { validateSettingsImportJson } from './settingsValidation';
import { useSettings } from './SettingsContext';
import type { GlobalCalcSettings } from './settingsTypes';

export const DataManagement = () => {
  const { settings, resetSettings, importSettings, t } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [storageStats, setStorageStats] = useState(() =>
    settingsService.getStorageBreakdown()
  );
  const [pendingImport, setPendingImport] = useState<{
    settings: GlobalCalcSettings;
    meta?: { app?: string; exportedAt?: string; schemaVersion?: number };
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearHistoryText, setConfirmClearHistoryText] = useState('');
  const [showClearHistoryBox, setShowClearHistoryBox] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const refreshStorageStats = () => {
    setStorageStats(settingsService.getStorageBreakdown());
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleExportSettingsJson = () => {
    const envelope = settingsService.createExportEnvelope(settings);
    const blob = new Blob([JSON.stringify(envelope, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `global-calc-settings-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'Settings exported as JSON successfully.',
    });
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);

    try {
      const text = await file.text();
      const check = validateSettingsImportJson(text);
      if (!check.valid || !check.settings) {
        setPendingImport(null);
        setStatusMessage({
          type: 'error',
          text: check.error || 'Settings JSON validation failed.',
        });
      } else {
        setPendingImport({ settings: check.settings, meta: check.meta });
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Unable to read the selected file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyImport = () => {
    if (!pendingImport) return;
    importSettings(pendingImport.settings);
    setPendingImport(null);
    refreshStorageStats();
    setStatusMessage({
      type: 'success',
      text: 'Validated settings backup applied successfully.',
    });
  };

  const handleResetDefaults = () => {
    resetSettings();
    setConfirmReset(false);
    refreshStorageStats();
    setStatusMessage({
      type: 'success',
      text: 'Preferences reset to defaults. Calculation history was untouched.',
    });
  };

  const handleClearFxCache = () => {
    const cleared = settingsService.clearCachedExchangeRates();
    refreshStorageStats();
    setStatusMessage({
      type: 'success',
      text: `Cleared ${cleared} cached exchange rate snapshot entry(s).`,
    });
  };

  const handleClearHistory = () => {
    if (confirmClearHistoryText.trim().toUpperCase() !== 'CLEAR') return;
    centralHistoryService.clearAll();
    setShowClearHistoryBox(false);
    setConfirmClearHistoryText('');
    refreshStorageStats();
    setStatusMessage({
      type: 'success',
      text: 'Centralized calculation history cleared. Settings remain intact.',
    });
  };

  return (
    <Card
      title={t('settings.data.title')}
      subtitle={t('settings.data.subtitle')}
      badge={<Database className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-5 text-xs">
        {statusMessage && (
          <div
            className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Export & Import JSON */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-col justify-between gap-3">
            <div>
              <p className="font-bold text-[#101827]">Export Settings as JSON</p>
              <p className="text-[11px] text-[#5A6A80] mt-0.5">
                Download your current theme, currency, precision, and calculator preferences.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleExportSettingsJson}
              icon={<Download className="w-4 h-4" />}
            >
              Export Settings JSON
            </Button>
          </div>

          <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex flex-col justify-between gap-3">
            <div>
              <p className="font-bold text-[#101827]">Import Settings from JSON</p>
              <p className="text-[11px] text-[#5A6A80] mt-0.5">
                Validate and preview any exported GLOBAL CALC settings file before applying.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFilePick}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              icon={<Upload className="w-4 h-4" />}
            >
              Select Settings File
            </Button>
          </div>
        </div>

        {/* Import Validation Preview */}
        {pendingImport && (
          <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#D6B875] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#101827]">
                Settings Import Preview (Validated)
              </p>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="text-[#5A6A80] hover:text-[#101827] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-white border border-[#E5E9F0]">
                <span className="text-[#8392A7] block">Currency / Country</span>
                <strong className="text-[#101827]">
                  {pendingImport.settings.general.defaultCurrency} •{' '}
                  {pendingImport.settings.general.defaultCountry}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-white border border-[#E5E9F0]">
                <span className="text-[#8392A7] block">Theme / Accent</span>
                <strong className="text-[#101827] capitalize">
                  {pendingImport.settings.appearance.theme} /{' '}
                  {pendingImport.settings.appearance.accentColor}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-white border border-[#E5E9F0]">
                <span className="text-[#8392A7] block">Language</span>
                <strong className="text-[#101827] uppercase">
                  {pendingImport.settings.general.preferredLanguage}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-white border border-[#E5E9F0]">
                <span className="text-[#8392A7] block">Number Format</span>
                <strong className="text-[#101827] capitalize">
                  {pendingImport.settings.numbers.numberFormat} ({pendingImport.settings.numbers.decimalPlaces}d)
                </strong>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setPendingImport(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="emerald"
                size="xs"
                onClick={handleApplyImport}
              >
                Apply Imported Settings
              </Button>
            </div>
          </div>
        )}

        {/* Storage Usage Breakdown */}
        <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#101827]">Local Storage Usage</span>
            <button
              type="button"
              onClick={refreshStorageStats}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A6A80] hover:text-[#101827] cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Refresh Stats
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-white border border-[#E5E9F0]">
              <span className="text-[#8392A7] block">Settings Size</span>
              <strong className="font-mono text-[#101827]">
                {formatBytes(storageStats.settingsBytes)}
              </strong>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-[#E5E9F0]">
              <span className="text-[#8392A7] block">
                FX Cache ({storageStats.fxCacheEntries})
              </span>
              <strong className="font-mono text-[#101827]">
                {formatBytes(storageStats.fxCacheBytes)}
              </strong>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-[#E5E9F0]">
              <span className="text-[#8392A7] block">Calculation History</span>
              <strong className="font-mono text-[#101827]">
                {formatBytes(storageStats.historyBytes)}
              </strong>
            </div>
            <div className="p-2.5 rounded-lg bg-white border border-[#E5E9F0]">
              <span className="text-[#8392A7] block">Total Browser Used</span>
              <strong className="font-mono text-[#10B981]">
                {formatBytes(storageStats.totalBytes)}
              </strong>
            </div>
          </div>
        </div>

        {/* Independent Cleanup Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Reset Settings */}
          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-2.5">
            <p className="font-bold text-[#101827]">Reset Settings to Default</p>
            <p className="text-[11px] text-[#5A6A80]">
              Restores default preferences. Does not delete calculation history.
            </p>
            {confirmReset ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  onClick={handleResetDefaults}
                >
                  Confirm Reset
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setConfirmReset(true)}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset Preferences
              </Button>
            )}
          </div>

          {/* Clear Cached FX */}
          <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-2.5">
            <p className="font-bold text-[#101827]">Clear Cached Exchange Rates</p>
            <p className="text-[11px] text-[#5A6A80]">
              Clears temporary rate snapshots only; keeps manual rates & history intact.
            </p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleClearFxCache}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Clear FX Cache
            </Button>
          </div>

          {/* Clear History Explicitly */}
          <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200 space-y-2.5">
            <p className="font-bold text-rose-900">Clear Calculation History</p>
            <p className="text-[11px] text-rose-700">
              Permanently deletes unified calculation history with explicit confirmation.
            </p>
            {showClearHistoryBox ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={confirmClearHistoryText}
                  onChange={(e) => setConfirmClearHistoryText(e.target.value)}
                  placeholder='Type CLEAR to confirm'
                  className="w-full px-2.5 py-1.5 rounded-lg border border-rose-300 bg-white text-xs text-[#101827]"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setShowClearHistoryBox(false);
                      setConfirmClearHistoryText('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="xs"
                    disabled={confirmClearHistoryText.trim().toUpperCase() !== 'CLEAR'}
                    onClick={handleClearHistory}
                  >
                    Wipe History
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => setShowClearHistoryBox(true)}
                icon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Clear History
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
