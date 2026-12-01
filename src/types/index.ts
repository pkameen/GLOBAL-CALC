export type CalculationType = 
  | 'calculator'
  | 'currency'
  | 'trade'
  | 'costing'
  | 'converter'
  | 'finance';

export interface CalculationRecord {
  id: string;
  type: CalculationType;
  title: string;
  input: string;
  result: string;
  details?: Record<string, any>;
  timestamp: number;
}

export interface CurrencyItem {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  country: string;
}

export interface ExchangeRatesData {
  base: string;
  date: string;
  time_last_update_utc?: string;
  rates: Record<string, number>;
}

export interface ConversionResult {
  from: string;
  to: string;
  amount: number;
  rate: number;
  convertedAmount: number;
  timestamp: number;
}

export type Incoterm = 'EXW' | 'FOB' | 'CFR' | 'CIF' | 'DDP';

export interface TradeCalculationParams {
  incoterm: Incoterm;
  exwPrice: number;
  inlandFreight: number;
  customsClearanceOrigin: number;
  portHandlingOrigin: number;
  oceanAirFreight: number;
  marineInsurance: number;
  portHandlingDest: number;
  customsDutyPercent: number;
  destinationDelivery: number;
  currency: string;
}

export interface TradeCalculationResult {
  fobValue: number;
  cfrValue: number;
  cifValue: number;
  dutyAmount: number;
  totalLandedCost: number;
  breakdown: { label: string; amount: number }[];
}

export interface CostingItem {
  id: string;
  category: string;
  name: string;
  amount: number;
}

export interface ExportCostingParams {
  productName: string;
  units: number;
  rawMaterialCost: number;
  laborCost: number;
  packagingCost: number;
  overheadCost: number;
  domesticTransport: number;
  documentationBankCharges: number;
  exportDutyPercent: number;
  profitMarginPercent: number;
  currency: string;
}

export interface ExportCostingResult {
  totalProductionCost: number;
  totalDomesticCost: number;
  unitProductionCost: number;
  profitAmount: number;
  exportDutyAmount: number;
  totalFobPrice: number;
  fobPricePerUnit: number;
}

export type UnitCategory = 
  | 'length' 
  | 'weight' 
  | 'temperature' 
  | 'volume' 
  | 'area' 
  | 'speed' 
  | 'storage';

export interface UnitOption {
  id: string;
  name: string;
  symbol: string;
  ratio: number; // Ratio to base unit
  offset?: number; // E.g., for temperature
}

export interface LoanParams {
  principal: number;
  annualInterestRate: number;
  tenureMonths: number;
}

export interface LoanResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
}

export interface CompoundInterestParams {
  principal: number;
  annualRate: number;
  years: number;
  compoundFrequency: number; // 1 = annually, 12 = monthly, 4 = quarterly
  monthlyContribution: number;
}

export interface CompoundInterestResult {
  futureValue: number;
  totalContributions: number;
  totalInterestEarned: number;
}

export interface MarginParams {
  costPrice: number;
  markupPercent?: number;
  sellingPrice?: number;
  marginPercent?: number;
}

export interface MarginResult {
  costPrice: number;
  sellingPrice: number;
  profit: number;
  marginPercent: number;
  markupPercent: number;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  baseCurrency: string;
  decimals: number;
  autoSaveHistory: boolean;
  soundEnabled: boolean;
}
