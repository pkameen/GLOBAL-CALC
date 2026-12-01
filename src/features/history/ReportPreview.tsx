import { HISTORY_CATEGORY_LABELS } from './historyService';
import type { ReportTypeId, UnifiedHistoryRecord } from './historyTypes';
import { REPORT_TYPE_LABELS } from './pdfReportService';

interface ReportPreviewProps {
  reportType: ReportTypeId;
  records: UnifiedHistoryRecord[];
  fromDate: string;
  toDate: string;
}

export const ReportPreview = ({
  reportType,
  records,
  fromDate,
  toDate,
}: ReportPreviewProps) => {
  const categoryBreakdown = Array.from(
    records.reduce((map, r) => {
      const label = HISTORY_CATEGORY_LABELS[r.category];
      map.set(label, (map.get(label) || 0) + 1);
      return map;
    }, new Map<string, number>())
  );

  const currencyGroups = Array.from(
    records.reduce((map, r) => {
      const key = r.currency || r.currencyOrUnit || 'Unspecified';
      map.set(key, (map.get(key) || 0) + 1);
      return map;
    }, new Map<string, number>())
  );

  return (
    <div className="rounded-2xl border border-[#E5E9F0] bg-[#FAFBFD] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E9F0]">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#B69854]">
            Report Preview • GLOBAL CALC
          </span>
          <h4 className="text-base font-extrabold text-[#101827]">
            {REPORT_TYPE_LABELS[reportType]}
          </h4>
        </div>
        <div className="text-right text-[11px] text-[#5A6A80] font-mono">
          <p>
            Range: {fromDate || 'Start'} → {toDate || 'Present'}
          </p>
          <p className="font-bold text-[#101827]">{records.length} records included</p>
        </div>
      </div>

      {/* Category & Currency Distribution */}
      {records.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-white border border-[#E5E9F0] space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
              Records by Category
            </span>
            <div className="flex flex-wrap gap-1.5">
              {categoryBreakdown.map(([label, count]) => (
                <span
                  key={label}
                  className="px-2 py-0.5 rounded-md bg-[#F5F7FA] border border-[#E5E9F0] text-[11px] font-semibold text-[#101827]"
                >
                  {label}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white border border-[#E5E9F0] space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
              Original Currencies / Units
            </span>
            <div className="flex flex-wrap gap-1.5">
              {currencyGroups.slice(0, 8).map(([label, count]) => (
                <span
                  key={label}
                  className="px-2 py-0.5 rounded-md bg-[#101827] text-[#D6B875] text-[11px] font-mono font-bold"
                >
                  {label} ({count})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Preview Table */}
      {records.length === 0 ? (
        <div className="py-8 text-center text-xs text-[#8392A7]">
          No saved calculations match the selected report type and date range.
        </div>
      ) : (
        <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-[#E5E9F0] bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-[#101827] text-white text-[10px] uppercase">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Title</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Inputs</th>
                <th className="py-2.5 px-3 text-right">Result</th>
                <th className="py-2.5 px-3 text-center">Currency / Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F3F7]">
              {records.slice(0, 50).map((r) => (
                <tr key={r.id} className="hover:bg-[#FAFBFD]">
                  <td className="py-2 px-3 whitespace-nowrap font-mono text-[11px] text-[#5A6A80]">
                    {r.date}
                  </td>
                  <td className="py-2 px-3 font-semibold text-[#101827] max-w-[170px] truncate">
                    {r.title}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap text-[#5A6A80]">
                    {HISTORY_CATEGORY_LABELS[r.category]}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-[#5A6A80] max-w-[180px] truncate">
                    {r.inputSummary}
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-[#10B981]">
                    {r.mainResult}
                  </td>
                  <td className="py-2 px-3 text-center font-mono text-[11px]">
                    {r.currencyOrUnit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {records.length > 50 && (
            <p className="p-2 text-center text-[11px] text-[#8392A7] bg-[#FAFBFD] border-t border-[#E5E9F0]">
              Showing first 50 rows in preview; full {records.length} records are included in PDF & Excel exports.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
