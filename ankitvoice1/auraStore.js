import { create } from 'zustand';
import { AURA_STATES } from './AuraExpressions';

/**
 * High-frequency mutable channel read by Excavator.jsx / ExcavatorController
 * and AuraRobot / AuraMovementController in useFrame without React re-renders.
 */
export const auraLiveChannel = {
  // Active voice-command excavator motion override
  activeMotion: null, // { turretInput, boomInput, dipperInput, bucketClosed, expiresAt, targetTurretYaw?, targetBoomPitch?, targetDipperPitch? }
  // Autonomous movement target
  targetZone: 'IDLE', // 'IDLE' | 'EXCAVATOR' | 'DIG_ZONE' | 'UNLOAD_ZONE' | 'DUMP_TRUCK' | 'MISSION_COMPLETE'
  robotPosition: [-1.85, 2.2, -1.35],
  micLevel: 0,
};

/**
 * Reactive UI/HUD state for AURA 2.0.
 */
export const useAuraStore = create((set) => ({
  auraState: AURA_STATES.IDLE,
  micEnabled: false,
  micPermission: 'prompt', // 'prompt' | 'granted' | 'denied' | 'unsupported'
  speechRecognitionMode: 'checking', // 'checking' | 'on-device' | 'unsupported' | 'browser-opt-in'
  allowBrowserSpeechFallback: false,
  statusMessage: 'AURA online. Click Mic or type a command.',
  lastTranscript: '',
  lastIntent: null,
  lastResponse: 'Hey operator! Ready for some construction?',
  currentOperation: null,
  isMuted: false,
  waveformBins: new Array(16).fill(0.08),
  showCommandGuide: false,

  setAuraState: (auraState) => set({ auraState }),
  setMicEnabled: (micEnabled) => set({ micEnabled }),
  setMicPermission: (micPermission) => set({ micPermission }),
  setSpeechRecognitionMode: (speechRecognitionMode) => set({ speechRecognitionMode }),
  setAllowBrowserSpeechFallback: (allowBrowserSpeechFallback) =>
    set({ allowBrowserSpeechFallback }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
  setLastTranscript: (lastTranscript) => set({ lastTranscript }),
  setLastIntent: (lastIntent) => set({ lastIntent }),
  setLastResponse: (lastResponse) => set({ lastResponse }),
  setCurrentOperation: (currentOperation) => set({ currentOperation }),
  setMuted: (isMuted) => set({ isMuted }),
  setWaveformBins: (waveformBins) => set({ waveformBins }),
  setShowCommandGuide: (showCommandGuide) => set({ showCommandGuide }),
  toggleCommandGuide: () => set((s) => ({ showCommandGuide: !s.showCommandGuide })),
}));
