import { processAuraIntent } from './AuraCommandProcessor';
import { AURA_STATES } from './AuraExpressions';
import { recognizeIntent } from './AuraIntentEngine';
import { auraLiveChannel, useAuraStore } from './auraStore';

/**
 * Privacy-first Microphone & Local Speech Controller for AURA 2.0.
 * - Never records, stores, or uploads raw audio.
 * - Uses Web Audio API AnalyserNode strictly for local waveform visualization.
 * - Verifies on-device speech recognition availability and never silently falls back to cloud.
 * - Stops all MediaStream tracks immediately when disabled.
 */
class AuraVoiceController {
  constructor() {
    this.mediaStream = null;
    this.audioContext = null;
    this.analyser = null;
    this.freqData = null;
    this.rafId = null;
    this.lastWaveUpdate = 0;
    this.recognition = null;
    this.active = false;
  }

  getSpeechRecognitionCtor() {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  async checkOnDeviceSupport() {
    const store = useAuraStore.getState();
    const Ctor = this.getSpeechRecognitionCtor();

    if (!Ctor) {
      store.setSpeechRecognitionMode('unsupported');
      return false;
    }

    // Check explicit on-device availability API (Chrome/Web Speech local mode)
    if (typeof Ctor.available === 'function') {
      try {
        const availability = await Ctor.available({
          langs: ['en-US'],
          processLocally: true,
        });
        if (availability === 'available') {
          store.setSpeechRecognitionMode('on-device');
          return true;
        }
      } catch {
        // Fall through to unsupported
      }
    }

    // Do not assume standard browser Web Speech API is local
    store.setSpeechRecognitionMode('unsupported');
    return false;
  }

  async startListening() {
    const store = useAuraStore.getState();

    if (!navigator?.mediaDevices?.getUserMedia) {
      store.setMicPermission('unsupported');
      store.setStatusMessage('Microphone API is unavailable in this browser.');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.mediaStream = stream;
      this.active = true;
      store.setMicPermission('granted');
      store.setMicEnabled(true);
      store.setAuraState(AURA_STATES.LISTENING);

      // Local-only Web Audio API waveform visualization (zero recording/storage)
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.75;
        source.connect(this.analyser);
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
        this.startWaveformLoop();
      }

      // Start speech recognition ONLY if verified on-device or explicitly consented by user
      const onDeviceReady = await this.checkOnDeviceSupport();
      if (onDeviceReady) {
        this.startRecognition(true);
        store.setStatusMessage('AURA is listening (on-device)...');
      } else if (useAuraStore.getState().allowBrowserSpeechFallback && this.getSpeechRecognitionCtor()) {
        this.startRecognition(false);
        store.setStatusMessage('AURA is listening (browser speech)...');
      } else {
        store.setStatusMessage(
          'On-device ASR unavailable. Allow Browser Voice below or type commands.'
        );
      }

      return true;
    } catch (err) {
      const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError';
      store.setMicPermission(denied ? 'denied' : 'unsupported');
      store.setMicEnabled(false);
      store.setAuraState(AURA_STATES.ERROR);
      store.setStatusMessage(
        denied
          ? 'Microphone permission denied. Allow mic access or type commands below.'
          : 'Could not access microphone.'
      );
      return false;
    }
  }

  async enableBrowserSpeechWithConsent() {
    const store = useAuraStore.getState();
    store.setAllowBrowserSpeechFallback(true);
    store.setSpeechRecognitionMode('browser-opt-in');

    if (!this.active) {
      await this.startListening();
      return;
    }

    if (!this.recognition && this.getSpeechRecognitionCtor()) {
      this.startRecognition(false);
      store.setStatusMessage('AURA is listening (browser speech)...');
    }
  }

  startRecognition(onDeviceOnly) {
    const Ctor = this.getSpeechRecognitionCtor();
    if (!Ctor || !this.active) return;

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      if (onDeviceOnly && 'processLocally' in recognition) {
        recognition.processLocally = true;
      }

      recognition.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        if (lastIdx < 0) return;
        const resultList = event.results[lastIdx];

        // Evaluate all speech alternatives and pick the best matching intent
        let bestTranscript = resultList[0]?.transcript?.trim() || '';
        for (let i = 0; i < resultList.length; i++) {
          const candidate = resultList[i]?.transcript?.trim();
          if (!candidate) continue;
          const match = recognizeIntent(candidate);
          if (match.status === 'MATCH') {
            bestTranscript = candidate;
            break;
          }
        }

        if (bestTranscript) {
          this.handleCommandText(bestTranscript);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          useAuraStore.getState().setSpeechRecognitionMode('unsupported');
          useAuraStore
            .getState()
            .setStatusMessage('Speech recognition blocked. Use local command input.');
        }
      };

      recognition.onend = () => {
        const mode = useAuraStore.getState().speechRecognitionMode;
        if (this.active && (mode === 'on-device' || mode === 'browser-opt-in')) {
          try {
            recognition.start();
          } catch {
            // Ignore restart race
          }
        }
      };

      recognition.start();
      this.recognition = recognition;
    } catch {
      useAuraStore.getState().setSpeechRecognitionMode('unsupported');
    }
  }

  startWaveformLoop() {
    const tick = (now) => {
      if (!this.active || !this.analyser || !this.freqData) return;

      this.analyser.getByteFrequencyData(this.freqData);

      // Update React waveform state at ~15fps to keep UI lightweight
      if (now - this.lastWaveUpdate > 66) {
        this.lastWaveUpdate = now;
        const bins = [];
        let sum = 0;
        for (let i = 0; i < 16; i++) {
          const v = (this.freqData[i] || 0) / 255;
          const clamped = Math.max(0.08, Math.min(1, v * 1.4));
          bins.push(clamped);
          sum += clamped;
        }
        auraLiveChannel.micLevel = sum / 16;
        useAuraStore.getState().setWaveformBins(bins);
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stopListening() {
    this.active = false;

    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (this.recognition) {
      try {
        this.recognition.onend = null;
        this.recognition.stop();
      } catch {
        // Ignore stop errors
      }
      this.recognition = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {
        // Ignore close errors
      }
      this.audioContext = null;
    }

    this.analyser = null;
    this.freqData = null;
    auraLiveChannel.micLevel = 0;

    const store = useAuraStore.getState();
    store.setMicEnabled(false);
    store.setWaveformBins(new Array(16).fill(0.08));
    store.setAuraState(AURA_STATES.IDLE);
    store.setStatusMessage('Microphone off. Click Mic or type a command.');
  }

  handleCommandText(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) return;

    const store = useAuraStore.getState();
    store.setLastTranscript(trimmed);
    store.setAuraState(AURA_STATES.THINKING);
    store.setStatusMessage('Command detected! Processing...');

    const recognitionResult = recognizeIntent(trimmed);
    processAuraIntent(recognitionResult, {
      onStopListening: () => this.stopListening(),
    });
  }
}

export const auraVoiceController = new AuraVoiceController();
