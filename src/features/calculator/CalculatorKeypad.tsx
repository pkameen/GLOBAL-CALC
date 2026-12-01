import { Delete, Percent, Plus, Minus, X, Divide, Equal } from 'lucide-react';

interface CalculatorKeypadProps {
  activeOperator?: string | null;
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onOperator: (op: string) => void;
  onPercent: () => void;
  onToggleSign: () => void;
  onCalculate: () => void;
  onClear: () => void;
  onBackspace: () => void;
}

export const CalculatorKeypad = ({
  activeOperator,
  onDigit,
  onDecimal,
  onOperator,
  onPercent,
  onToggleSign,
  onCalculate,
  onClear,
  onBackspace,
}: CalculatorKeypadProps) => {
  const baseKey =
    'min-h-[52px] min-[380px]:min-h-[56px] sm:min-h-[60px] rounded-2xl font-bold tabular-nums transition-all duration-100 flex items-center justify-center select-none active:scale-[0.94] active:translate-y-[1px] active:shadow-none focus:outline-none focus:ring-2 focus:ring-offset-1 text-lg sm:text-xl';

  const numKey = `${baseKey} bg-white hover:bg-[#FAFBFD] text-[#101827] border border-[#E2E8F0] shadow-[0_2px_0_rgba(15,23,42,0.05)] hover:border-[#D6B875]/70 focus:ring-[#D6B875]`;

  const getOpKey = (op: string) =>
    `${baseKey} ${
      activeOperator === op
        ? 'bg-[#101827] text-[#D6B875] border-[#D6B875] ring-2 ring-[#D6B875]/55 scale-[0.98]'
        : 'bg-[#192536] hover:bg-[#223247] text-white border-[#192536] hover:text-[#D6B875]'
    } border shadow-sm focus:ring-[#192536]`;

  const actionKey = `${baseKey} bg-[#E9EEF5] hover:bg-[#DDE5F0] text-[#101827] border border-[#D8E1EC] focus:ring-[#CBD5E1] font-semibold`;

  return (
    <div
      className="grid grid-cols-4 gap-2 sm:gap-2.5 select-none"
      role="group"
      aria-label="Calculator keypad"
    >
      {/* Row 1 */}
      <button
        type="button"
        onClick={onClear}
        className={`${baseKey} bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-extrabold focus:ring-rose-400`}
        title="Clear all (Escape)"
        aria-label="Clear all"
      >
        AC
      </button>

      <button
        type="button"
        onClick={onBackspace}
        className={actionKey}
        title="Delete (Backspace)"
        aria-label="Delete last character"
      >
        <Delete className="w-5 h-5 text-[#5A6A80]" />
      </button>

      <button
        type="button"
        onClick={onPercent}
        className={actionKey}
        title="Percentage (%)"
        aria-label="Percentage"
      >
        <Percent className="w-4 h-4 text-[#5A6A80]" />
      </button>

      <button
        type="button"
        onClick={() => onOperator('÷')}
        className={getOpKey('÷')}
        title="Divide (÷)"
        aria-label="Divide"
      >
        <Divide className="w-5 h-5" />
      </button>

      {/* Row 2 */}
      <button type="button" onClick={() => onDigit('7')} className={numKey} aria-label="7">
        7
      </button>
      <button type="button" onClick={() => onDigit('8')} className={numKey} aria-label="8">
        8
      </button>
      <button type="button" onClick={() => onDigit('9')} className={numKey} aria-label="9">
        9
      </button>
      <button
        type="button"
        onClick={() => onOperator('×')}
        className={getOpKey('×')}
        title="Multiply (×)"
        aria-label="Multiply"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Row 3 */}
      <button type="button" onClick={() => onDigit('4')} className={numKey} aria-label="4">
        4
      </button>
      <button type="button" onClick={() => onDigit('5')} className={numKey} aria-label="5">
        5
      </button>
      <button type="button" onClick={() => onDigit('6')} className={numKey} aria-label="6">
        6
      </button>
      <button
        type="button"
        onClick={() => onOperator('−')}
        className={getOpKey('−')}
        title="Subtract (−)"
        aria-label="Subtract"
      >
        <Minus className="w-5 h-5" />
      </button>

      {/* Row 4 */}
      <button type="button" onClick={() => onDigit('1')} className={numKey} aria-label="1">
        1
      </button>
      <button type="button" onClick={() => onDigit('2')} className={numKey} aria-label="2">
        2
      </button>
      <button type="button" onClick={() => onDigit('3')} className={numKey} aria-label="3">
        3
      </button>
      <button
        type="button"
        onClick={() => onOperator('+')}
        className={getOpKey('+')}
        title="Add (+)"
        aria-label="Add"
      >
        <Plus className="w-5 h-5" />
      </button>

      {/* Row 5 */}
      <button
        type="button"
        onClick={onToggleSign}
        className={actionKey}
        title="Toggle positive/negative (±)"
        aria-label="Toggle positive or negative sign"
      >
        <span className="text-xl font-bold font-mono">±</span>
      </button>

      <button type="button" onClick={() => onDigit('0')} className={numKey} aria-label="0">
        0
      </button>

      <button
        type="button"
        onClick={onDecimal}
        className={numKey}
        title="Decimal point (.)"
        aria-label="Decimal point"
      >
        .
      </button>

      <button
        type="button"
        onClick={onCalculate}
        className={`${baseKey} bg-[#10B981] hover:bg-[#059669] text-white font-black border border-[#059669] shadow-[0_4px_12px_rgba(16,185,129,0.28)] focus:ring-[#10B981]`}
        title="Calculate (Enter / =)"
        aria-label="Equals"
      >
        <Equal className="w-6 h-6" />
      </button>
    </div>
  );
};
