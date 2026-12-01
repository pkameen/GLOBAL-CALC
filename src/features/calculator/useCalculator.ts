import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  evaluateExpression,
  evaluateLivePreview,
  toggleInputSign,
  playKeyboardClick,
  normalizeOperator,
  isOperator,
} from './calculatorEngine';
import { historyService } from '../../services/firebaseService';
import { centralHistoryService } from '../history';
import { useSettings } from '../settings';
import type { CalculationRecord } from '../../types';
import type { CalculatorCurrencySnapshotPayload } from './CalculatorCurrencyPanel';

export interface CalculatorState {
  expression: string;
  currentInput: string;
  result: string;
  completedResult: string | null;
  completedExpression: string | null;
  livePreview: string | null;
  activeOperator: string | null;
  error: string | null;
  soundEnabled: boolean;
  isFullscreen: boolean;
  history: CalculationRecord[];
}

export function useCalculator() {
  const { settings, updateSettings } = useSettings();
  const [expression, setExpression] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('0');
  const [result, setResult] = useState<string>('0');
  const [completedResult, setCompletedResult] = useState<string | null>(null);
  const [completedExpression, setCompletedExpression] = useState<string | null>(null);
  const [isNewCalculation, setIsNewCalculation] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const soundEnabled = settings.calculators.smart.soundEnabled;

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [history, setHistory] = useState<CalculationRecord[]>(() => {
    return historyService.getHistory().filter((item) => item.type === 'calculator');
  });

  const refreshHistory = useCallback(() => {
    const all = historyService.getHistory();
    setHistory(all.filter((item) => item.type === 'calculator'));
  }, []);

  const triggerSound = useCallback(() => {
    if (soundEnabled) {
      playKeyboardClick();
    }
  }, [soundEnabled]);

  const activeOperator = useMemo(() => {
    if (currentInput !== '' || !expression || expression.trim().endsWith('=')) {
      return null;
    }
    const tokens = expression.trim().split(' ');
    const last = tokens[tokens.length - 1];
    return isOperator(last) ? last : null;
  }, [currentInput, expression]);

  const livePreview = useMemo(() => {
    if (isNewCalculation || error) return null;
    return evaluateLivePreview(expression, currentInput);
  }, [currentInput, error, expression, isNewCalculation]);

  // Input Digit (0-9, 00)
  const inputDigit = useCallback(
    (digit: string) => {
      triggerSound();
      setError(null);

      if (isNewCalculation) {
        setCurrentInput(digit === '00' ? '0' : digit);
        setExpression('');
        setIsNewCalculation(false);
        return;
      }

      setCurrentInput((prev) => {
        if (prev === '' || prev === '0' || prev === 'Error' || prev.endsWith('%')) {
          return digit === '00' ? '0' : digit;
        }
        if (prev === '-0') {
          return digit === '00' ? '-0' : `-${digit}`;
        }
        // Limit maximum input length to 18 significant characters
        if (prev.replace(/[-.]/g, '').length >= 18) {
          return prev;
        }
        return prev + digit;
      });
    },
    [isNewCalculation, triggerSound]
  );

  // Input Decimal (.)
  const inputDecimal = useCallback(() => {
    triggerSound();
    setError(null);

    if (isNewCalculation) {
      setCurrentInput('0.');
      setExpression('');
      setIsNewCalculation(false);
      return;
    }

    setCurrentInput((prev) => {
      if (prev.endsWith('%') || !prev || prev === '0' || prev === 'Error') {
        return '0.';
      }
      if (prev === '-') {
        return '-0.';
      }
      if (prev.includes('.')) {
        return prev;
      }
      return prev + '.';
    });
  }, [isNewCalculation, triggerSound]);

  // Input Operator (+, −, ×, ÷)
  const inputOperator = useCallback(
    (opRaw: string) => {
      triggerSound();
      const op = normalizeOperator(opRaw);

      if (currentInput === '.' || currentInput === '-.' || currentInput === '-') {
        setError('Invalid decimal input. Complete the number first.');
        return;
      }

      setError(null);

      if (isNewCalculation) {
        const baseVal = currentInput && currentInput !== 'Error' ? currentInput : result;
        const safeBase = baseVal && baseVal !== 'Error' ? baseVal : '0';
        setIsNewCalculation(false);
        setExpression(`${safeBase} ${op} `);
        setCurrentInput('');
        return;
      }

      if (currentInput !== '' && currentInput !== 'Error') {
        setExpression((prev) => `${prev}${currentInput} ${op} `);
        setCurrentInput('');
      } else if (expression !== '') {
        // Replace previous trailing operator cleanly
        const trimmed = expression.trim();
        const tokens = trimmed.split(' ');
        if (tokens.length > 0 && isOperator(tokens[tokens.length - 1])) {
          tokens[tokens.length - 1] = op;
          setExpression(tokens.join(' ') + ' ');
        }
      }
    },
    [currentInput, expression, isNewCalculation, result, triggerSound]
  );

  // Input Percent (%)
  const inputPercent = useCallback(() => {
    triggerSound();

    if (currentInput === '.' || currentInput === '-.' || currentInput === '-') {
      setError('Enter a valid number before %.');
      return;
    }

    setError(null);

    if (isNewCalculation) {
      setIsNewCalculation(false);
      setExpression('');
    }

    if (currentInput === '' || currentInput === '0' || currentInput === 'Error') {
      return;
    }

    if (!currentInput.endsWith('%')) {
      setCurrentInput((prev) => prev + '%');
    }
  }, [currentInput, isNewCalculation, triggerSound]);

  // Positive / Negative Toggle (±)
  const togglePositiveNegative = useCallback(() => {
    triggerSound();
    setError(null);

    if (isNewCalculation) {
      setIsNewCalculation(false);
      setExpression('');
    }

    if (currentInput === '' || currentInput === '0' || currentInput === 'Error') return;
    setCurrentInput((prev) => toggleInputSign(prev));
  }, [currentInput, isNewCalculation, triggerSound]);

  // Execute Calculation (=)
  const calculate = useCallback(() => {
    triggerSound();

    if (currentInput === '.' || currentInput === '-.') {
      setError('Invalid decimal input.');
      setResult('Error');
      return;
    }

    const fullExpr = `${expression}${currentInput}`.trim();

    if (!fullExpr || fullExpr === '=') {
      setError('Please enter a calculation.');
      return;
    }

    // If user already computed and presses '=' again, keep current state cleanly
    if (isNewCalculation && expression.trim().endsWith('=')) {
      return;
    }

    // Avoid saving trivial single "0" on initial state
    if (expression === '' && currentInput === '0') {
      return;
    }

    const evalResult = evaluateExpression(fullExpr);

    if (evalResult.success) {
      setResult(evalResult.result);
      setCompletedResult(evalResult.result);
      setCompletedExpression(fullExpr);
      setExpression(`${fullExpr} =`);
      setCurrentInput(evalResult.result);
      setIsNewCalculation(true);
      setError(null);

      if (settings.privacy.autoSaveCalculations) {
        historyService.addRecord({
          type: 'calculator',
          title: 'Smart Calculator',
          input: fullExpr,
          result: evalResult.result,
          details: { engine: 'Decimal.js', expression: fullExpr },
        });

        centralHistoryService.save({
          category: 'calculator',
          calculationType: 'Smart Arithmetic',
          title: fullExpr,
          description: 'Decimal.js precision calculation',
          inputSummary: fullExpr,
          mainResult: evalResult.result,
          currencyOrUnit: '—',
          inputs: [{ label: 'Expression', value: fullExpr }],
          formulas: [`${fullExpr} = ${evalResult.result}`],
          breakdown: [{ label: 'Engine', value: 'Decimal.js' }],
          outputs: [{ label: 'Result', value: evalResult.result }],
          details: { engine: 'Decimal.js', expression: fullExpr },
          dedupeKey: `calc_${fullExpr}_${evalResult.result}`,
        });

        refreshHistory();
      }
    } else {
      setError(evalResult.error || 'Invalid calculation.');
      setResult('Error');
      setCompletedResult(null);
      setCompletedExpression(null);
    }
}, [
  currentInput,
  expression,
  isNewCalculation,
  refreshHistory,
  settings.privacy.autoSaveCalculations,
  triggerSound,
]);

// Clear (AC)
const clear = useCallback(() => {
  triggerSound();
  setExpression('');
  setCurrentInput('0');
  setResult('0');
  setCompletedResult(null);
  setCompletedExpression(null);
  setError(null);
  setIsNewCalculation(false);
}, [triggerSound]);

// Backspace (Delete)
const backspace = useCallback(() => {
  triggerSound();
  setError(null);

  if (isNewCalculation) {
    clear();
    return;
  }

  if (currentInput !== '') {
    if (currentInput.length > 1) {
      const next = currentInput.slice(0, -1);
      setCurrentInput(next === '-' ? '0' : next);
    } else {
      setCurrentInput('0');
    }
  } else if (expression !== '') {
    // Restore previous operand when backspacing an operator
    const tokens = expression.trim().split(' ');
    if (tokens.length >= 2 && isOperator(tokens[tokens.length - 1])) {
      tokens.pop(); // remove operator
      const prevOperand = tokens.pop() || '0';
      setExpression(tokens.length > 0 ? tokens.join(' ') + ' ' : '');
      setCurrentInput(prevOperand);
    }
  }
}, [clear, currentInput, expression, isNewCalculation, triggerSound]);

// Reuse previous result from history
const reuseResult = useCallback(
  (val: string) => {
    triggerSound();
    if (isNewCalculation || expression.trim().endsWith('=')) {
      setExpression('');
      setIsNewCalculation(false);
    }
    setCurrentInput(val);
    setResult(val);
    setCompletedResult(val);
    setCompletedExpression(val);
    setError(null);
  },
  [expression, isNewCalculation, triggerSound]
);

// Save a calculation with frozen multi-currency conversion snapshot (deduped)
const saveConversionHistory = useCallback(
  (payload: CalculatorCurrencySnapshotPayload) => {
    const modeLabel =
      payload.rateMode === 'manual'
        ? 'Manual'
        : payload.rateMode === 'custom'
        ? 'Custom'
        : 'Live';

    const summaryPairs = payload.conversions
      .slice(0, 4)
      .map((c) => `${c.targetCurrency} ${c.formattedAmount}`)
      .join(' • ');

    const dedupeSig = payload.conversions
      .map((c) => `${c.targetCurrency}:${c.rateUsed}:${c.convertedAmount}`)
      .join('|');
    const dedupeKey = `calc_fx_${payload.expression}_${payload.result}_${payload.baseCurrency}_${payload.rateMode}_${dedupeSig}`;

    const existing = historyService
      .getHistory()
      .find(
        (rec) =>
          rec.type === 'calculator' &&
          rec.details?.dedupeKey === dedupeKey
      );

    if (!existing) {
      historyService.addRecord({
        type: 'calculator',
        title: `Smart Calculator (${payload.baseCurrency} FX)`,
        input: `${payload.expression} (${payload.baseCurrency})`,
        result: payload.result,
        details: {
          engine: 'Decimal.js',
          expression: payload.expression,
          dedupeKey,
          currencyConversion: payload,
        },
      });
      refreshHistory();
    }

    centralHistoryService.save({
      category: 'calculator',
      calculationType: `Smart Calculator + FX (${modeLabel})`,
      title: `${payload.expression} = ${payload.result} ${payload.baseCurrency}`,
      description: summaryPairs || `Converted from ${payload.baseCurrency}`,
      inputSummary: `${payload.expression} (${payload.baseCurrency})`,
      mainResult: `${payload.result} ${payload.baseCurrency}`,
      currencyOrUnit: payload.baseCurrency,
      currency: payload.baseCurrency,
      inputs: [
        { label: 'Expression', value: payload.expression },
        { label: 'Result', value: `${payload.result} ${payload.baseCurrency}` },
        { label: 'Rate Mode', value: `${modeLabel} (${payload.rateSource})` },
      ],
      formulas: payload.conversions.map(
        (c) => `1 ${payload.baseCurrency} = ${c.rateUsed} ${c.targetCurrency}`
      ),
      breakdown: payload.conversions.map((c) => ({
        label: `${c.targetCurrency} (@ ${c.rateUsed})`,
        value: `${c.formattedAmount} ${c.targetCurrency}`,
      })),
      outputs: payload.conversions.map((c) => ({
        label: c.targetCurrency,
        value: `${c.formattedAmount} ${c.targetCurrency}`,
      })),
      details: {
        engine: 'Decimal.js',
        expression: payload.expression,
        currencyConversion: payload,
      },
      dedupeKey,
    });
  },
  [refreshHistory]
);

// Delete a single calculator history item
const deleteHistoryItem = useCallback(
  (id: string) => {
    historyService.deleteRecord(id);
    refreshHistory();
  },
  [refreshHistory]
);

// Clear only calculator history items (preserves other modules' records)
const clearAllHistory = useCallback(() => {
  const calcRecords = historyService
    .getHistory()
    .filter((item) => item.type === 'calculator');
  calcRecords.forEach((item) => historyService.deleteRecord(item.id));
  refreshHistory();
}, [refreshHistory]);

// Toggle Sound
const toggleSound = useCallback(() => {
updateSettings((prev) => ({
  ...prev,
  calculators: {
    ...prev.calculators,
    smart: {
      ...prev.calculators.smart,
      soundEnabled: !prev.calculators.smart.soundEnabled,
    },
  },
}));
}, [updateSettings]);

// Toggle Fullscreen
const toggleFullscreen = useCallback(() => {
  setIsFullscreen((prev) => !prev);
}, []);

// Keyboard Event Listener (respects Smart Calculator keyboard preference)
useEffect(() => {
  if (!settings.calculators.smart.keyboardInputEnabled) {
    return;
  }
  const handleKeyDown = (e: KeyboardEvent) => {
    // Don't intercept modified shortcuts (e.g., Ctrl+C, Cmd+K, Ctrl+=)
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    // Don't intercept if user is typing in an input, textarea, or select
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      return;
    }

    const key = e.key;

    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      inputDigit(key);
    } else if (key === '.') {
      e.preventDefault();
      inputDecimal();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      e.preventDefault();
      inputOperator(key);
    } else if (key === '%') {
      e.preventDefault();
      inputPercent();
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
    } else if (key === 'Backspace') {
      e.preventDefault();
      backspace();
    } else if (key === 'Escape') {
      e.preventDefault();
      clear();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
  backspace,
  calculate,
  clear,
  inputDecimal,
  inputDigit,
  inputOperator,
  inputPercent,
  settings.calculators.smart.keyboardInputEnabled,
]);

return {
  expression,
  currentInput,
  result,
  completedResult,
  completedExpression,
  livePreview,
  activeOperator,
  error,
  soundEnabled,
  isFullscreen,
  history,
  inputDigit,
  inputDecimal,
  inputOperator,
  inputPercent,
  togglePositiveNegative,
  calculate,
  clear,
  backspace,
  reuseResult,
  saveConversionHistory,
  deleteHistoryItem,
  clearAllHistory,
  toggleSound,
  toggleFullscreen,
  refreshHistory,
};
}
