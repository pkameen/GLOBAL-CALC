import { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { FileText, FileSpreadsheet, Printer } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { formatTradeAmount } from '../trade/tradeCalculations';
import type { ExportCostingResult, ExportCostingSheetInput } from './exportCostingTypes';

interface ExportCostingReportProps {
  input: ExportCostingSheetInput;
  result: ExportCostingResult;
}

export const ExportCostingReport = ({
  input,
  result,
}: ExportCostingReportProps) => {
  const [exportingType, setExportingType] = useState<'pdf' | 'excel' | null>(
    null
  );

  const baseCurr = input.header.baseCurrency.toUpperCase() || 'INR';
  const invoiceCurr = input.header.invoiceCurrency.toUpperCase() || 'USD';

  const getExportMeta = () => {
    const now = new Date();
    const refSlug =
      input.header.referenceNumber.trim().replace(/[^a-zA-Z0-9_-]/g, '_') ||
      `Costing_${now.getTime()}`;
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

      // Header Banner
      doc.setFillColor(16, 24, 39);
      doc.rect(0, 0, pageWidth, 72, 'F');
      doc.setTextColor(214, 184, 117);
      doc.setFontSize(18);
      doc.text('GLOBAL CALC', 40, 32);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('Calculate Beyond Borders. • Export Costing Sheet Report', 40, 50);
      doc.setFontSize(9);
      doc.text(`Generated: ${generatedAt}`, pageWidth - 40, 50, {
        align: 'right',
      });

      // Consignment & FX Details
      autoTable(doc, {
        startY: 88,
        head: [['Export Details', 'Value', 'Weights & FX Conversion', 'Value']],
        body: [
          [
            'Reference Number',
            input.header.referenceNumber || '—',
            'Quantity',
            `${result.totalQuantity} ${input.header.unit}`,
          ],
          [
            'Costing Date',
            input.header.costingDate || '—',
            'Net / Gross Weight',
            `${result.totalNetWeightKg} KG / ${result.totalGrossWeightKg} KG`,
          ],
          [
            'Exporter Name',
            input.header.exporterName || '—',
            'Packages',
            result.numberOfPackages || '0',
          ],
          [
            'Buyer Name',
            input.header.buyerName || '—',
            'Currencies',
            `${baseCurr} (Base) / ${invoiceCurr} (Invoice)`,
          ],
          [
            'Destination Country',
            input.header.destinationCountry || '—',
            'Exchange Rate',
            result.exchangeRateUsed
              ? `1 ${invoiceCurr} = ${result.exchangeRateUsed} ${baseCurr} (${input.header.rateMode})`
              : 'Unavailable',
          ],
        ],
        headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
        styles: { fontSize: 8.5, cellPadding: 4.5 },
      });

      const afterHeaderY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 210;

      // Products Table
      autoTable(doc, {
        startY: afterHeaderY + 14,
        head: [
          [
            'Product Name',
            'Grade',
            'Qty & Unit',
            `Purchase / Unit (${baseCurr})`,
            `Total Purchase (${baseCurr})`,
            `Target Sell / Unit (${invoiceCurr})`,
          ],
        ],
        body: result.productsLines.map((p) => [
          p.productName || input.header.productName || '—',
          p.grade || input.header.productGrade || '—',
          `${p.quantity || '0'} ${p.unit}`,
          formatTradeAmount(p.purchasePricePerUnit || '0', baseCurr),
          formatTradeAmount(p.totalPurchaseValueBase, baseCurr),
          formatTradeAmount(p.sellingPricePerUnit || '0', invoiceCurr),
        ]),
        headStyles: { fillColor: [16, 24, 39], textColor: [255, 255, 255] },
        styles: { fontSize: 8, cellPadding: 4 },
      });

      const afterProductsY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 320;

      // Category Expense Breakdown
      autoTable(doc, {
        startY: afterProductsY + 14,
        head: [
          [
            'Expense Category',
            `Total (${baseCurr})`,
            `Equivalent (${invoiceCurr})`,
          ],
        ],
        body: result.categorySummaries.map((cat) => [
          cat.title,
          `${formatTradeAmount(cat.totalBase, baseCurr)} ${baseCurr}`,
          `${formatTradeAmount(cat.totalInvoice, invoiceCurr)} ${invoiceCurr}`,
        ]),
        headStyles: { fillColor: [25, 37, 54], textColor: [214, 184, 117] },
        styles: { fontSize: 8.5, cellPadding: 4.5 },
      });

      const afterCatY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
          ?.finalY || 480;

      // Final Financial Summary
      autoTable(doc, {
        startY: afterCatY + 14,
        head: [
          [
            'Pricing & Profitability Summary',
            `Value (${baseCurr})`,
            `Value (${invoiceCurr})`,
          ],
        ],
        body: [
          [
            'Total Product Purchase Cost',
            `${formatTradeAmount(result.totalProductPurchaseCostBase, baseCurr)} ${baseCurr}`,
            '—',
          ],
          [
            'Total Export Expenses (B–G)',
            `${formatTradeAmount(result.totalExportExpensesBase, baseCurr)} ${baseCurr}`,
            '—',
          ],
          [
            'Total Export Cost',
            `${formatTradeAmount(result.totalExportCostBase, baseCurr)} ${baseCurr}`,
            `${formatTradeAmount(result.totalExportCostInvoice, invoiceCurr)} ${invoiceCurr}`,
          ],
          [
            'Cost Per KG',
            result.costPerKgBase !== null
              ? `${formatTradeAmount(result.costPerKgBase, baseCurr)} ${baseCurr}`
              : 'N/A',
            result.costPerKgInvoice !== null
              ? `${formatTradeAmount(result.costPerKgInvoice, invoiceCurr)} ${invoiceCurr}`
              : 'N/A',
          ],
          [
            'Selling Price Per KG',
            result.sellingPricePerKgBase !== null
              ? `${formatTradeAmount(result.sellingPricePerKgBase, baseCurr)} ${baseCurr}`
              : 'N/A',
            result.sellingPricePerKgInvoice !== null
              ? `${formatTradeAmount(result.sellingPricePerKgInvoice, invoiceCurr)} ${invoiceCurr}`
              : 'N/A',
          ],
          [
            'Total Selling Value (Invoice)',
            `${formatTradeAmount(result.totalSellingValueBase, baseCurr)} ${baseCurr}`,
            `${formatTradeAmount(result.totalSellingValueInvoice, invoiceCurr)} ${invoiceCurr}`,
          ],
          [
            'Expected Net Profit',
            `${formatTradeAmount(result.netProfitBase, baseCurr)} ${baseCurr}`,
            `${formatTradeAmount(result.netProfitInvoice, invoiceCurr)} ${invoiceCurr}`,
          ],
          ['Net Profit Margin %', `${result.profitMarginPercent}%`, `ROI: ${result.roiPercent}%`],
        ],
        headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
        styles: { fontSize: 8.5, cellPadding: 4.5 },
      });

      doc.save(`GLOBAL_CALC_Export_Costing_${refSlug}.pdf`);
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

      const sheet = workbook.addWorksheet('Export Costing');
      sheet.columns = [
        { width: 34 },
        { width: 22 },
        { width: 22 },
        { width: 22 },
        { width: 22 },
        { width: 22 },
      ];

      const titleRow = sheet.addRow([
        'GLOBAL CALC — Export Costing & Quotation Report',
      ]);
      titleRow.font = { bold: true, size: 14, color: { argb: 'FFD6B875' } };
      titleRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF101827' },
      };
      sheet.mergeCells('A1:F1');

      sheet.addRow([
        'Tagline',
        'Calculate Beyond Borders.',
        'Generated',
        generatedAt,
      ]);
      sheet.addRow([]);

      // Export Details
      const hdrSec = sheet.addRow(['EXPORT CONSIGNMENT & CURRENCY DETAILS']);
      hdrSec.font = { bold: true };
      sheet.addRow([
        'Reference Number',
        input.header.referenceNumber || '—',
        'Costing Date',
        input.header.costingDate || '—',
      ]);
      sheet.addRow([
        'Exporter Name',
        input.header.exporterName || '—',
        'Buyer Name',
        input.header.buyerName || '—',
      ]);
      sheet.addRow([
        'Destination Country',
        input.header.destinationCountry || '—',
        'Quantity',
        `${result.totalQuantity} ${input.header.unit}`,
      ]);
      sheet.addRow([
        'Net Weight (KG)',
        result.totalNetWeightKg,
        'Gross Weight (KG)',
        result.totalGrossWeightKg,
      ]);
      sheet.addRow([
        'Base Costing Currency',
        baseCurr,
        'Invoice Currency',
        invoiceCurr,
      ]);
      sheet.addRow([
        'Exchange Rate Mode',
        input.header.rateMode,
        'Exchange Rate',
        result.exchangeRateUsed
          ? `1 ${invoiceCurr} = ${result.exchangeRateUsed} ${baseCurr}`
          : 'Unavailable',
      ]);
      sheet.addRow([]);

      // Product Table
      const prodHdr = sheet.addRow([
        'Product Name',
        'Grade',
        'Quantity',
        'Unit',
        `Purchase/Unit (${baseCurr})`,
        `Total Purchase (${baseCurr})`,
      ]);
      prodHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      prodHdr.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF192536' },
      };
      result.productsLines.forEach((p) => {
        sheet.addRow([
          p.productName || input.header.productName || '—',
          p.grade || input.header.productGrade || '—',
          p.quantity || '0',
          p.unit,
          p.purchasePricePerUnit || '0',
          p.totalPurchaseValueBase,
        ]);
      });
      sheet.addRow([]);

      // Expense Breakdown
      const expHdr = sheet.addRow([
        'Category / Expense Line',
        'Original Amount',
        'Original Currency',
        `Amount (${baseCurr})`,
        `Amount (${invoiceCurr})`,
        'Notes',
      ]);
      expHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      expHdr.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF101827' },
      };

      result.categorySummaries.forEach((cat) => {
        const catRow = sheet.addRow([
          cat.title,
          '',
          '',
          cat.totalBase,
          cat.totalInvoice,
          'Category Subtotal',
        ]);
        catRow.font = { bold: true };
        cat.items.forEach((item) => {
          sheet.addRow([
            `  • ${item.label}`,
            item.originalAmount,
            item.originalCurrency,
            item.amountBase,
            item.amountInvoice,
            item.notes || '',
          ]);
        });
      });
      sheet.addRow([]);

      // Final Summary
      const sumHdr = sheet.addRow([
        'FINAL PRICING & PROFIT SUMMARY',
        `Value (${baseCurr})`,
        `Value (${invoiceCurr})`,
      ]);
      sumHdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      sumHdr.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF10B981' },
      };
      sheet.addRow([
        'Total Export Cost',
        result.totalExportCostBase,
        result.totalExportCostInvoice,
      ]);
      sheet.addRow([
        'Cost Per KG',
        result.costPerKgBase ?? 'N/A',
        result.costPerKgInvoice ?? 'N/A',
      ]);
      sheet.addRow([
        'Selling Price Per KG',
        result.sellingPricePerKgBase ?? 'N/A',
        result.sellingPricePerKgInvoice ?? 'N/A',
      ]);
      sheet.addRow([
        'Total Invoice Value',
        result.totalSellingValueBase,
        result.totalSellingValueInvoice,
      ]);
      sheet.addRow([
        'Expected Net Profit',
        result.netProfitBase,
        result.netProfitInvoice,
      ]);
      sheet.addRow(['Profit Margin %', `${result.profitMarginPercent}%`, '']);
      sheet.addRow(['ROI %', `${result.roiPercent}%`, '']);

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `GLOBAL_CALC_Export_Costing_${refSlug}.xlsx`;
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
        Export Costing PDF
      </Button>

      <Button
        type="button"
        variant="emerald"
        size="sm"
        isLoading={exportingType === 'excel'}
        onClick={handleDownloadExcel}
        icon={<FileSpreadsheet className="w-4 h-4" />}
      >
        Export Costing Excel
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => window.print()}
        icon={<Printer className="w-4 h-4" />}
      >
        Print Costing Sheet
      </Button>
    </div>
  );
};
