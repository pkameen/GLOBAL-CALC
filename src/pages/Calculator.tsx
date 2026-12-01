import { useState } from 'react';
import {
  useCalculator,
  CalculatorDisplay,
  CalculatorKeypad,
  CalculatorHistory,
  CalculatorCurrencyPanel,
} from '../features/calculator';

export const Calculator = () => {
  const {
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
  } = useCalculator();

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isConvertExpanded, setIsConvertExpanded] = useState(false);

  const previousResult = history[0]?.result ?? null;

  const wrapperClass = isFullscreen
    ? 'fixed inset-0 z-[60] bg-[#F5F7FA] p-2.5 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pl-[max(0.625rem,env(safe-area-inset-left,0px))] pr-[max(0.625rem,env(safe-area-inset-right,0px))] sm:p-6 overflow-y-auto flex items-start sm:items-center justify-center'
    : 'w-full mx-auto';

  const layoutClass = 'w-full max-w-[400px] sm:max-w-[420px] mx-auto space-y-2.5 transition-all';

  return (
    <div className={wrapperClass}>
      <div className={layoutClass}>
        {/* Unified Native Mobile Calculator Shell */}
        <div className="w-full rounded-[26px] overflow-hidden border border-[#192536]/15 shadow-[0_18px_40px_-14px_rgba(16,24,39,0.22)] bg-white">
          <CalculatorDisplay
            expression={expression}
            currentInput={currentInput}
            result={result}
            previousResult={previousResult}
            livePreview={livePreview}
            error={error}
            soundEnabled={soundEnabled}
            isFullscreen={isFullscreen}
            historyCount={history.length}
            onToggleSound={toggleSound}
            onToggleFullscreen={toggleFullscreen}
            onOpenHistory={() => setIsHistoryOpen(true)}
          />

          <div className="p-2.5 sm:p-3.5 bg-[#F4F6FA]">
            <CalculatorKeypad
              activeOperator={activeOperator}
              onDigit={inputDigit}
              onDecimal={inputDecimal}
              onOperator={inputOperator}
              onPercent={inputPercent}
              onToggleSign={togglePositiveNegative}
              onCalculate={calculate}
              onClear={clear}
              onBackspace={backspace}
            />
          </div>
        </div>

        {/* Compact Collapsible Convert Result Section Directly Below Calculator */}
        <div className="w-full min-w-0">
          <CalculatorCurrencyPanel
            completedResult={completedResult}
            completedExpression={completedExpression}
            error={error}
            isExpanded={isConvertExpanded}
            onToggleExpand={() => setIsConvertExpanded((prev) => !prev)}
            onSaveWithCurrency={saveConversionHistory}
          />
        </div>
      </div>

      <CalculatorHistory
        isOpen={isHistoryOpen}
        history={history}
        onClose={() => setIsHistoryOpen(false)}
        onReuseResult={reuseResult}
        onDeleteRecord={deleteHistoryItem}
        onClearHistory={clearAllHistory}
      />
    </div>
  );
};
