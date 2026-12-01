import type {
  CompoundFrequency,
  FinanceCategoryMeta,
  TaxSlabItem,
} from './financeTypes';

export const FINANCE_CATEGORIES: FinanceCategoryMeta[] = [
  {
    id: 'gst',
    label: 'GST Calculator',
    shortLabel: 'GST',
    description: 'Add/Remove GST with CGST, SGST & IGST splits',
    iconName: 'Receipt',
  },
  {
    id: 'profit_loss',
    label: 'Profit & Loss',
    shortLabel: 'P&L',
    description: 'Purchase, sales, expenses, net profit & unit P&L',
    iconName: 'TrendingUp',
  },
  {
    id: 'margin_markup',
    label: 'Margin & Markup',
    shortLabel: 'Margin',
    description: 'True profit margin vs. cost markup pricing',
    iconName: 'Percent',
  },
  {
    id: 'discount',
    label: 'Discount Calculator',
    shortLabel: 'Discount',
    description: 'Percentage, fixed & successive discounts',
    iconName: 'Tag',
  },
  {
    id: 'commission',
    label: 'Commission',
    shortLabel: 'Commission',
    description: 'Percentage, fixed & bonus sales earnings',
    iconName: 'Award',
  },
  {
    id: 'interest',
    label: 'Interest Calculator',
    shortLabel: 'Interest',
    description: 'Simple & compound interest with custom frequency',
    iconName: 'Landmark',
  },
  {
    id: 'loan_emi',
    label: 'Loan EMI',
    shortLabel: 'Loan EMI',
    description: 'Monthly EMI, zero-interest & amortization table',
    iconName: 'CreditCard',
  },
  {
    id: 'tax',
    label: 'Tax Estimator',
    shortLabel: 'Tax',
    description: 'Configurable tax & manual progressive slab modeler',
    iconName: 'FileCheck',
  },
  {
    id: 'break_even',
    label: 'Break-even',
    shortLabel: 'Break-even',
    description: 'Contribution margin, break-even volume & safety',
    iconName: 'Scale',
  },
  {
    id: 'business',
    label: 'Business Finance',
    shortLabel: 'Business',
    description: 'Revenue, expenses, cash flow, ROI & working capital',
    iconName: 'Briefcase',
  },
];

export const GST_STANDARD_RATES = ['0', '0.25', '3', '5', '12', '18', '28'];

export const COMPOUNDING_OPTIONS: {
  value: CompoundFrequency;
  label: string;
}[] = [
  { value: '365', label: 'Daily (365/yr)' },
  { value: '12', label: 'Monthly (12/yr)' },
  { value: '4', label: 'Quarterly (4/yr)' },
  { value: '2', label: 'Half-Yearly (2/yr)' },
  { value: '1', label: 'Yearly (1/yr)' },
];

export interface TaxConfigPreset {
  id: string;
  country: string;
  financialYear: string;
  currency: string;
  sourceNote: string;
  slabs: TaxSlabItem[];
}

/**
 * Separated tax configuration presets for modeling only.
 * Users can edit every slab manually or configure custom tax models.
 */
export const TAX_CONFIG_PRESETS: TaxConfigPreset[] = [
  {
    id: 'custom_manual',
    country: 'Custom / User Configured',
    financialYear: 'User Selected',
    currency: 'INR',
    sourceNote: 'Manual user-defined progressive slabs for estimation only.',
    slabs: [
      { id: 's1', minIncome: '0', maxIncome: '400000', ratePercent: '0' },
      { id: 's2', minIncome: '400000', maxIncome: '800000', ratePercent: '5' },
      { id: 's3', minIncome: '800000', maxIncome: '1200000', ratePercent: '10' },
      { id: 's4', minIncome: '1200000', maxIncome: '', ratePercent: '15' },
    ],
  },
  {
    id: 'in_template',
    country: 'India (Editable Template)',
    financialYear: 'FY 2025-26 / AY 2026-27 (Verify Official Finance Act)',
    currency: 'INR',
    sourceNote:
      'Editable estimator template. Verify current statutory slabs, surcharge, cess, and deductions with the official Income Tax Department before filing.',
    slabs: [
      { id: 'in1', minIncome: '0', maxIncome: '400000', ratePercent: '0' },
      { id: 'in2', minIncome: '400000', maxIncome: '800000', ratePercent: '5' },
      { id: 'in3', minIncome: '800000', maxIncome: '1200000', ratePercent: '10' },
      { id: 'in4', minIncome: '1200000', maxIncome: '1600000', ratePercent: '15' },
      { id: 'in5', minIncome: '1600000', maxIncome: '2000000', ratePercent: '20' },
      { id: 'in6', minIncome: '2000000', maxIncome: '2400000', ratePercent: '25' },
      { id: 'in7', minIncome: '2400000', maxIncome: '', ratePercent: '30' },
    ],
  },
  {
    id: 'us_template',
    country: 'United States (Editable Template)',
    financialYear: 'Tax Year 2025-2026 (Verify IRS Brackets)',
    currency: 'USD',
    sourceNote:
      'Editable estimator template. Verify filing status, standard deduction, and current IRS brackets with official IRS publications.',
    slabs: [
      { id: 'us1', minIncome: '0', maxIncome: '11925', ratePercent: '10' },
      { id: 'us2', minIncome: '11925', maxIncome: '48475', ratePercent: '12' },
      { id: 'us3', minIncome: '48475', maxIncome: '103350', ratePercent: '22' },
      { id: 'us4', minIncome: '103350', maxIncome: '197300', ratePercent: '24' },
      { id: 'us5', minIncome: '197300', maxIncome: '', ratePercent: '32' },
    ],
  },
];
