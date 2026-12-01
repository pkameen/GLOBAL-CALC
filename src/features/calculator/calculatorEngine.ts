import Decimal from 'decimal.js';

// Configure Decimal precision for fintech accuracy
Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export interface EvaluationResult {
  success: boolean;
  result: string;
  expression: string;
  error?: string;
}

export const OPERATORS = ['+', '−', '×', '÷'] as const;
export type Operator = (typeof OPERATORS)[number];

const BINARY_OPERATORS = new Set<string>(['+', '−', '×', '÷']);
const VALID_NUMBER_TOKEN = /^-?(?:\d+\.?\d*|\.\d+)%?$/;

export function isOperator(char: string): boolean {
  return (
    OPERATORS.includes(char as Operator) ||
    char === '*' ||
    char === 'x' ||
    char === 'X' ||
    char === '/' ||
    char === '-'
  );
}

export function normalizeOperator(op: string): Operator {
  if (op === '*' || op === 'x' || op === 'X') return '×';
  if (op === '/') return '÷';
  if (op === '-') return '−';
  if (op === '+') return '+';
  return op as Operator;
}

/**
 * Formats a Decimal result cleanly without floating-point artifacts
 */
export function formatDecimalResult(value: Decimal): string {
  if (value.isZero()) {
    return '0';
  }

  let formatted = value.toString();

  if (formatted.includes('e') || formatted.includes('E')) {
    formatted = value.toSignificantDigits(12).toString();
  } else if (formatted.includes('.')) {
    const [, decPart] = formatted.split('.');
    if (decPart && decPart.length > 12) {
      formatted = value
        .toDecimalPlaces(12, Decimal.ROUND_HALF_UP)
        .toString();
    }
  }

  return formatted === '-0' ? '0' : formatted;
}

/**
 * Parses and evaluates a mathematical expression string using Decimal.js.
 * Respects standard operator precedence: × and ÷ before + and −.
 * Handles division by zero, invalid expressions, empty input,
 * consecutive operators, and invalid decimal formats.
 */
export function evaluateExpression(expr: string): EvaluationResult {
  const clean = expr.trim();
  if (!clean) {
    return {
      success: false,
      result: '0',
      expression: '',
      error: 'Please enter a calculation.',
    };
  }

  try {
    // 1. Tokenize into numbers and operators
    const tokens: string[] = [];
    let currentNum = '';

    for (let i = 0; i < clean.length; i++) {
      const char = clean[i];

      if (char === ' ' || char === ',') {
        continue;
      }

      // Handle unary minus at start or immediately after a binary operator
      if (
        (char === '−' || char === '-') &&
        (tokens.length === 0 || BINARY_OPERATORS.has(tokens[tokens.length - 1])) &&
        currentNum === ''
      ) {
        currentNum = '-';
        continue;
      }

      if (isOperator(char)) {
        if (currentNum !== '') {
          if (currentNum === '-') {
            return {
              success: false,
              result: 'Error',
              expression: clean,
              error: 'Multiple consecutive operators are not allowed.',
            };
          }
          tokens.push(currentNum);
          currentNum = '';
        } else if (tokens.length === 0) {
          return {
            success: false,
            result: 'Error',
            expression: clean,
            error: 'Expression cannot start with an operator.',
          };
        } else if (BINARY_OPERATORS.has(tokens[tokens.length - 1])) {
          return {
            success: false,
            result: 'Error',
            expression: clean,
            error: 'Multiple consecutive operators are not allowed.',
          };
        }
        tokens.push(normalizeOperator(char));
        } else if (char === '%') {
          if (currentNum === '' || currentNum === '-') {
            return {
              success: false,
              result: 'Error',
              expression: clean,
              error: 'Enter a number before the % sign.',
            };
          }
          tokens.push(currentNum + '%');
          currentNum = '';
        } else if ((char >= '0' && char <= '9') || char === '.') {
          if (tokens.length > 0 && !BINARY_OPERATORS.has(tokens[tokens.length - 1]) && currentNum === '') {
            return {
              success: false,
              result: 'Error',
              expression: clean,
              error: 'Invalid expression format.',
            };
          }
          currentNum += char;
        } else {
          return {
            success: false,
            result: 'Error',
            expression: clean,
            error: `Unsupported character "${char}" in expression.`,
          };
        }
      }

      if (currentNum !== '') {
        if (currentNum === '-') {
          return {
            success: false,
            result: 'Error',
            expression: clean,
            error: 'Incomplete expression: enter a number after the minus sign.',
          };
        }
        tokens.push(currentNum);
      }

      if (tokens.length === 0) {
        return {
          success: false,
          result: '0',
          expression: clean,
          error: 'Please enter a calculation.',
        };
      }

        const lastToken = tokens[tokens.length - 1];
        if (BINARY_OPERATORS.has(lastToken)) {
          return {
            success: false,
            result: 'Error',
            expression: clean,
            error: `Incomplete expression: enter a number after "${lastToken}".`,
          };
        }

          // Validate token sequence and decimal formatting
          for (let idx = 0; idx < tokens.length; idx++) {
            const token = tokens[idx];
            if (idx % 2 === 0) {
              if (!VALID_NUMBER_TOKEN.test(token)) {
                return {
                  success: false,
                  result: 'Error',
                  expression: clean,
                  error: 'Invalid decimal number format.',
                };
              }
            } else if (!BINARY_OPERATORS.has(token)) {
              return {
                success: false,
                result: 'Error',
                expression: clean,
                error: 'Invalid operator in expression.',
              };
            }
          }

          // 2. Resolve percentages in context using Decimal.js
          for (let i = 0; i < tokens.length; i++) {
            if (tokens[i].endsWith('%')) {
              const rawNum = tokens[i].slice(0, -1);
              const percentVal = new Decimal(rawNum).dividedBy(100);

              if (i >= 2) {
                const prevOp = tokens[i - 1];
                const baseNum = tokens[i - 2];
                  if ((prevOp === '+' || prevOp === '−') && VALID_NUMBER_TOKEN.test(baseNum)) {
                    const calculatedPercent = new Decimal(baseNum).times(percentVal);
                    tokens[i] = calculatedPercent.toString();
                    continue;
                  }
                }
                tokens[i] = percentVal.toString();
              }
            }

            // 3. First pass: High precedence operations (× and ÷)
            const pass1Tokens: string[] = [];
            let i = 0;
            while (i < tokens.length) {
              const token = tokens[i];
              if (token === '×' || token === '÷') {
                const leftRaw = pass1Tokens.pop();
                const rightRaw = tokens[i + 1];
                if (leftRaw === undefined || rightRaw === undefined) {
                  return {
                    success: false,
                    result: 'Error',
                    expression: clean,
                    error: 'Invalid expression.',
                  };
                }

                const leftVal = new Decimal(leftRaw);
                const rightVal = new Decimal(rightRaw);

                if (token === '÷') {
                  if (rightVal.isZero()) {
                    return {
                      success: false,
                      result: 'Error',
                      expression: clean,
                      error: 'Cannot divide by zero.',
                    };
                  }
                  pass1Tokens.push(leftVal.dividedBy(rightVal).toString());
                } else {
                  pass1Tokens.push(leftVal.times(rightVal).toString());
                }
                i += 2;
              } else {
                pass1Tokens.push(token);
                i++;
              }
            }

            // 4. Second pass: Low precedence operations (+ and −)
            let finalResult = new Decimal(pass1Tokens[0]);
            let j = 1;
            while (j < pass1Tokens.length) {
              const op = pass1Tokens[j];
              const nextVal = new Decimal(pass1Tokens[j + 1]);

              if (op === '+') {
                finalResult = finalResult.plus(nextVal);
              } else if (op === '−' || op === '-') {
                finalResult = finalResult.minus(nextVal);
              }
              j += 2;
            }

            return {
              success: true,
              result: formatDecimalResult(finalResult),
              expression: clean,
            };
          } catch {
            return {
              success: false,
              result: 'Error',
              expression: clean,
              error: 'Invalid mathematical expression.',
            };
          }
        }

        /**
         * Evaluates an incomplete/active expression for subtle live preview without throwing errors.
         */
        export function evaluateLivePreview(expression: string, currentInput: string): string | null {
          if (!expression || expression.trim().endsWith('=') || !currentInput || currentInput === 'Error') {
            return null;
          }
          if (currentInput === '.' || currentInput === '-.' || currentInput === '-') {
            return null;
          }
          const fullExpr = `${expression}${currentInput}`.trim();
          const res = evaluateExpression(fullExpr);
          return res.success ? res.result : null;
        }

        /**
         * Toggles the sign of the current numerical input
         */
        export function toggleInputSign(input: string): string {
          if (!input || input === '0' || input === 'Error') return '0';
          if (input.startsWith('-')) {
            return input.slice(1);
          }
          return '-' + input;
        }

        let sharedAudioContext: AudioContext | null = null;

        /**
         * Web Audio API synthesizer for clean calculator key sounds
         */
        export function playKeyboardClick(): void {
          try {
            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!AudioCtx) return;

            if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
              sharedAudioContext = new AudioCtx();
            }
            if (sharedAudioContext.state === 'suspended') {
              sharedAudioContext.resume().catch(() => { });
            }

            const ctx = sharedAudioContext;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(540, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.03);

            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.03);
          } catch {
            // Ignore audio autoplay restrictions
          }
        }
