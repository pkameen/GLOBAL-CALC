import { useState, useMemo } from 'react';
import { FileText, FileSpreadsheet, Printer, Eye } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ReportPreview } from './ReportPreview';
import {
  REPORT_TYPE_LABELS,
  generateHistoryPDFReport,
} from './pdfReportService';
import { generateHistoryExcelWorkbook } from './excelReportService';
import type { ReportTypeId, UnifiedHistoryRecord } from './historyTypes';

interface ReportsDashboardProps {
  records: UnifiedHistoryRecord[];
  selectedIds: string[];
}

export const ReportsDashboard = ({
  records,
  selectedIds,
}: ReportsDashboardProps) => {
  const [reportType, setReportType] = useState<ReportTypeId>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [useSelectedOnly, setUseSelectedOnly] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  const reportRecords = useMemo(() => {
    const selectedSet = new Set(selectedIds);

    return records.filter((r) => {
      if (useSelectedOnly && !selectedSet.has(r.id)) return false;
      if (fromDate && r.date < fromDate) return false;
      if (toDate && r.date > toDate) return false;

      if (reportType === 'all') return true;
      if (reportType === 'currency') {
        return r.category === 'currency' || r.category === 'exchange';
      }
      if (reportType === 'profit_loss_summary') {
        return (
          r.category === 'trade' ||
          r.category === 'costing' ||
          (r.category === 'finance' &&
            /profit|loss|margin|break-even|roi|cash flow/i.test(
              `${r.title} ${r.calculationType}`
            ))
        );
      }
      return r.category === reportType;
    });
  }, [fromDate, records, reportType, selectedIds, toDate, useSelectedOnly]);

  const handlePDF = () => {
    generateHistoryPDFReport({
      reportTitle: REPORT_TYPE_LABELS[reportType],
      records: reportRecords,
      fromDate,
      toDate,
    });
  };

  const handleExcel = async () => {
    setIsExportingExcel(true);
    try {
      await generateHistoryExcelWorkbook({
        reportTitle: REPORT_TYPE_LABELS[reportType],
        records: reportRecords,
        fromDate,
        toDate,
      });
    } finally {
      setIsExportingExcel(false);
    }
  };

  return (
    <Card
      title="Reports Dashboard"
      subtitle="Generate multi-sheet Excel workbooks, branded PDF reports, or print-ready summaries from real saved records"
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setShowPreview((prev) => !prev)}
            icon={<Eye className="w-3.5 h-3.5" />}
          >
            {showPreview ? 'Hide Preview' : 'Preview Report'}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="xs"
            disabled={reportRecords.length === 0}
            onClick={handlePDF}
            icon={<FileText className="w-3.5 h-3.5 text-[#D6B875]" />}
          >
            Download PDF
          </Button>
          <Button
            type="button"
            variant="emerald"
            size="xs"
            disabled={reportRecords.length === 0}
            isLoading={isExportingExcel}
            onClick={handleExcel}
            icon={<FileSpreadsheet className="w-3.5 h-3.5" />}
          >
            Download Excel
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => window.print()}
            icon={<Printer className="w-3.5 h-3.5" />}
          >
            Print
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div className="lg:col-span-2">
            <label
              htmlFor="rep-type"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              Report Type
            </label>
            <select
              id="rep-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportTypeId)}
              className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
            >
              {(Object.keys(REPORT_TYPE_LABELS) as ReportTypeId[]).map((key) => (
                <option key={key} value={key}>
                  {REPORT_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rep-from"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              From Date
            </label>
            <input
              id="rep-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
            />
          </div>

          <div>
            <label
              htmlFor="rep-to"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              To Date
            </label>
            <input
              id="rep-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
            />
          </div>
        </div>

        {selectedIds.length > 0 && (
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#101827] cursor-pointer">
            <input
              type="checkbox"
              checked={useSelectedOnly}
              onChange={(e) => setUseSelectedOnly(e.target.checked)}
              className="rounded border-gray-300"
            />
            <span>
              Include only the {selectedIds.length} manually selected table{' '}
              {selectedIds.length === 1 ? 'record' : 'records'}
            </span>
          </label>
        )}

        {showPreview && (
          <ReportPreview
            reportType={reportType}
            records={reportRecords}
            fromDate={fromDate}
            toDate={toDate}
          />
        )}
      </div>
    </Card>
  );
};
