import { useState } from 'react';
import { X, FileText, FileSpreadsheet, Save, Check, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { HISTORY_CATEGORY_LABELS } from './historyService';
import type { UnifiedHistoryRecord } from './historyTypes';

interface HistoryDetailsProps {
  record: UnifiedHistoryRecord;
  onClose: () => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDownloadPDF: (record: UnifiedHistoryRecord) => void;
  onDownloadExcel: (record: UnifiedHistoryRecord) => void;
}

export const HistoryDetails = ({
  record,
  onClose,
  onUpdateNotes,
  onDownloadPDF,
  onDownloadExcel,
}: HistoryDetailsProps) => {
  const [notes, setNotes] = useState(record.notes || '');
  const [notesSaved, setNotesSaved] = useState(false);

  const handleSaveNotes = () => {
    onUpdateNotes(record.id, notes);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#101827]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Calculation record details"
    >
      <div className="bg-white rounded-3xl border border-[#E5E9F0] shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-[#101827] text-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#192536] text-[#D6B875] border border-[#D6B875]/30">
                {HISTORY_CATEGORY_LABELS[record.category]}
              </span>
              <span className="text-[11px] font-mono text-[#8392A7]">
                {record.date} • {record.time}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-white truncate">
              {record.title}
            </h3>
            <p className="text-xs text-[#CBD5E1] mt-0.5">
              {record.calculationType} • Currency/Unit: {record.currencyOrUnit}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#192536] text-[#8392A7] hover:text-white transition-colors shrink-0"
            aria-label="Close details modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Immutable Snapshot Guarantee */}
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
            <span>
              Original stored snapshot — values reflect exact inputs and rates at calculation time without recalculation.
            </span>
          </div>

          {/* Primary Output */}
          <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
              Main Stored Result
            </span>
            <p className="text-xl font-extrabold font-mono text-[#101827] mt-1 break-all">
              {record.mainResult}
            </p>
          </div>

          {/* Original Inputs */}
          {record.inputs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5A6A80]">
                Original Inputs
              </h4>
              <div className="rounded-xl border border-[#E5E9F0] divide-y divide-[#F0F3F7]">
                {record.inputs.map((item, idx) => (
                  <div key={idx} className="px-3.5 py-2 flex justify-between gap-3">
                    <span className="text-[#5A6A80]">{item.label}</span>
                    <span className="font-mono font-bold text-[#101827] text-right">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Applied Formulas */}
          {record.formulas.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5A6A80]">
                Applied Formulas / Rates
              </h4>
              <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] font-mono text-[#101827] space-y-1">
                {record.formulas.map((f, idx) => (
                  <p key={idx}>{f}</p>
                ))}
              </div>
            </div>
          )}

          {/* Calculation Breakdown */}
          {record.breakdown.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5A6A80]">
                Calculation Breakdown
              </h4>
              <div className="rounded-xl border border-[#E5E9F0] divide-y divide-[#F0F3F7]">
                {record.breakdown.map((b, idx) => (
                  <div key={idx} className="px-3.5 py-2 flex justify-between gap-3">
                    <span className="text-[#5A6A80]">{b.label}</span>
                    <span className="font-mono font-semibold text-[#101827] text-right">
                      {b.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Final Outputs */}
          {record.outputs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#5A6A80]">
                Final Results
              </h4>
              <div className="rounded-xl border border-[#E5E9F0] divide-y divide-[#F0F3F7]">
                {record.outputs.map((o, idx) => (
                  <div key={idx} className="px-3.5 py-2 flex justify-between gap-3">
                    <span className="font-semibold text-[#101827]">{o.label}</span>
                    <span className="font-mono font-extrabold text-[#10B981] text-right">
                      {o.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Editable Notes */}
          <div className="space-y-2">
            <label
              htmlFor="detail-notes"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5A6A80]"
            >
              Additional Notes
            </label>
            <textarea
              id="detail-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add audit notes, client reference, or remarks..."
              className="w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-xs text-[#101827] focus:outline-none"
            />
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleSaveNotes}
                icon={notesSaved ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Save className="w-3.5 h-3.5" />}
              >
                {notesSaved ? 'Notes Saved' : 'Save Notes'}
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAFBFD] border-t border-[#E5E9F0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="primary"
              size="xs"
              onClick={() => onDownloadPDF(record)}
              icon={<FileText className="w-3.5 h-3.5 text-[#D6B875]" />}
            >
              Download PDF
            </Button>
            <Button
              type="button"
              variant="emerald"
              size="xs"
              onClick={() => onDownloadExcel(record)}
              icon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            >
              Download Excel
            </Button>
          </div>

          <Button type="button" variant="outline" size="xs" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
