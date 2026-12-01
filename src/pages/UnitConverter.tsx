import React, { useState, useMemo } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import { Card } from '../components/common/Card';
import { historyService } from '../services/firebaseService';
import { centralHistoryService } from '../features/history';
import { useSettings } from '../features/settings';
import {
  MEASUREMENT_CATEGORIES,
  UnitSelector,
  ConversionResult,
  convertMeasurement,
  conversionHistoryStorage,
  getCategoryById,
  getUnitsByCategory,
  sanitizeSignedDecimalInput,
  type MeasurementCategoryId,
} from '../features/converter';

export const UnitConverter: React.FC = () => {
  const { settings } = useSettings();
  const [categoryId, setCategoryId] = useState<MeasurementCategoryId>(
    () => settings.calculators.converter.defaultCategory || 'weight'
  );
  const [amount, setAmount] = useState<string>('1');
  const [fromUnitId, setFromUnitId] = useState<string>(() => {
    const cat = settings.calculators.converter.defaultCategory || 'weight';
    if (cat === 'weight') {
      if (
        settings.regional.measurementSystem === 'imperial' &&
        settings.calculators.converter.preferredWeightFrom === 'kg'
      ) {
        return 'lb';
      }
      return settings.calculators.converter.preferredWeightFrom || 'kg';
    }
    if (cat === 'length') {
      if (
        settings.regional.measurementSystem === 'imperial' &&
        settings.calculators.converter.preferredLengthFrom === 'm'
      ) {
        return 'ft';
      }
      return settings.calculators.converter.preferredLengthFrom || 'm';
    }
    return getUnitsByCategory(cat)[0]?.id || 'kg';
  });
  const [toUnitId, setToUnitId] = useState<string>(() => {
    const cat = settings.calculators.converter.defaultCategory || 'weight';
    if (cat === 'weight') {
      if (
        settings.regional.measurementSystem === 'imperial' &&
        settings.calculators.converter.preferredWeightTo === 'g'
      ) {
        return 'oz';
      }
      return settings.calculators.converter.preferredWeightTo || 'g';
    }
    if (cat === 'length') {
      if (
        settings.regional.measurementSystem === 'imperial' &&
        settings.calculators.converter.preferredLengthTo === 'cm'
      ) {
        return 'in';
      }
      return settings.calculators.converter.preferredLengthTo || 'cm';
    }
    return getUnitsByCategory(cat)[1]?.id || getUnitsByCategory(cat)[0]?.id || 'g';
  });

  const activeCategory = useMemo(() => getCategoryById(categoryId), [categoryId]);
  const categoryUnits = useMemo(() => getUnitsByCategory(categoryId), [categoryId]);

  const fromUnit = useMemo(
    () => categoryUnits.find((u) => u.id === fromUnitId) || categoryUnits[0],
    [categoryUnits, fromUnitId]
  );

  const toUnit = useMemo(
    () =>
      categoryUnits.find((u) => u.id === toUnitId) ||
      categoryUnits[1] ||
      categoryUnits[0],
    [categoryUnits, toUnitId]
  );

  const conversion = useMemo(
    () => convertMeasurement(amount, fromUnit, toUnit),
    [amount, fromUnit, toUnit]
  );

  const handleCategoryChange = (nextCategory: MeasurementCategoryId) => {
    setCategoryId(nextCategory);
    const nextUnits = getUnitsByCategory(nextCategory);
    setFromUnitId(nextUnits[0]?.id || '');
    setToUnitId(nextUnits[1]?.id || nextUnits[0]?.id || '');
  };

  const handleSwapUnits = () => {
    setFromUnitId(toUnit.id);
    setToUnitId(fromUnit.id);
  };

  const handleSaveHistory = () => {
    if (!conversion.valid) return;
      conversionHistoryStorage.addRecord({
        category: categoryId,
        categoryLabel: activeCategory.label,
        amount: conversion.inputValue,
        fromUnitId: fromUnit.id,
        fromUnitName: fromUnit.name,
        fromSymbol: fromUnit.symbol,
        toUnitId: toUnit.id,
        toUnitName: toUnit.name,
        toSymbol: toUnit.symbol,
        result: conversion.outputValue,
        formattedResult: conversion.formattedOutput,
      });

    historyService.addRecord({
        type: 'converter',
        title: `${activeCategory.label}: ${fromUnit.symbol} → ${toUnit.symbol}`,
        input: `${conversion.inputValue} ${fromUnit.symbol}`,
        result: `${conversion.formattedOutput} ${toUnit.symbol}`,
        details: {
          category: categoryId,
          fromUnitId: fromUnit.id,
          toUnitId: toUnit.id,
          amount: conversion.inputValue,
          result: conversion.outputValue,
        },
      });

      centralHistoryService.save({
        category: 'converter',
        calculationType: `${activeCategory.label} Conversion`,
        title: `${conversion.inputValue} ${fromUnit.symbol} → ${conversion.formattedOutput} ${toUnit.symbol}`,
        description: `${activeCategory.label}: ${fromUnit.name} to ${toUnit.name}`,
        inputSummary: `${conversion.inputValue} ${fromUnit.name} (${fromUnit.symbol})`,
        mainResult: `${conversion.formattedOutput} ${toUnit.symbol}`,
        currencyOrUnit: toUnit.symbol,
        unit: toUnit.symbol,
        inputs: [
          { label: 'Category', value: activeCategory.label },
          { label: 'From Unit', value: `${fromUnit.name} (${fromUnit.symbol})` },
          { label: 'To Unit', value: `${toUnit.name} (${toUnit.symbol})` },
          { label: 'Input Value', value: `${conversion.inputValue} ${fromUnit.symbol}` },
        ],
        formulas: [conversion.formulaText, conversion.unitRatioText].filter(Boolean),
        breakdown: [
          { label: 'Unit Ratio', value: conversion.unitRatioText },
          { label: 'Inverse Ratio', value: conversion.inverseFormulaText },
        ],
        outputs: [
          { label: 'Converted Result', value: `${conversion.formattedOutput} ${toUnit.symbol}` },
          { label: 'Full Precision', value: `${conversion.outputValue} ${toUnit.symbol}` },
        ],
        details: {
          category: categoryId,
          fromUnitId: fromUnit.id,
          toUnitId: toUnit.id,
          amount: conversion.inputValue,
          result: conversion.outputValue,
        },
        dedupeKey: `unit_${categoryId}_${fromUnit.id}_${toUnit.id}_${conversion.inputValue}_${conversion.outputValue}`,
      });
    };

    return (
      <div className="max-w-xl mx-auto">
        <Card className="rounded-3xl">
          <div className="space-y-3">
            {/* A. Category Selector */}
            <div>
              <label
                htmlFor="unit-category-select"
                className="block text-xs font-semibold text-[#4B5565] mb-1.5"
              >
                Category
              </label>
              <select
                id="unit-category-select"
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value as MeasurementCategoryId)}
                className="w-full px-3.5 py-2.5 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-sm font-bold text-[#101827] focus:outline-none transition-all"
              >
                {MEASUREMENT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

                      {/* C. Numerical Input */}
                      <div>
                        <label
                          htmlFor="unit-amount-input"
                          className="block text-xs font-semibold text-[#4B5565] mb-1.5"
                        >
                          Value ({fromUnit.symbol})
                        </label>
                        <div className="flex items-center rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] focus-within:bg-white focus-within:border-[#D6B875] focus-within:ring-2 focus-within:ring-[#D6B875]/30 overflow-hidden transition-all">
                          <span className="ml-3 px-2 py-1 rounded-lg bg-[#101827] text-[#D6B875] text-xs font-extrabold font-mono shrink-0">
                            {fromUnit.symbol}
                          </span>
                          <input
                            id="unit-amount-input"
                            type="text"
                            inputMode="decimal"
                            value={amount}
                            onChange={(e) => setAmount(sanitizeSignedDecimalInput(e.target.value))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && conversion.valid) {
                                e.preventDefault();
                                handleSaveHistory();
                              }
                            }}
                            placeholder="Enter value..."
                            className="flex-1 min-w-0 px-3 py-3 bg-transparent text-2xl sm:text-3xl font-extrabold font-mono text-[#101827] focus:outline-none"
                          />
                          {amount !== '' && (
                            <button
                              type="button"
                              onClick={() => setAmount('')}
                              className="mr-2 p-1.5 rounded-lg text-[#8392A7] hover:text-[#101827] transition-colors"
                              aria-label="Clear amount"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                    {/* B. From / Swap / To Unit Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-end">
                      <div className="sm:col-span-5 min-w-0">
                        <UnitSelector
                          label="From Unit"
                          selectedUnitId={fromUnit.id}
                          units={categoryUnits}
                          onSelectUnit={setFromUnitId}
                        />
                      </div>

                    <div className="sm:col-span-1 flex justify-center">
                      <button
                        type="button"
                        onClick={handleSwapUnits}
                        className="w-full sm:w-11 h-11 sm:h-[56px] rounded-xl bg-[#101827] hover:bg-[#192536] text-[#D6B875] flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-[#192536]"
                        title="Swap units"
                        aria-label="Swap units"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                        <span className="sm:hidden text-xs font-bold text-white">Swap</span>
                      </button>
                    </div>

                    <div className="sm:col-span-5 min-w-0">
                      <UnitSelector
                        label="To Unit"
                        selectedUnitId={toUnit.id}
                        units={categoryUnits}
                        onSelectUnit={setToUnitId}
                      />
                    </div>
                  </div>

                        {/* D. Immediate Result */}
          <ConversionResult
                        amount={amount}
                        fromUnit={fromUnit}
                        toUnit={toUnit}
                        conversion={conversion}
                        onSaveHistory={handleSaveHistory}
                      />
                    </div>
                </Card>
              </div>
              );
};
