import ExcelJS from 'exceljs';
import { HISTORY_CATEGORY_LABELS } from './historyService';
import type { HistoryCategory, UnifiedHistoryRecord } from './historyTypes';

function styleHeaderRow(row: ExcelJS.Row, bgArgb: string, textArgb = 'FFFFFFFF') {
  row.font = { bold: true, color: { argb: textArgb } };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: bgArgb },
  };
  row.alignment = { vertical: 'middle' };
}

function addCategorySheet(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  records: UnifiedHistoryRecord[]
) {
  const sheet = workbook.addWorksheet(sheetName, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  sheet.columns = [
    { header: 'Record ID', key: 'id', width: 22 },
    { header: 'Date', key: 'date', width: 13 },
    { header: 'Time', key: 'time', width: 11 },
    { header: 'Category', key: 'category', width: 24 },
    { header: 'Calculation Type', key: 'calculationType', width: 24 },
    { header: 'Reference / Title', key: 'title', width: 32 },
    { header: 'Inputs / Description', key: 'inputSummary', width: 38 },
    { header: 'Main Result', key: 'mainResult', width: 32 },
    { header: 'Currency / Unit', key: 'currencyOrUnit', width: 18 },
    { header: 'Notes', key: 'notes', width: 26 },
  ];

  styleHeaderRow(sheet.getRow(1), 'FF101827', 'FFD6B875');
  sheet.autoFilter = 'A1:J1';

  records.forEach((r) => {
    sheet.addRow({
      id: r.id,
      date: r.date,
      time: r.time,
      category: HISTORY_CATEGORY_LABELS[r.category],
      calculationType: r.calculationType,
      title: r.title,
      inputSummary: r.inputSummary || r.description,
      mainResult: r.mainResult,
      currencyOrUnit: r.currencyOrUnit,
      notes: r.notes || '',
    });
  });
}

export async function generateHistoryExcelWorkbook(options: {
  reportTitle: string;
  records: UnifiedHistoryRecord[];
  fromDate?: string;
  toDate?: string;
  fileName?: string;
}): Promise<void> {
  const { reportTitle, records, fromDate, toDate, fileName } = options;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'GLOBAL CALC';
  workbook.created = new Date();

  // 1. Summary Sheet
  const summarySheet = workbook.addWorksheet('Summary', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  summarySheet.columns = [
    { width: 34 },
    { width: 28 },
    { width: 24 },
  ];

  const banner = summarySheet.addRow([`GLOBAL CALC — ${reportTitle}`]);
  styleHeaderRow(banner, 'FF101827', 'FFD6B875');
  summarySheet.mergeCells('A1:C1');

  summarySheet.addRow(['Tagline', 'Calculate Beyond Borders.', '']);
  summarySheet.addRow(['Generated At', new Date().toLocaleString('en-US'), '']);
  summarySheet.addRow([
    'Date Range',
    fromDate || toDate ? `${fromDate || 'Start'} to ${toDate || 'Present'}` : 'All Dates',
    '',
  ]);
  summarySheet.addRow(['Total Included Records', records.length, '']);
  summarySheet.addRow([]);

  const catHdr = summarySheet.addRow(['Category', 'Records Count', 'Share']);
  styleHeaderRow(catHdr, 'FF192536', 'FFFFFFFF');

  const categories: HistoryCategory[] = [
    'calculator',
    'currency',
    'exchange',
    'trade',
    'costing',
    'converter',
    'finance',
  ];

  categories.forEach((cat) => {
    const count = records.filter((r) => r.category === cat).length;
    const pct = records.length > 0 ? `${((count / records.length) * 100).toFixed(1)}%` : '0%';
    summarySheet.addRow([HISTORY_CATEGORY_LABELS[cat], count, pct]);
  });

  // 2. All Calculations Sheet
  addCategorySheet(workbook, 'All Calculations', records);

  // 3..7 Separate Category Sheets
  addCategorySheet(
    workbook,
    'Currency',
    records.filter((r) => r.category === 'currency' || r.category === 'exchange')
  );
  addCategorySheet(
    workbook,
    'Trade',
    records.filter((r) => r.category === 'trade')
  );
  addCategorySheet(
    workbook,
    'Export Costing',
    records.filter((r) => r.category === 'costing')
  );
  addCategorySheet(
    workbook,
    'Finance & Tax',
    records.filter((r) => r.category === 'finance')
  );
  addCategorySheet(
    workbook,
    'Unit Conversion',
    records.filter((r) => r.category === 'converter')
  );

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    fileName ||
    `GLOBAL_CALC_${reportTitle.replace(/[^a-zA-Z0-9]+/g, '_')}_${Date.now()}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
