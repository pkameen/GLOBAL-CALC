import { evaluateExpression } from '../features/calculator/calculatorEngine';
import type {
  TradeCalculationParams,
  TradeCalculationResult,
  ExportCostingParams,
  ExportCostingResult,
  LoanParams,
  LoanResult,
  CompoundInterestParams,
  CompoundInterestResult,
  MarginParams,
  MarginResult,
  UnitOption
} from '../types';

/**
 * Standard & Scientific Calculator evaluation helper
 */
export function evaluateMathExpression(expr: string): string {
  const result = evaluateExpression(expr);
  return result.success ? result.result : 'Error';
}

/**
 * International Trade Calculation (Incoterms & Landed Cost)
 */
export function calculateTradeCost(params: TradeCalculationParams): TradeCalculationResult {
  const exw = Number(params.exwPrice) || 0;
  const inlandOrigin = Number(params.inlandFreight) || 0;
  const customsOrigin = Number(params.customsClearanceOrigin) || 0;
  const portOrigin = Number(params.portHandlingOrigin) || 0;

  // FOB = EXW + inland freight + origin port/customs
  const fobValue = exw + inlandOrigin + customsOrigin + portOrigin;

  // CFR = FOB + ocean/air freight
  const freight = Number(params.oceanAirFreight) || 0;
  const cfrValue = fobValue + freight;

  // CIF = CFR + marine insurance
  const insurance = Number(params.marineInsurance) || 0;
  const cifValue = cfrValue + insurance;

  // Customs duty calculated on CIF value
  const dutyPercent = Number(params.customsDutyPercent) || 0;
  const dutyAmount = (cifValue * dutyPercent) / 100;

  // Destination port handling + local delivery
  const destPort = Number(params.portHandlingDest) || 0;
  const destDelivery = Number(params.destinationDelivery) || 0;

  // Landed Cost (DDP)
  const totalLandedCost = cifValue + dutyAmount + destPort + destDelivery;

  const breakdown = [
    { label: 'Ex-Works (EXW)', amount: exw },
    { label: 'Origin Transport & Clearance', amount: inlandOrigin + customsOrigin + portOrigin },
    { label: 'Free on Board (FOB)', amount: fobValue },
    { label: 'International Freight', amount: freight },
    { label: 'Cost and Freight (CFR)', amount: cfrValue },
    { label: 'Marine Insurance', amount: insurance },
    { label: 'Cost, Insurance & Freight (CIF)', amount: cifValue },
    { label: 'Customs Duty & Tariffs', amount: dutyAmount },
    { label: 'Destination Clearance & Delivery', amount: destPort + destDelivery },
    { label: 'Delivered Duty Paid (Total Landed Cost)', amount: totalLandedCost }
  ];

  return {
    fobValue,
    cfrValue,
    cifValue,
    dutyAmount,
    totalLandedCost,
    breakdown
  };
}

/**
 * Export Costing & FOB Pricing
 */
export function calculateExportCosting(params: ExportCostingParams): ExportCostingResult {
  const units = Math.max(1, Number(params.units) || 1);
  const rawMaterial = Number(params.rawMaterialCost) || 0;
  const labor = Number(params.laborCost) || 0;
  const packaging = Number(params.packagingCost) || 0;
  const overhead = Number(params.overheadCost) || 0;

  const totalProductionCost = rawMaterial + labor + packaging + overhead;
  const unitProductionCost = totalProductionCost / units;

  const domesticTransport = Number(params.domesticTransport) || 0;
  const docBankCharges = Number(params.documentationBankCharges) || 0;
  const totalDomesticCost = domesticTransport + docBankCharges;

  const baseCost = totalProductionCost + totalDomesticCost;
  const profitMarginPercent = Number(params.profitMarginPercent) || 0;
  const profitAmount = (baseCost * profitMarginPercent) / 100;

  const exportDutyPercent = Number(params.exportDutyPercent) || 0;
  const exportDutyAmount = ((baseCost + profitAmount) * exportDutyPercent) / 100;

  const totalFobPrice = baseCost + profitAmount + exportDutyAmount;
  const fobPricePerUnit = totalFobPrice / units;

  return {
    totalProductionCost,
    totalDomesticCost,
    unitProductionCost,
    profitAmount,
    exportDutyAmount,
    totalFobPrice,
    fobPricePerUnit
  };
}

/**
 * Unit Conversion calculation
 */
export function convertUnitValue(
  value: number,
  fromUnit: UnitOption,
  toUnit: UnitOption
): number {
  if (fromUnit.id === toUnit.id) return value;

  // Temperature special case
  if (fromUnit.id === 'celsius' && toUnit.id === 'fahrenheit') {
    return (value * 9) / 5 + 32;
  }
  if (fromUnit.id === 'fahrenheit' && toUnit.id === 'celsius') {
    return ((value - 32) * 5) / 9;
  }
  if (fromUnit.id === 'celsius' && toUnit.id === 'kelvin') {
    return value + 273.15;
  }
  if (fromUnit.id === 'kelvin' && toUnit.id === 'celsius') {
    return value - 273.15;
  }
  if (fromUnit.id === 'fahrenheit' && toUnit.id === 'kelvin') {
    return ((value - 32) * 5) / 9 + 273.15;
  }
  if (fromUnit.id === 'kelvin' && toUnit.id === 'fahrenheit') {
    return ((value - 273.15) * 9) / 5 + 32;
  }

  // Linear conversion via base ratio
  const inBase = value * fromUnit.ratio;
  return inBase / toUnit.ratio;
}

/**
 * Finance: Loan / EMI Calculation
 */
export function calculateLoan(params: LoanParams): LoanResult {
  const P = Number(params.principal) || 0;
  const annualRate = Number(params.annualInterestRate) || 0;
  const N = Math.max(1, Number(params.tenureMonths) || 1);

  if (P <= 0) {
    return { monthlyEmi: 0, totalInterest: 0, totalPayment: 0 };
  }

  if (annualRate <= 0) {
    const monthlyEmi = P / N;
    return { monthlyEmi, totalInterest: 0, totalPayment: P };
  }

  const r = annualRate / (12 * 100);
  const emi = (P * r * Math.pow(1 + r, N)) / (Math.pow(1 + r, N) - 1);
  const totalPayment = emi * N;
  const totalInterest = totalPayment - P;

  return {
    monthlyEmi: emi,
    totalInterest,
    totalPayment
  };
}

/**
 * Finance: Compound Interest & Investment Growth
 */
export function calculateCompoundInterest(params: CompoundInterestParams): CompoundInterestResult {
  const P = Number(params.principal) || 0;
  const annualRate = (Number(params.annualRate) || 0) / 100;
  const years = Number(params.years) || 0;
  const n = Math.max(1, Number(params.compoundFrequency) || 1);
  const monthlyContribution = Number(params.monthlyContribution) || 0;

  const totalPeriods = n * years;
  const ratePerPeriod = annualRate / n;

  // Principal growth: P * (1 + r/n)^(nt)
  let futureValue = P * Math.pow(1 + ratePerPeriod, totalPeriods);

  // Future value of monthly annuity: PMT * (((1 + r/m)^(mt) - 1) / (r/m))
  let totalContributions = P;
  if (monthlyContribution > 0 && years > 0) {
    const rMonthly = annualRate / 12;
    const totalMonths = years * 12;
    if (rMonthly > 0) {
      const annuityFV = monthlyContribution * ((Math.pow(1 + rMonthly, totalMonths) - 1) / rMonthly);
      futureValue += annuityFV;
    } else {
      futureValue += monthlyContribution * totalMonths;
    }
    totalContributions += monthlyContribution * totalMonths;
  }

  const totalInterestEarned = Math.max(0, futureValue - totalContributions);

  return {
    futureValue,
    totalContributions,
    totalInterestEarned
  };
}

/**
 * Finance: Profit Margin & Markup
 */
export function calculateMargin(params: MarginParams): MarginResult {
  const cost = Number(params.costPrice) || 0;
  let sellingPrice = Number(params.sellingPrice) || 0;
  let markup = Number(params.markupPercent) || 0;
  let margin = Number(params.marginPercent) || 0;

  if (markup > 0 && cost > 0) {
    sellingPrice = cost * (1 + markup / 100);
    const profit = sellingPrice - cost;
    margin = (profit / sellingPrice) * 100;
    return {
      costPrice: cost,
      sellingPrice,
      profit,
      marginPercent: margin,
      markupPercent: markup
    };
  }

  if (margin > 0 && cost > 0 && margin < 100) {
    sellingPrice = cost / (1 - margin / 100);
    const profit = sellingPrice - cost;
    markup = (profit / cost) * 100;
    return {
      costPrice: cost,
      sellingPrice,
      profit,
      marginPercent: margin,
      markupPercent: markup
    };
  }

  if (sellingPrice > 0 && cost > 0) {
    const profit = sellingPrice - cost;
    margin = (profit / sellingPrice) * 100;
    markup = (profit / cost) * 100;
    return {
      costPrice: cost,
      sellingPrice,
      profit,
      marginPercent: margin,
      markupPercent: markup
    };
  }

  return {
    costPrice: cost,
    sellingPrice,
    profit: 0,
    marginPercent: 0,
    markupPercent: 0
  };
}
