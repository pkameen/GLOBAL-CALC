import { useState, useMemo } from 'react';
import Decimal from 'decimal.js';
import { Package, Scale, Calculator } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { getUnitById, getUnitsByCategory } from './unitDefinitions';
import {
  convertMeasurement,
  formatConverterDecimal,
  sanitizeUnsignedDecimalInput,
} from './unitConversionEngine';

type BusinessToolTab = 'bulk_packaging' | 'pricing';

export const BusinessMeasurementTools = () => {
  const [activeTab, setActiveTab] = useState<BusinessToolTab>('bulk_packaging');

  // Bulk Weight / Package Weight / Net-Gross Weight / Quantity x Unit Weight
  const [packageCount, setPackageCount] = useState<string>('100');
  const [netWeightPerPkg, setNetWeightPerPkg] = useState<string>('25');
  const [tareWeightPerPkg, setTareWeightPerPkg] = useState<string>('0.5');
  const [weightUnitId, setWeightUnitId] = useState<string>('kg');

  // Price Per KG / Price Per Metric Ton Calculator
  const [lotAmount, setLotAmount] = useState<string>('2500');
  const [lotUnitId, setLotUnitId] = useState<string>('kg');
  const [totalLotValue, setTotalLotValue] = useState<string>('5000');

  const weightUnits = useMemo(
    () =>
      getUnitsByCategory('weight').filter((u) =>
        ['kg', 'g', 't', 'q', 'lb', 'oz'].includes(u.id)
      ),
    []
  );

  const bulkMetrics = useMemo(() => {
    const selectedUnit = getUnitById(weightUnitId) || getUnitById('kg')!;
    const kgUnit = getUnitById('kg')!;
    const mtUnit = getUnitById('t')!;
    const gUnit = getUnitById('g')!;
    const qUnit = getUnitById('q')!;
    const lbUnit = getUnitById('lb')!;

    try {
      const countDec = new Decimal(packageCount || '0');
      const netEachDec = new Decimal(netWeightPerPkg || '0');
      const tareEachDec = new Decimal(tareWeightPerPkg || '0');

      const totalNetRaw = countDec.times(netEachDec);
      const totalTareRaw = countDec.times(tareEachDec);
      const totalGrossRaw = totalNetRaw.plus(totalTareRaw);

      const netKgRes = convertMeasurement(totalNetRaw.toString(), selectedUnit, kgUnit);
      const netMtRes = convertMeasurement(totalNetRaw.toString(), selectedUnit, mtUnit);
      const netGRes = convertMeasurement(totalNetRaw.toString(), selectedUnit, gUnit);
      const netQRes = convertMeasurement(totalNetRaw.toString(), selectedUnit, qUnit);
      const netLbRes = convertMeasurement(totalNetRaw.toString(), selectedUnit, lbUnit);

      const grossKgRes = convertMeasurement(totalGrossRaw.toString(), selectedUnit, kgUnit);
      const grossMtRes = convertMeasurement(totalGrossRaw.toString(), selectedUnit, mtUnit);
      const tareKgRes = convertMeasurement(totalTareRaw.toString(), selectedUnit, kgUnit);

      return {
        netKg: netKgRes.formattedOutput,
        netMt: netMtRes.formattedOutput,
        netG: netGRes.formattedOutput,
        netQ: netQRes.formattedOutput,
        netLb: netLbRes.formattedOutput,
        grossKg: grossKgRes.formattedOutput,
        grossMt: grossMtRes.formattedOutput,
        tareKg: tareKgRes.formattedOutput,
        selectedSymbol: selectedUnit.symbol,
        totalNetSelected: formatConverterDecimal(totalNetRaw, 4),
        totalGrossSelected: formatConverterDecimal(totalGrossRaw, 4),
      };
    } catch {
      return null;
    }
  }, [netWeightPerPkg, packageCount, tareWeightPerPkg, weightUnitId]);

  const pricingMetrics = useMemo(() => {
    const selectedUnit = getUnitById(lotUnitId) || getUnitById('kg')!;
    const kgUnit = getUnitById('kg')!;
    const mtUnit = getUnitById('t')!;
    const qUnit = getUnitById('q')!;
    const lbUnit = getUnitById('lb')!;

    try {
      const totalValDec = new Decimal(totalLotValue || '0');
      const kgConv = convertMeasurement(lotAmount || '0', selectedUnit, kgUnit);
      const mtConv = convertMeasurement(lotAmount || '0', selectedUnit, mtUnit);
      const qConv = convertMeasurement(lotAmount || '0', selectedUnit, qUnit);
      const lbConv = convertMeasurement(lotAmount || '0', selectedUnit, lbUnit);

      const kgQty = new Decimal(kgConv.outputValue || '0');
      const mtQty = new Decimal(mtConv.outputValue || '0');
      const qQty = new Decimal(qConv.outputValue || '0');
      const lbQty = new Decimal(lbConv.outputValue || '0');

      const hasPositive = kgQty.greaterThan(0);

      return {
        valid: hasPositive,
        pricePerKg: hasPositive
          ? formatConverterDecimal(totalValDec.dividedBy(kgQty), 4)
          : '0',
        pricePerMt:
          hasPositive && mtQty.greaterThan(0)
            ? formatConverterDecimal(totalValDec.dividedBy(mtQty), 2)
            : '0',
        pricePerQuintal:
          hasPositive && qQty.greaterThan(0)
            ? formatConverterDecimal(totalValDec.dividedBy(qQty), 2)
            : '0',
        pricePerLb:
          hasPositive && lbQty.greaterThan(0)
            ? formatConverterDecimal(totalValDec.dividedBy(lbQty), 4)
            : '0',
        totalKg: kgConv.formattedOutput,
        totalMt: mtConv.formattedOutput,
      };
    } catch {
      return null;
    }
  }, [lotAmount, lotUnitId, totalLotValue]);

  const inputClass =
    'w-full px-3 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold font-mono text-[#101827] focus:outline-none';

  return (
    <Card
      title="Business Measurement Tools"
      subtitle="Bulk weight, package tare/net/gross calculators, and per-KG / per-Metric-Ton unit pricing"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 text-[10px] font-bold uppercase">
          <Package className="w-3 h-3" />
          Trade & Export
        </span>
      }
      action={
        <div className="inline-flex rounded-xl bg-[#F5F7FA] p-1 border border-[#E5E9F0]">
          <button
            type="button"
            onClick={() => setActiveTab('bulk_packaging')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              activeTab === 'bulk_packaging'
                ? 'bg-[#101827] text-white'
                : 'text-[#5A6A80] hover:text-[#101827]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Bulk & Package Weight</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pricing')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              activeTab === 'pricing'
                ? 'bg-[#101827] text-white'
                : 'text-[#5A6A80] hover:text-[#101827]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Price Per KG / MT</span>
          </button>
        </div>
      }
    >
      {activeTab === 'bulk_packaging' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label
                htmlFor="biz-pkg-count"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Number of Bags / Packages
              </label>
              <input
                id="biz-pkg-count"
                type="text"
                inputMode="decimal"
                value={packageCount}
                onChange={(e) =>
                  setPackageCount(sanitizeUnsignedDecimalInput(e.target.value))
                }
                placeholder="e.g. 100"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="biz-net-per-pkg"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Net Weight Per Bag / Unit
              </label>
              <input
                id="biz-net-per-pkg"
                type="text"
                inputMode="decimal"
                value={netWeightPerPkg}
                onChange={(e) =>
                  setNetWeightPerPkg(sanitizeUnsignedDecimalInput(e.target.value))
                }
                placeholder="e.g. 25"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="biz-tare-per-pkg"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Packaging / Tare Weight Each
              </label>
              <input
                id="biz-tare-per-pkg"
                type="text"
                inputMode="decimal"
                value={tareWeightPerPkg}
                onChange={(e) =>
                  setTareWeightPerPkg(sanitizeUnsignedDecimalInput(e.target.value))
                }
                placeholder="e.g. 0.5"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="biz-weight-unit"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Input Weight Unit
              </label>
              <select
                id="biz-weight-unit"
                value={weightUnitId}
                onChange={(e) => setWeightUnitId(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs sm:text-sm font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
              >
                {weightUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {bulkMetrics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#101827] text-white">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Total Net Weight
                </span>
                <p className="text-xl font-extrabold font-mono text-[#D6B875] mt-1">
                  {bulkMetrics.netKg} kg
                </p>
                <span className="text-[11px] font-mono text-[#CBD5E1] block mt-0.5">
                  {bulkMetrics.netMt} MT • {bulkMetrics.netG} g
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Total Gross Weight
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {bulkMetrics.grossKg} kg
                </p>
                <span className="text-[11px] font-mono text-[#5A6A80] block mt-0.5">
                  {bulkMetrics.grossMt} MT (incl. {bulkMetrics.tareKg} kg tare)
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Commodity Quintals
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {bulkMetrics.netQ} q
                </p>
                <span className="text-[11px] font-mono text-[#5A6A80] block mt-0.5">
                  {bulkMetrics.totalNetSelected} {bulkMetrics.selectedSymbol} Net
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Imperial Equivalent
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {bulkMetrics.netLb} lb
                </p>
                <span className="text-[11px] font-mono text-[#5A6A80] block mt-0.5">
                  {bulkMetrics.totalGrossSelected} {bulkMetrics.selectedSymbol} Gross
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="biz-lot-value"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Total Consignment Value
              </label>
              <input
                id="biz-lot-value"
                type="text"
                inputMode="decimal"
                value={totalLotValue}
                onChange={(e) =>
                  setTotalLotValue(sanitizeUnsignedDecimalInput(e.target.value))
                }
                placeholder="e.g. 5000"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="biz-lot-qty"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Total Quantity / Weight
              </label>
              <input
                id="biz-lot-qty"
                type="text"
                inputMode="decimal"
                value={lotAmount}
                onChange={(e) =>
                  setLotAmount(sanitizeUnsignedDecimalInput(e.target.value))
                }
                placeholder="e.g. 2500"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="biz-lot-unit"
                className="block text-xs font-semibold text-[#4B5565] mb-1"
              >
                Quantity Unit
              </label>
              <select
                id="biz-lot-unit"
                value={lotUnitId}
                onChange={(e) => setLotUnitId(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs sm:text-sm font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
              >
                {weightUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {pricingMetrics && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-[#101827] text-white">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Price Per Kilogram (KG)
                </span>
                <p className="text-xl font-extrabold font-mono text-[#D6B875] mt-1">
                  {pricingMetrics.valid ? pricingMetrics.pricePerKg : '—'}
                </p>
                <span className="text-[11px] font-mono text-[#CBD5E1] block mt-0.5">
                  Across {pricingMetrics.totalKg} kg
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Price Per Metric Ton (MT)
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {pricingMetrics.valid ? pricingMetrics.pricePerMt : '—'}
                </p>
                <span className="text-[11px] font-mono text-[#5A6A80] block mt-0.5">
                  Across {pricingMetrics.totalMt} t
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Price Per Quintal (100 kg)
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {pricingMetrics.valid ? pricingMetrics.pricePerQuintal : '—'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
                <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold block">
                  Price Per Pound (lb)
                </span>
                <p className="text-xl font-extrabold font-mono text-[#101827] mt-1">
                  {pricingMetrics.valid ? pricingMetrics.pricePerLb : '—'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
