import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import {
  FileText,
  FileSpreadsheet,
  BookmarkPlus,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import type { FinanceReportPayload } from './financeTypes';

interface FinanceReportProps {
  payload: FinanceReportPayload;
  canSave?: boolean;
  onSave?: () => void;
  onReset?: () => void;
}

export const FinanceReport = ({
  payload,
  canSave = true,
  onSave,
  onReset,
}: FinanceReportProps) => {
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const getMeta = () => {
    const now = new Date();
    const slug = payload.calculatorType
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    return {
      slug: `${slug}_${now.getTime()}`,
      generatedAt: now.toLocaleString('en-US'),
    };
  };

  const handleCopyResult = async () => {
    const text = payload.finalResults
      .map((r) => `${r.label}: ${r.value}`)
      .join(' • ');
    if (!text) return;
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
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleDownloadPDF = () => {
    setExporting('pdf');
    try {
      const { slug, generatedAt } = getMeta();
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFillColor(16, 24, 39);
      doc.rect(0, 0, pageWidth, 70, 'F');
      doc.setTextColor(214, 184, 117);
      doc.setFontSize(18);
      doc.text('GLOBAL CALC', 40, 31);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(`Calculate Beyond Borders. • ${payload.calculatorType}`, 40, 49);
      doc.setFontSize(8.5);
      doc.text(`Currency: ${payload.currency} • ${generatedAt}`, pageWidth - 40, 49, {
        align: 'right',
      });

      autoTable(doc, {
        startY: 88,
        head: [['Input Parameter', 'Value', 'Applied Rate / Config', 'Value']],
        body: Array.from(
          {
            length: Math.max(payload.inputs.length, payload.appliedRates.length),
          },
          (_, i) => [
            payload.inputs[i]?.label || '',
            payload.inputs[i]?.value || '',
            payload.appliedRates[i]?.label || '',
            payload.appliedRates[i]?.value || '',
          ]
        ),
        headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
        styles: { fontSize: 8.5, cellPadding: 5 },
      });

      const afterInputsY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 220;

      if (payload.breakdown.length > 0) {
        autoTable(doc, {
          startY: afterInputsY + 14,
          head: [['Calculation Breakdown', 'Value']],
          body: payload.breakdown.map((b) => [b.label, b.value]),
          headStyles: { fillColor: [16, 24, 39], textColor: [255, 255, 255] },
          styles: { fontSize: 8.5, cellPadding: 5 },
        });
      }

      const afterBreakdownY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || afterInputsY + 20;

      autoTable(doc, {
        startY: afterBreakdownY + 14,
        head: [['Final Results', 'Calculated Output']],
        body: payload.finalResults.map((r) => [r.label, r.value]),
        headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
        styles: { fontSize: 9, cellPadding: 5.5, fontStyle: 'bold' },
      });

      doc.save(`GLOBAL_CALC_${slug}.pdf`);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadExcel = async () => {
    setExporting('excel');
    try {
      const { slug, generatedAt } = getMeta();
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'GLOBAL CALC';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Finance Report');
      sheet.columns = [{ width: 34 }, { width: 28 }, { width: 28 }];

      const title = sheet.addRow([`GLOBAL CALC — ${payload.calculatorType}`]);
      title.font = { bold: true, size: 13, color: { argb: 'FFD6B875' } };
      title.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF101827' },
      };
      sheet.mergeCells('A1:C1');

      sheet.addRow(['Currency', payload.currency, `Generated: ${generatedAt}`]);
      sheet.addRow([]);

      const inHdr = sheet.addRow(['INPUT VALUES', 'Value']);
      inHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      inHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF192536' } };
      payload.inputs.forEach((row) => sheet.addRow([row.label, row.value]));
      payload.appliedRates.forEach((row) => sheet.addRow([row.label, row.value]));
      sheet.addRow([]);

      if (payload.breakdown.length > 0) {
        const brHdr = sheet.addRow(['CALCULATION BREAKDOWN', 'Value']);
        brHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        brHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF101827' } };
        payload.breakdown.forEach((row) => sheet.addRow([row.label, row.value]));
        sheet.addRow([]);
      }

      const resHdr = sheet.addRow(['FINAL RESULTS', 'Calculated Value']);
      resHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      resHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF10B981' } };
      payload.finalResults.forEach((row) => sheet.addRow([row.label, row.value]));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `GLOBAL_CALC_${slug}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setExporting(null);
    }
  };

  const handleSaveClick = () => {
    if (!onSave || !canSave) return;
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F0F3F7]">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              disabled={!canSave}
              onClick={handleCopyResult}
              icon={
                copied ? (
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )
              }
            >
              {copied ? 'Copied' : 'Copy Result'}
            </Button>

            {onReset && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={onReset}
                icon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onSave && (
              <Button
                type="button"
                variant="gold"
                size="xs"
                disabled={!canSave}
                onClick={handleSaveClick}
                icon={saved ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
              >
                {saved ? 'Saved' : 'Save'}
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="xs"
              isLoading={exporting === 'pdf'}
              onClick={handleDownloadPDF}
              icon={<FileText className="w-3.5 h-3.5 text-[#B69854]" />}
            >
              PDF
            </Button>

            <Button
              type="button"
              variant="outline"
              size="xs"
              isLoading={exporting === 'excel'}
              onClick={handleDownloadExcel}
              icon={<FileSpreadsheet className="w-3.5 h-3.5 text-[#10B981]" />}
            >
              Excel
            </Button>
          </div>
        </div>
      );
};
