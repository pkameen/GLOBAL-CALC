import { useState } from 'react';
import { ShieldCheck, AlertTriangle, Lock } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { centralHistoryService } from '../history';
import { useSettings } from './SettingsContext';
import { SelectField, ToggleRow } from './SettingsFieldControls';
import type { MaxHistoryOption } from './settingsTypes';

export const PrivacySettings = () => {
  const { settings, updateSettings, t } = useSettings();
  const p = settings.privacy;

  const [historyCount, setHistoryCount] = useState<number>(
    () => centralHistoryService.getAll().length
  );
  const [trimOfferLimit, setTrimOfferLimit] = useState<number | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const updatePrivacy = (patch: Partial<typeof p>) => {
    updateSettings((prev) => ({
      ...prev,
      privacy: { ...prev.privacy, ...patch },
    }));
  };

  const handleChangeMaxHistory = (nextLimit: MaxHistoryOption) => {
    updatePrivacy({ maxHistoryRecords: nextLimit });
    const currentTotal = centralHistoryService.getAll().length;
    setHistoryCount(currentTotal);

    if (typeof nextLimit === 'number' && currentTotal > nextLimit) {
      // Never delete existing records unexpectedly: explain and request confirmation
      setTrimOfferLimit(nextLimit);
    } else {
      setTrimOfferLimit(null);
    }
  };

  const handleConfirmTrim = () => {
    if (trimOfferLimit === null) return;
    const all = centralHistoryService.getAll();
    const toRemove = all.slice(trimOfferLimit).map((r) => r.id);
    if (toRemove.length > 0) {
      const updated = centralHistoryService.deleteMany(toRemove);
      setHistoryCount(updated.length);
      setStatusNotice(
        `Removed ${toRemove.length} older records to match the ${trimOfferLimit}-record limit.`
      );
    }
    setTrimOfferLimit(null);
  };

  return (
    <Card
      title={t('settings.privacy.title')}
      subtitle={t('settings.privacy.subtitle')}
      badge={<ShieldCheck className="w-4 h-4 text-[#D6B875]" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ToggleRow
            label="Automatically Save Calculations"
            description="Record completed calculations from Smart Calculator into History automatically."
            checked={p.autoSaveCalculations}
            onChange={(checked) => updatePrivacy({ autoSaveCalculations: checked })}
          />

          <ToggleRow
            label="Keep Calculation History"
            description="When disabled, new manual saves to Centralized History are paused while keeping existing records safe."
            checked={p.keepHistory}
            onChange={(checked) => updatePrivacy({ keepHistory: checked })}
          />

          <ToggleRow
            label="Confirm Before Deleting Records"
            description="Require inline confirmation before removing an individual history record."
            checked={p.confirmBeforeDelete}
            onChange={(checked) => updatePrivacy({ confirmBeforeDelete: checked })}
          />

          <ToggleRow
            label="Confirm Before Clearing All History"
            description="Require explicit typed verification before wiping all calculation history."
            checked={p.confirmBeforeClearAll}
            onChange={(checked) => updatePrivacy({ confirmBeforeClearAll: checked })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <SelectField<MaxHistoryOption>
            label="Maximum History Records Limit"
            helper={`Currently stored in Centralized History: ${historyCount} records`}
            value={p.maxHistoryRecords}
            options={[
              { value: 100, label: '100 records' },
              { value: 500, label: '500 records' },
              { value: 1000, label: '1,000 records' },
              { value: 5000, label: '5,000 records' },
              { value: 'unlimited', label: 'Unlimited (browser storage quota permitting)' },
            ]}
            onChange={handleChangeMaxHistory}
          />
        </div>

        {/* Non-destructive Limit Reduction Confirmation */}
        {trimOfferLimit !== null && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Limit Reduced Below Current History Count ({historyCount} vs{' '}
                  {trimOfferLimit})
                </p>
                <p className="text-[11px] leading-relaxed mt-0.5">
                  Changing this limit does <strong>not</strong> automatically delete your existing records. New saves will respect the limit, or you can choose to remove the{' '}
                  {historyCount - trimOfferLimit} oldest records right now.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setTrimOfferLimit(null)}
              >
                Keep All Existing Records
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={handleConfirmTrim}
              >
                Confirm & Trim Older Records
              </Button>
            </div>
          </div>
        )}

        {statusNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            {statusNotice}
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] flex items-start gap-2.5 text-xs text-[#4B5565]">
          <Lock className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong>Browser-Local Privacy Guarantee:</strong> Preferences and calculation history remain strictly in your local browser storage and are not transmitted externally unless you explicitly trigger backup export or cloud sync.
          </p>
        </div>
      </div>
    </Card>
  );
};
