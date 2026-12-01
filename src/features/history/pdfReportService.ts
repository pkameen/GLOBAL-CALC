import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { HISTORY_CATEGORY_LABELS } from './historyService';
import type { ReportTypeId, UnifiedHistoryRecord } from './historyTypes';

export const REPORT_TYPE_LABELS: Record<ReportTypeId, string> = {
  all: 'All Calculations Report',
  currency: 'Currency Conversion Report',
  trade: 'International Trade Report',
  costing: 'Export Costing Report',
  converter: 'Unit Conversion Report',
  finance: 'Finance & Tax Report',
  profit_loss_summary: 'Profit & Loss Summary Report',
};

export function generateHistoryPDFReport(options: {
  reportTitle: string;
  records: UnifiedHistoryRecord[];
  fromDate?: string;
  toDate?: string;
  fileName?: string;
}): void {
  const { reportTitle, records, fromDate, toDate, fileName } = options;
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const generatedAt = new Date().toLocaleString('en-US');
  const dateRangeText =
    fromDate || toDate
      ? `${fromDate || 'Start'} to ${toDate || 'Present'}`
      : 'All Available Dates';

  // Header Banner
  doc.setFillColor(16, 24, 39);
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setTextColor(214, 184, 117);
  doc.setFontSize(17);
  doc.text('GLOBAL CALC', 40, 28);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.text(reportTitle, 40, 48);
  doc.setFontSize(8.5);
  doc.text(`Range: ${dateRangeText} • Generated: ${generatedAt}`, pageWidth - 40, 48, {
    align: 'right',
  });

  // Category Summary Totals
  const countsByCat = new Map<string, number>();
  for (const r of records) {
    const label = HISTORY_CATEGORY_LABELS[r.category];
    countsByCat.set(label, (countsByCat.get(label) || 0) + 1);
  }

  autoTable(doc, {
    startY: 84,
    head: [['Report Metric', 'Value', 'Category Breakdown', 'Records']],
    body: (() => {
      const catEntries = Array.from(countsByCat.entries());
      const rows = Math.max(2, catEntries.length);
      return Array.from({ length: rows }, (_, idx) => {
        let metricLabel = '';
        let metricVal = '';
        if (idx === 0) {
          metricLabel = 'Total Records Included';
          metricVal = String(records.length);
        } else if (idx === 1) {
          metricLabel = 'Date Range';
          metricVal = dateRangeText;
        }
        return [
          metricLabel,
          metricVal,
          catEntries[idx]?.[0] || '',
          catEntries[idx]?.[1] !== undefined ? String(catEntries[idx][1]) : '',
        ];
      });
    })(),
    headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
    styles: { fontSize: 8.5, cellPadding: 4.5 },
  });

  const afterSummaryY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 180;

  // Detailed Records Table
  autoTable(doc, {
    startY: afterSummaryY + 14,
    head: [
      [
        'Date & Time',
        'Title / Reference',
        'Category',
        'Inputs / Description',
        'Main Result',
        'Currency / Unit',
      ],
    ],
    body:
      records.length > 0
        ? records.map((r) => [
            `${r.date} ${r.time}`,
            r.title,
            HISTORY_CATEGORY_LABELS[r.category],
            r.inputSummary || r.description,
            r.mainResult,
            r.currencyOrUnit,
          ])
        : [['—', 'No records in selected filter', '—', '—', '—', '—']],
    headStyles: { fillColor: [16, 24, 39], textColor: [255, 255, 255] },
    styles: { fontSize: 8, cellPadding: 4.5, overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 92 },
      1: { cellWidth: 145 },
      2: { cellWidth: 95 },
      3: { cellWidth: 185 },
      4: { cellWidth: 165 },
      5: { cellWidth: 75 },
    },
    margin: { top: 40, bottom: 38, left: 40, right: 40 },
  });

  // Draw accurate total page footers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    doc.setPage(pageNum);
    doc.setFontSize(8);
    doc.setTextColor(131, 146, 167);
    doc.text(
      'GLOBAL CALC • Calculate Beyond Borders.',
      40,
      pageHeight - 18
    );
    doc.text(
      `Page ${pageNum} of ${totalPages}`,
      pageWidth - 40,
      pageHeight - 18,
      { align: 'right' }
    );
  }

  const slug =
    fileName ||
    `GLOBAL_CALC_${reportTitle.replace(/[^a-zA-Z0-9]+/g, '_')}_${Date.now()}.pdf`;
  doc.save(slug);
}

export function generateSingleRecordPDF(record: UnifiedHistoryRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFillColor(16, 24, 39);
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setTextColor(214, 184, 117);
  doc.setFontSize(17);
  doc.text('GLOBAL CALC', 40, 28);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(`${HISTORY_CATEGORY_LABELS[record.category]} • ${record.calculationType}`, 40, 48);
  doc.setFontSize(8.5);
  doc.text(`${record.date} ${record.time}`, pageWidth - 40, 48, { align: 'right' });

  autoTable(doc, {
    startY: 86,
    head: [['Record Field', 'Value']],
    body: [
      ['Record ID', record.id],
      ['Title / Reference', record.title],
      ['Category', HISTORY_CATEGORY_LABELS[record.category]],
      ['Calculation Type', record.calculationType],
      ['Date & Time', `${record.date} ${record.time}`],
      ['Currency / Unit', record.currencyOrUnit],
      ['Main Result', record.mainResult],
      ...(record.notes ? [['Notes', record.notes]] : []),
    ],
    headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
    styles: { fontSize: 8.5, cellPadding: 5, overflow: 'linebreak' },
  });

  let nextY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 260;

  if (record.inputs.length > 0) {
    autoTable(doc, {
      startY: nextY + 14,
      head: [['Original Inputs', 'Value']],
      body: record.inputs.map((i) => [i.label, i.value]),
      headStyles: { fillColor: [16, 24, 39], textColor: [255, 255, 255] },
      styles: { fontSize: 8.5, cellPadding: 4.5 },
    });
    nextY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || nextY + 80;
  }

  if (record.breakdown.length > 0) {
    autoTable(doc, {
      startY: nextY + 14,
      head: [['Calculation Breakdown', 'Value']],
      body: record.breakdown.map((b) => [b.label, b.value]),
      headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
      styles: { fontSize: 8.5, cellPadding: 4.5 },
    });
    nextY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || nextY + 80;
  }

  if (record.outputs.length > 0) {
    autoTable(doc, {
      startY: nextY + 14,
      head: [['Final Stored Outputs', 'Value']],
      body: record.outputs.map((o) => [o.label, o.value]),
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
      styles: { fontSize: 9, cellPadding: 5, fontStyle: 'bold' },
    });
  }

  doc.setFontSize(8);
  doc.setTextColor(131, 146, 167);
  doc.text('GLOBAL CALC • Original Stored Snapshot (Unmodified)', 40, pageHeight - 20);

  doc.save(`GLOBAL_CALC_${record.category}_${record.id}.pdf`);
}
