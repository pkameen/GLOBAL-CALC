import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { FileText, FileSpreadsheet, Printer } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { formatTradeAmount } from './tradeCalculations';
import type { TradeCalculationInput, TradeCalculationOutput } from './tradeTypes';

interface TradeReportProps {
  input: TradeCalculationInput;
  output: TradeCalculationOutput;
}

export const TradeReport = ({ input, output }: TradeReportProps) => {
  const [exportingType, setExportingType] = useState<'pdf' | 'excel' | null>(null);

  const curr = input.info.currency.toUpperCase() || 'USD';

  const getExportMeta = () => {
    const now = new Date();
    const refSlug =
      input.info.referenceNumber.trim().replace(/[^a-zA-Z0-9_-]/g, '_') ||
      `${input.tradeType}_${now.getTime()}`;
    return {
      refSlug,
      generatedAt: now.toLocaleString('en-US'),
    };
  };

  const handleDownloadPDF = () => {
    setExportingType('pdf');
    try {
      const { refSlug, generatedAt } = getExportMeta();
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header Banner (Midnight Navy)
      doc.setFillColor(16, 24, 39);
      doc.rect(0, 0, pageWidth, 72, 'F');
      doc.setTextColor(214, 184, 117);
      doc.setFontSize(18);
      doc.text('GLOBAL CALC', 40, 32);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('Calculate Beyond Borders. • International Trade Financial Report', 40, 50);
      doc.setFontSize(9);
      doc.text(`Generated: ${generatedAt}`, pageWidth - 40, 50, { align: 'right' });

      // Transaction & Product Details Table
      autoTable(doc, {
        startY: 90,
        head: [['Transaction Details', 'Value', 'Product & FX Details', 'Value']],
        body: [
          [
            'Trade Type',
            input.tradeType.toUpperCase(),
            'Product Name',
            input.info.productName || '—',
          ],
          [
            'Reference Number',
            input.info.referenceNumber || '—',
            'Product Grade',
            input.info.productGrade || '—',
          ],
          [
            'Transaction Date',
            input.info.transactionDate || '—',
            'Quantity',
            `${input.info.quantity || '0'} ${input.info.unit}`,
          ],
          [
            input.tradeType === 'export' ? 'Buyer Name' : 'Seller Name',
            input.info.partyName || '—',
            'Currency & Mode',
            `${curr} (${input.info.rateMode === 'manual' ? 'Manual Bank/TT' : 'Indicative Reference'})`,
          ],
          [
            input.tradeType === 'export' ? 'Destination' : 'Origin',
            input.info.country || '—',
            'Exchange Rate',
            output.exchangeRateUsed
              ? `1 ${curr} = ${output.exchangeRateUsed} INR`
              : 'Unavailable',
          ],
        ],
        headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
        styles: { fontSize: 8.5, cellPadding: 5 },
      });

      const afterMetaY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 220;

      // Expense Breakdown Table
      autoTable(doc, {
        startY: afterMetaY + 16,
        head: [
          [
            'Expense / Cost Component',
            'Entered Amount',
            `Converted (${curr})`,
            'Equivalent (INR)',
          ],
        ],
        body: output.breakdown.map((row) => [
          row.label,
          `${formatTradeAmount(row.originalAmount, row.originalCurrency)} ${row.originalCurrency}`,
          `${formatTradeAmount(row.amountInTxn, curr)} ${curr}`,
          `INR ${formatTradeAmount(row.amountInInr, 'INR')}`,
        ]),
        headStyles: { fillColor: [16, 24, 39], textColor: [255, 255, 255] },
        styles: { fontSize: 8.5, cellPadding: 5 },
      });

      const afterExpensesY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 440;

      // Profit Analysis & Final Summary
      autoTable(doc, {
        startY: afterExpensesY + 16,
        head: [['Financial Summary & Profit Analysis', `Amount (${curr})`, 'Amount (INR)']],
        body: [
          [
            'Total Investment / Cost',
            `${formatTradeAmount(output.totalInvestmentTxn, curr)} ${curr}`,
            `INR ${formatTradeAmount(output.totalInvestmentInr, 'INR')}`,
          ],
          [
            'Total Revenue',
            `${formatTradeAmount(output.totalRevenueTxn, curr)} ${curr}`,
            `INR ${formatTradeAmount(output.totalRevenueInr, 'INR')}`,
          ],
          [
            'Total Expenses',
            `${formatTradeAmount(output.totalExpensesTxn, curr)} ${curr}`,
            '—',
          ],
          [
            'Gross Profit',
            `${formatTradeAmount(output.grossProfitTxn, curr)} ${curr}`,
            '—',
          ],
          [
            'Net Profit',
            `${formatTradeAmount(output.netProfitTxn, curr)} ${curr}`,
            `INR ${formatTradeAmount(output.netProfitInr, 'INR')}`,
          ],
          ['Profit Margin (%)', `${output.profitMarginPercent}%`, '—'],
          ['Return on Investment (ROI)', `${output.roiPercent}%`, '—'],
          [
            `Cost Per ${input.info.unit}`,
            `${formatTradeAmount(output.costPerUnitTxn, curr)} ${curr}`,
            `INR ${formatTradeAmount(output.costPerUnitInr, 'INR')}`,
          ],
        ],
        headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
        styles: { fontSize: 8.5, cellPadding: 5 },
      });

      doc.save(`GLOBAL_CALC_Trade_${refSlug}.pdf`);
    } finally {
      setExportingType(null);
    }
  };

  const handleDownloadExcel = async () => {
    setExportingType('excel');
    try {
      const { refSlug, generatedAt } = getExportMeta();
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'GLOBAL CALC';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Trade Report');
      sheet.columns = [
        { width: 34 },
        { width: 22 },
        { width: 24 },
        { width: 24 },
      ];

      // Title Row
      const titleRow = sheet.addRow(['GLOBAL CALC — International Trade Financial Report']);
      titleRow.font = { bold: true, size: 14, color: { argb: 'FFD6B875' } };
      titleRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF101827' },
      };
      sheet.mergeCells('A1:D1');

      sheet.addRow(['Tagline', 'Calculate Beyond Borders.', 'Generated At', generatedAt]);
      sheet.addRow([]);

      // Transaction Info
      const sec1 = sheet.addRow(['TRANSACTION & PRODUCT DETAILS']);
      sec1.font = { bold: true, color: { argb: 'FF101827' } };
      sheet.addRow(['Trade Type', input.tradeType.toUpperCase(), 'Reference Number', input.info.referenceNumber || '—']);
      sheet.addRow(['Transaction Date', input.info.transactionDate || '—', input.tradeType === 'export' ? 'Buyer Name' : 'Seller Name', input.info.partyName || '—']);
      sheet.addRow([input.tradeType === 'export' ? 'Destination Country' : 'Origin Country', input.info.country || '—', 'Product Name', input.info.productName || '—']);
      sheet.addRow(['Product Grade', input.info.productGrade || '—', 'Quantity', `${input.info.quantity || '0'} ${input.info.unit}`]);
      sheet.addRow(['Transaction Currency', curr, 'Exchange Rate (to INR)', output.exchangeRateUsed || 'Unavailable']);
      sheet.addRow(['Rate Mode', input.info.rateMode === 'manual' ? 'Manual Custom Rate' : 'Automatic Indicative Reference', '', '']);
      sheet.addRow([]);

      // Expense Breakdown
      const expHeader = sheet.addRow([
        'Expense / Cost Component',
        'Original Amount',
        `Converted (${curr})`,
        'Equivalent (INR)',
      ]);
      expHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      expHeader.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF192536' },
      };

      output.breakdown.forEach((row) => {
        sheet.addRow([
          row.label,
          `${row.originalAmount} ${row.originalCurrency}`,
          row.amountInTxn,
          row.amountInInr,
        ]);
      });

      sheet.addRow([]);

      // Profit Analysis & Summary
      const sumHeader = sheet.addRow(['FINAL FINANCIAL SUMMARY & PROFIT ANALYSIS', `Value (${curr})`, 'Value (INR)', 'Notes']);
      sumHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      sumHeader.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF10B981' },
      };

      sheet.addRow(['Total Investment / Cost', output.totalInvestmentTxn, output.totalInvestmentInr, '']);
      sheet.addRow(['Total Revenue', output.totalRevenueTxn, output.totalRevenueInr, '']);
      sheet.addRow(['Total Expenses', output.totalExpensesTxn, '', '']);
      sheet.addRow(['Gross Profit', output.grossProfitTxn, '', '']);
      sheet.addRow(['Net Profit', output.netProfitTxn, output.netProfitInr, '']);
      sheet.addRow(['Profit Margin %', `${output.profitMarginPercent}%`, '', '']);
      sheet.addRow(['ROI %', `${output.roiPercent}%`, '', '']);
      sheet.addRow([`Cost Per ${input.info.unit}`, output.costPerUnitTxn, output.costPerUnitInr, '']);
      if (output.costPerKgTxn !== null) {
        sheet.addRow(['Cost Per KG', output.costPerKgTxn, output.costPerKgInr || '', '']);
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `GLOBAL_CALC_Trade_${refSlug}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="primary"
        size="sm"
        isLoading={exportingType === 'pdf'}
        onClick={handleDownloadPDF}
        icon={<FileText className="w-4 h-4 text-[#D6B875]" />}
      >
        Download PDF
      </Button>

      <Button
        type="button"
        variant="emerald"
        size="sm"
        isLoading={exportingType === 'excel'}
        onClick={handleDownloadExcel}
        icon={<FileSpreadsheet className="w-4 h-4" />}
      >
        Download Excel
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => window.print()}
        icon={<Printer className="w-4 h-4" />}
      >
        Print Summary
      </Button>
    </div>
  );
};
