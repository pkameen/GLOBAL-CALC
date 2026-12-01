import { useState, useMemo } from 'react';
import {
  Eye,
  Copy,
  FileText,
  FileSpreadsheet,
  Trash2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { HISTORY_CATEGORY_LABELS } from './historyService';
import { useSettings } from '../settings';
import type { UnifiedHistoryRecord } from './historyTypes';

interface HistoryTableProps {
  records: UnifiedHistoryRecord[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAllVisible: (visibleIds: string[]) => void;
  onViewDetails: (record: UnifiedHistoryRecord) => void;
  onDuplicate: (id: string) => void;
  onDownloadPDF: (record: UnifiedHistoryRecord) => void;
  onDownloadExcel: (record: UnifiedHistoryRecord) => void;
  onDelete: (id: string) => void;
}

export const HistoryTable = ({
  records,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllVisible,
  onViewDetails,
  onDuplicate,
  onDownloadPDF,
  onDownloadExcel,
  onDelete,
}: HistoryTableProps) => {
  const { settings } = useSettings();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return records.slice(start, start + pageSize);
  }, [pageSize, records, safePage]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected =
    pageRecords.length > 0 && pageRecords.every((r) => selectedSet.has(r.id));

  return (
    <Card
      title={`Calculation History (${records.length})`}
      subtitle="Click any record to inspect its unmodified inputs, formulas, and outputs"
      action={
        records.length > 0 ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#5A6A80]">Rows:</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 bg-[#F5F7FA] border border-[#E5E9F0] rounded-lg text-xs font-semibold text-[#101827]"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        ) : undefined
      }
    >
      {records.length === 0 ? (
        <div className="py-14 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-[#101827]">
            No matching calculation records
          </h4>
          <p className="text-xs text-[#5A6A80] mt-1 max-w-sm mx-auto">
            Perform calculations in any GLOBAL CALC module or adjust your search/date filters above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
            {/* Desktop Table (>= 1024px) */}
            <div className="hidden lg:block overflow-x-auto rounded-2xl border border-[#E5E9F0]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#101827] text-white uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-3 w-9">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={() =>
                          onToggleSelectAllVisible(pageRecords.map((r) => r.id))
                        }
                        aria-label="Select all visible rows"
                        className="rounded border-gray-400"
                      />
                    </th>
                    <th className="py-3.5 px-3">Date & Time</th>
                    <th className="py-3.5 px-3">Reference / Title</th>
                    <th className="py-3.5 px-3">Calculator Type</th>
                    <th className="py-3.5 px-3">Description</th>
                    <th className="py-3.5 px-3 text-right">Main Result</th>
                    <th className="py-3.5 px-3 text-center">Currency / Unit</th>
                    <th className="py-3.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F7] bg-white">
                  {pageRecords.map((rec) => {
                    const isSelected = selectedSet.has(rec.id);
                    const isDeleting = deleteConfirmId === rec.id;

                    return (
                      <tr
                        key={rec.id}
                        className={`hover:bg-[#FAFBFD] transition-colors ${isSelected ? 'bg-[#D6B875]/10' : ''
                          }`}
                      >
                        <td className="py-3 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onToggleSelect(rec.id)}
                            aria-label={`Select ${rec.title}`}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-[#5A6A80]">
                          <span className="block font-semibold text-[#101827]">
                            {rec.date}
                          </span>
                          <span>{rec.time}</span>
                        </td>
                        <td className="py-3 px-3 max-w-[190px]">
                          <button
                            type="button"
                            onClick={() => onViewDetails(rec)}
                            className="font-bold text-[#101827] hover:text-[#B69854] text-left line-clamp-2 transition-colors"
                          >
                            {rec.title}
                          </button>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F5F7FA] border border-[#E5E9F0] text-[#101827]">
                            {HISTORY_CATEGORY_LABELS[rec.category]}
                          </span>
                        </td>
                        <td className="py-3 px-3 max-w-[220px] text-[#5A6A80]">
                          <span className="line-clamp-2 font-mono text-[11px]">
                            {rec.description || rec.inputSummary}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-extrabold text-[#10B981] max-w-[190px]">
                          <span className="line-clamp-2">{rec.mainResult}</span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px] font-semibold text-[#4B5565] whitespace-nowrap">
                          {rec.currencyOrUnit}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-1">
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() => setDeleteConfirmId(null)}
                              >
                                No
                              </Button>
                              <Button
                                type="button"
                                variant="danger"
                                size="xs"
                                onClick={() => {
                                  onDelete(rec.id);
                                  setDeleteConfirmId(null);
                                }}
                              >
                                Delete
                              </Button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onViewDetails(rec)}
                                className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#F5F7FA]"
                                title="View details"
                                aria-label="View calculation details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDuplicate(rec.id)}
                                className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#F5F7FA]"
                                title="Duplicate"
                                aria-label="Duplicate record"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDownloadPDF(rec)}
                                className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#B69854] hover:bg-[#F5F7FA]"
                                title="Download PDF"
                                aria-label="Download record PDF"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDownloadExcel(rec)}
                                className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#10B981] hover:bg-[#F5F7FA]"
                                title="Download Excel"
                                aria-label="Download record Excel"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (settings.privacy.confirmBeforeDelete) {
                                    setDeleteConfirmId(rec.id);
                                  } else {
                                    onDelete(rec.id);
                                  }
                                }}
                                className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50"
                                title="Delete"
                                aria-label="Delete record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

              {/* Mobile (1-col) & Tablet (2-col) Responsive Cards */}
              <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
                {pageRecords.map((rec) => {
                  const isSelected = selectedSet.has(rec.id);
                  const isDeleting = deleteConfirmId === rec.id;

                  return (
                    <div
                      key={rec.id}
                      className={`p-4 rounded-2xl border space-y-2.5 ${isSelected
                        ? 'bg-[#D6B875]/10 border-[#D6B875]'
                        : 'bg-[#FAFBFD] border-[#E5E9F0]'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => onToggleSelect(rec.id)}
                            aria-label={`Select ${rec.title}`}
                          />
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[#101827] text-[#D6B875]">
                            {HISTORY_CATEGORY_LABELS[rec.category]}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-[#8392A7]">
                          {rec.date} {rec.time}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onViewDetails(rec)}
                        className="w-full text-left block"
                      >
                        <h4 className="text-sm font-bold text-[#101827]">{rec.title}</h4>
                        <p className="text-xs font-mono text-[#5A6A80] mt-0.5 line-clamp-2">
                          {rec.description || rec.inputSummary}
                        </p>
                        <p className="text-base font-extrabold font-mono text-[#10B981] mt-1">
                          {rec.mainResult}
                        </p>
                      </button>

                      {isDeleting ? (
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E9F0]">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => setDeleteConfirmId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="xs"
                            onClick={() => {
                              onDelete(rec.id);
                              setDeleteConfirmId(null);
                            }}
                          >
                            Confirm Delete
                          </Button>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-[#E5E9F0] flex items-center justify-between">
                          <span className="text-[11px] font-mono font-semibold text-[#5A6A80]">
                            {rec.currencyOrUnit}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onViewDetails(rec)}
                              className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827]"
                              aria-label="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicate(rec.id)}
                              className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827]"
                              aria-label="Duplicate"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDownloadPDF(rec)}
                              className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#B69854]"
                              aria-label="Download PDF"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDownloadExcel(rec)}
                              className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#10B981]"
                              aria-label="Download Excel"
                            >
                              <FileSpreadsheet className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (settings.privacy.confirmBeforeDelete) {
                                  setDeleteConfirmId(rec.id);
                                } else {
                                  onDelete(rec.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600"
                              aria-label="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#5A6A80]">
                  <span>
                    Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> •{' '}
                    Showing {(safePage - 1) * pageSize + 1}–
                    {Math.min(safePage * pageSize, records.length)} of {records.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      icon={<ChevronLeft className="w-3.5 h-3.5" />}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      icon={<ChevronRight className="w-3.5 h-3.5" />}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
      )}
          </Card>
          );
};
