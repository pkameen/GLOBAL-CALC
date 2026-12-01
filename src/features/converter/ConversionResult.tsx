import { useState } from 'react';
import { Copy, Check, BookmarkPlus, AlertCircle } from 'lucide-react';
import { Button } from '../../components/common/Button';
import type { UnitConversionResult, UnitDefinition } from './converterTypes';

interface ConversionResultProps {
  amount: string;
  fromUnit: UnitDefinition;
  toUnit: UnitDefinition;
  conversion: UnitConversionResult;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onSaveHistory: () => void;
}

export const ConversionResult = ({
  amount,
  fromUnit,
  toUnit,
  conversion,
  onSaveHistory,
}: ConversionResultProps) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = async () => {
    if (!conversion.valid) return;
    const text = `${conversion.formattedOutput} ${toUnit.symbol}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleSave = () => {
    if (!conversion.valid) return;
    onSaveHistory();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
      <div className="rounded-2xl bg-[#101827] text-white p-4 sm:p-5 border border-[#192536] shadow-lg space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#192536]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
            Converted Result
          </span>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  disabled={!conversion.valid}
                  onClick={handleCopy}
                  icon={
                    copied ? (
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>

                <Button
                  type="button"
                  variant="gold"
                  size="xs"
                  disabled={!conversion.valid}
                  onClick={handleSave}
                  icon={
                    saved ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {saved ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>

            {!conversion.valid ? (
                <div className="py-2 flex items-center gap-2 text-rose-300 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{conversion.error || 'Enter a valid numeric value.'}</span>
                </div>
                ) : (
                    <div className="space-y-2 animate-result-pop">
                      <p className="text-xs text-[#8392A7] font-mono">
                        {amount} {fromUnit.symbol} =
                      </p>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-[#D6B875] break-all">
                          {conversion.formattedOutput}
                        </span>
                        <span className="text-base font-bold text-white/90">{toUnit.symbol}</span>
                      </div>
                      <p className="text-[11px] font-mono text-[#10B981] pt-1.5 border-t border-[#192536]">
                        {conversion.unitRatioText}
                      </p>
                    </div>
      )}
                  </div>
                  );
};
