/**
 * Browser Web Speech API (speechSynthesis) helper for GLOBAL CALC.
 * Never fakes playback when speechSynthesis is unsupported.
 */

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation errors
  }
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((v) => v.lang === 'en-US' && v.localService) ||
      voices.find((v) => v.lang === 'en-GB' && v.localService) ||
      voices.find((v) => v.lang.startsWith('en-')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      null
    );
  } catch {
    return null;
  }
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

/**
 * Speaks the given text using the browser's speechSynthesis API.
 * Returns true if speech was initiated, false if unsupported or empty.
 */
export function speakText(text: string, callbacks?: SpeakCallbacks): boolean {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onError?.('Speech synthesis is not supported in this browser.');
    return false;
  }

  const trimmed = text.trim();
  if (!trimmed) {
    callbacks?.onError?.('Nothing available to speak.');
    return false;
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'en-US';
    utterance.rate = 0.96;
    utterance.pitch = 1;

    const voice = pickEnglishVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      callbacks?.onStart?.();
    };
    utterance.onend = () => {
      callbacks?.onEnd?.();
    };
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') {
        callbacks?.onEnd?.();
        return;
      }
      callbacks?.onError?.('Unable to play voice output in this browser.');
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.('Unable to initialize browser speech synthesis.');
    return false;
  }
}
