/**
 * Local browser SpeechSynthesis wrapper for AURA's spoken responses.
 * Uses only built-in browser TTS; never sends audio or text to external AI APIs.
 */
class AuraSpeechService {
  constructor() {
    this.muted = false;
    this.selectedVoice = null;
    this.supported =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (this.supported) {
      this.pickVoice();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', () => this.pickVoice());
      }
    }
  }

  pickVoice() {
    if (!this.supported) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return;

    const preferred =
      voices.find((v) => v.lang.startsWith('en') && v.localService) ||
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      voices[0];

    this.selectedVoice = preferred || null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stop();
    }
  }

  isMuted() {
    return this.muted;
  }

  stop() {
    if (!this.supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted environments
    }
  }

  speak(text) {
    if (!this.supported || this.muted || !text) return false;
    try {
      // Prevent speaking over previous utterance
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = 1.06;
      utterance.pitch = 1.1;
      utterance.volume = 0.92;

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }
}

export const auraSpeech = new AuraSpeechService();
