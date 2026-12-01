import { useState, useEffect, useRef } from 'react';
import {
  Copy,
  Check,
  ChevronDown,
  Volume2,
  VolumeX,
  Square,
  Maximize2,
  Minimize2,
  AlertCircle,
  History as HistoryIcon,
  AudioLines,
} from 'lucide-react';
import { numberToWords } from '../../utils/numberToWords';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeech,
} from '../../utils/speech';
import { useSettings } from '../settings';

interface CalculatorDisplayProps {
  expression: string;
  currentInput: string;
  result: string;
  previousResult?: string | null;
  livePreview?: string | null;
  error: string | null;
  soundEnabled: boolean;
  isFullscreen: boolean;
  historyCount: number;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onOpenHistory: () => void;
}

const VOICE_CURRENCIES = ['', 'USD', 'INR', 'EUR', 'GBP', 'AED', 'SAR'];

export const CalculatorDisplay = ({
  expression,
  currentInput,
  result,
  previousResult,
  livePreview,
  error,
  soundEnabled,
  isFullscreen,
  historyCount,
  onToggleSound,
  onToggleFullscreen,
  onOpenHistory,
}: CalculatorDisplayProps) => {
  const { settings } = useSettings();
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [voiceCurrency, setVoiceCurrency] = useState<string>('');

  const copyMenuRef = useRef<HTMLDivElement>(null);
  const speechSupported = isSpeechSynthesisSupported();
  const displayValue = currentInput || result || '0';
  const defaultCurr = settings.general.defaultCurrency || 'USD';

  const currencyChoices = VOICE_CURRENCIES.includes(defaultCurr)
    ? VOICE_CURRENCIES
    : ['', defaultCurr, ...VOICE_CURRENCIES.slice(1)];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (copyMenuRef.current && !copyMenuRef.current.contains(e.target as Node)) {
        setCopyMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const copyText = async (value: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const el = document.createElement('textarea');
        el.value = value;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedLabel(label);
      setCopyMenuOpen(false);
      setTimeout(() => setCopiedLabel(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleVoiceToggle = () => {
    if (!speechSupported) {
      setSpeechNotice('Speech synthesis is not supported in this browser.');
      setTimeout(() => setSpeechNotice(null), 3500);
      return;
    }

    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    const spokenText = numberToWords(
      displayValue,
      voiceCurrency ? { currencyCode: voiceCurrency } : undefined
    );

    if (!spokenText) {
      setSpeechNotice('Enter a valid number to speak.');
      setTimeout(() => setSpeechNotice(null), 2500);
      return;
    }

    setSpeechNotice(null);
    const started = speakText(spokenText, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setSpeechNotice(msg);
        setTimeout(() => setSpeechNotice(null), 3500);
      },
    });

    if (started) {
      setIsSpeaking(true);
    }
  };

  const isComputed = expression.trim().endsWith('=') && !error;

  return (
      <div className="relative bg-gradient-to-b from-[#0F172A] via-[#101827] to-[#162238] text-white px-4 pt-3 pb-3.5 sm:px-5 sm:pt-3.5 sm:pb-4 border-b border-[#24344B]">
        <div className="pointer-events-none absolute -top-14 -right-14 w-36 h-36 rounded-full bg-[#D6B875]/10 blur-2xl overflow-hidden" />

        {/* Compact Calculator Header Controls */}
          <div className="relative flex flex-wrap items-center justify-between gap-1.5 pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-1.5">
              {/* History Drawer Trigger */}
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#192536] hover:bg-[#223247] text-white hover:text-[#D6B875] text-xs font-semibold transition-colors"
                title="Open calculation history"
                aria-label={`Open calculation history (${historyCount} items)`}
              >
                <HistoryIcon className="w-3.5 h-3.5 text-[#D6B875]" />
                <span className="hidden min-[380px]:inline">History</span>
                {historyCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#101827] text-[10px] font-bold text-[#10B981] tabular-nums">
                      {historyCount}
                    </span>
                  )}
                  </button>

                {/* Optional Currency Wording Context for Voice */}
                <select
                  aria-label="Voice number wording format"
                  title="Voice wording format (Plain number or Currency)"
                  value={voiceCurrency}
                  onChange={(e) => setVoiceCurrency(e.target.value)}
                  className="px-2 py-1.5 rounded-lg bg-[#192536] text-[#CBD5E1] text-[11px] font-semibold border border-[#24344B] focus:outline-none focus:border-[#D6B875]"
                >
                  {currencyChoices.map((code) => (
                    <option key={code || 'plain'} value={code} className="bg-[#101827] text-white">
                      {code === '' ? 'Number' : code}
                    </option>
                  ))}
                </select>
            </div>

            <div className="flex items-center gap-1">
              {/* Voice Speak / Stop */}
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-disabled={!speechSupported}
                className={`px-2 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-all ${!speechSupported
                  ? 'text-[#5A6A80] bg-[#192536]/40 cursor-not-allowed'
                  : isSpeaking
                    ? 'bg-[#10B981] text-white animate-speak-pulse'
                    : 'text-[#CBD5E1] hover:text-[#D6B875] hover:bg-[#192536]'
                  }`}
                title={
                  !speechSupported
                    ? 'Speech synthesis is not supported in this browser'
                    : isSpeaking
                      ? 'Stop speaking'
                      : 'Speak displayed number'
                }
                aria-label={
                  !speechSupported
                    ? 'Speech synthesis unsupported in this browser'
                    : isSpeaking
                      ? 'Stop speaking number'
                      : 'Speak displayed number'
                }
              >
                {!speechSupported ? (
                  <VolumeX className="w-4 h-4" />
                ) : isSpeaking ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span className="hidden sm:inline text-[11px]">
                  {!speechSupported ? 'No Voice' : isSpeaking ? 'Stop' : 'Speak'}
                </span>
              </button>

              {/* Copy Button + Copy Options Menu */}
              <div ref={copyMenuRef} className="relative flex items-center">
                <button
                  type="button"
                  onClick={() => copyText(displayValue, 'display')}
                  className="pl-2 pr-1.5 py-1.5 rounded-l-lg text-[#CBD5E1] hover:text-[#D6B875] hover:bg-[#192536] transition-colors flex items-center gap-1"
                  title="Copy current displayed value"
                  aria-label="Copy current displayed value"
                >
                  {copiedLabel ? (
                    <Check className="w-4 h-4 text-[#10B981]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline text-[11px] font-medium">
                    {copiedLabel ? 'Copied' : 'Copy'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCopyMenuOpen((prev) => !prev)}
                  className="px-1 py-1.5 rounded-r-lg text-[#8392A7] hover:text-white hover:bg-[#192536] transition-colors"
                  title="More copy options"
                  aria-label="More copy options"
                  aria-expanded={copyMenuOpen}
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {copyMenuOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl bg-[#192536] border border-[#2B3B52] shadow-xl py-1 z-40 text-xs animate-modal-in">
                    <button
                      type="button"
                      onClick={() => copyText(currentInput || '0', 'current')}
                      className="w-full px-3 py-2 text-left hover:bg-[#223247] flex items-center justify-between gap-2"
                    >
                      <span className="text-[#CBD5E1]">Current Number</span>
                      <span className="font-mono font-bold text-[#D6B875] truncate max-w-[85px]">
                        {currentInput || '0'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(result || '0', 'final')}
                      className="w-full px-3 py-2 text-left hover:bg-[#223247] flex items-center justify-between gap-2"
                    >
                      <span className="text-[#CBD5E1]">Final Result</span>
                      <span className="font-mono font-bold text-[#10B981] truncate max-w-[85px]">
                        {result || '0'}
                      </span>
                    </button>
                    {previousResult && (
                      <button
                        type="button"
                        onClick={() => copyText(previousResult, 'previous')}
                        className="w-full px-3 py-2 text-left hover:bg-[#223247] flex items-center justify-between gap-2 border-t border-[#24344B]"
                      >
                        <span className="text-[#CBD5E1]">Previous Result</span>
                        <span className="font-mono font-bold text-white truncate max-w-[85px]">
                          {previousResult}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Key-click Sound Toggle */}
              <button
                type="button"
                onClick={onToggleSound}
                className={`p-1.5 rounded-lg transition-colors ${soundEnabled
                  ? 'text-[#10B981] bg-[#10B981]/15'
                  : 'text-[#8392A7] hover:text-white hover:bg-[#192536]'
                  }`}
                title={soundEnabled ? 'Key click sound on' : 'Key click sound off'}
                aria-label={soundEnabled ? 'Turn key sound off' : 'Turn key sound on'}
              >
                <AudioLines className="w-4 h-4" />
              </button>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="p-1.5 rounded-lg text-[#8392A7] hover:text-white hover:bg-[#192536] transition-colors"
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen calculator'}
                aria-label={isFullscreen ? 'Exit fullscreen mode' : 'Enter fullscreen mode'}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Speech Feedback or Error Banner */}
          {speechNotice && (
            <div
              role="status"
              className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-amber-200 bg-amber-950/50 px-3 py-1.5 rounded-xl border border-amber-800/60"
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{speechNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-2.5 flex items-center gap-2 text-xs font-medium text-rose-300 bg-rose-950/50 px-3 py-2 rounded-xl border border-rose-800/70"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Previous Expression Line */}
          <div
            className="min-h-[20px] mt-2.5 text-right text-xs sm:text-sm text-[#94A3B8] font-mono tracking-wide truncate"
            aria-label="Previous expression"
          >
            {expression || <span className="opacity-0">0</span>}
          </div>

          {/* Main Display Readout */}
          <div className="mt-0.5 text-right overflow-x-auto no-scrollbar">
            <div
              key={isComputed ? `res-${expression}-${displayValue}` : 'typing'}
              aria-live="polite"
              className={`font-mono font-extrabold tracking-tight tabular-nums transition-all duration-150 select-all ${
                isComputed ? 'animate-result-pop' : ''
              } ${
                displayValue.length > 14
                  ? 'text-2xl sm:text-3xl'
                  : displayValue.length > 9
                  ? 'text-3xl sm:text-4xl'
                  : 'text-[2.25rem] sm:text-[2.75rem] leading-tight'
              } ${
                error
                  ? 'text-rose-400'
                  : isComputed
                  ? 'text-[#D6B875]'
                  : 'text-white'
              }`}
            >
              {displayValue}
            </div>
          </div>

        {/* Live Preview / Spoken Status Row */}
        <div className="min-h-[18px] mt-1 flex items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[11px] text-[#10B981] truncate">
            {isSpeaking ? 'Speaking value...' : ''}
          </span>
          <span className="text-[#10B981]/90 text-right">
            {livePreview !== null && !error ? `= ${livePreview}` : ''}
          </span>
        </div>
      </div >
      );
};
