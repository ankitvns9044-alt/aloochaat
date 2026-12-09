import React, { useEffect, useState } from 'react';
import { HelpCircle, Mic, MicOff, Send, Volume2, VolumeX, X } from 'lucide-react';
import { GAME_STATES } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';
import { AURA_STATES, getExpressionForState } from './AuraExpressions';
import { auraSpeech } from './AuraSpeech';
import { auraVoiceController } from './AuraVoiceController';
import { auraLiveChannel, useAuraStore } from './auraStore';
import './AuraAssistant.css';

const QUICK_COMMANDS = [
  'Start digging',
  'Raise arm',
  'Unload soil',
  'Status report',
];

/**
 * Minimal, Minecraft/pixel-themed AURA 2.0 Voice Interface integrated into GameHUD.
 */
export function AuraAssistant() {
  const [commandInput, setCommandInput] = useState('');

  const auraState = useAuraStore((s) => s.auraState);
  const micEnabled = useAuraStore((s) => s.micEnabled);
  const micPermission = useAuraStore((s) => s.micPermission);
  const speechRecognitionMode = useAuraStore((s) => s.speechRecognitionMode);
  const allowBrowserSpeechFallback = useAuraStore((s) => s.allowBrowserSpeechFallback);
  const statusMessage = useAuraStore((s) => s.statusMessage);
  const lastTranscript = useAuraStore((s) => s.lastTranscript);
  const lastResponse = useAuraStore((s) => s.lastResponse);
  const currentOperation = useAuraStore((s) => s.currentOperation);
  const isMuted = useAuraStore((s) => s.isMuted);
  const waveformBins = useAuraStore((s) => s.waveformBins);
  const showCommandGuide = useAuraStore((s) => s.showCommandGuide);

  const setMuted = useAuraStore((s) => s.setMuted);
  const toggleCommandGuide = useAuraStore((s) => s.toggleCommandGuide);
  const setShowCommandGuide = useAuraStore((s) => s.setShowCommandGuide);

  const gameState = useGameStore((s) => s.gameState);
  const hasBrowserSpeechApi = Boolean(auraVoiceController.getSpeechRecognitionCtor());
  const expr = getExpressionForState(
    gameState === GAME_STATES.MISSION_COMPLETED ? AURA_STATES.MISSION_COMPLETE : auraState
  );

  // React to Mission Completion events
  useEffect(() => {
    if (gameState === GAME_STATES.MISSION_COMPLETED) {
      const msg = 'Mission complete! Incredible excavation work, operator!';
      useAuraStore.getState().setAuraState(AURA_STATES.MISSION_COMPLETE);
      useAuraStore.getState().setLastResponse(msg);
      auraLiveChannel.targetZone = 'MISSION_COMPLETE';
      auraSpeech.speak(msg);
    }
  }, [gameState]);

  // Check on-device speech support on mount & clean up mic on unmount
  useEffect(() => {
    auraVoiceController.checkOnDeviceSupport();
    return () => {
      auraVoiceController.stopListening();
      auraSpeech.stop();
    };
  }, []);

  const handleToggleMic = async () => {
    if (micEnabled) {
      auraVoiceController.stopListening();
    } else {
      await auraVoiceController.startListening();
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setMuted(next);
    auraSpeech.setMuted(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    auraVoiceController.handleCommandText(commandInput);
    setCommandInput('');
  };

  return (
    <div className="aura-hud-container pointer-events-auto relative">
      {/* Command Guide Popover */}
      {showCommandGuide && (
        <div className="pixel-panel-gold rounded-xl p-3 mb-2 text-[11px] font-mono text-gray-200 space-y-1.5">
          <div className="flex items-center justify-between border-b border-white/10 pb-1">
            <span className="text-jcb-yellow font-bold">AURA 2.0 VOICE COMMANDS</span>
            <button
              onClick={() => setShowCommandGuide(false)}
              className="text-gray-400 hover:text-white"
              aria-label="Close command guide"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <span className="text-cyan-300">Arm:</span> Raise/Lower arm, Extend/Retract arm, Open/Close bucket
          </div>
          <div>
            <span className="text-cyan-300">Digging:</span> Start digging, Collect soil, Unload soil, Fill the truck
          </div>
          <div>
            <span className="text-cyan-300">Mission:</span> Start/Pause/Resume/Restart mission, Next mission, Stop
          </div>
          <div>
            <span className="text-cyan-300">Assistant:</span> Hey AURA, Status report, How much soil collected?
          </div>
        </div>
      )}

      {/* Main AURA Panel */}
      <div className="pixel-panel rounded-xl px-3.5 py-2.5 space-y-2">
        {/* Header Row: Identity, State Badge, Waveform, Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="aura-pulse-dot shrink-0"
              style={{ backgroundColor: expr.eyeColor }}
            />
            <span className="text-xs font-black font-mono tracking-wider text-jcb-yellow">
              AURA 2.0
            </span>
            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-cyan-300">
              {currentOperation || expr.label}
            </span>
          </div>

          {/* Local Web Audio Waveform */}
          <div className="aura-waveform" aria-label="Local microphone waveform">
            {waveformBins.map((val, idx) => (
              <div
                key={idx}
                className={`aura-wave-bar ${micEnabled ? '' : 'inactive'}`}
                style={{ height: `${Math.round(val * 18)}px` }}
              />
            ))}
          </div>

          {/* Mic, Mute, Help Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleToggleMic}
              title={micEnabled ? 'Disable Microphone' : 'Enable Microphone'}
              className={`pixel-btn px-2 py-1 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 ${
                micEnabled
                  ? 'bg-cyan-400 text-black'
                  : 'bg-white/10 text-gray-200 hover:bg-white/20'
              }`}
            >
              {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              <span>{micEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={handleToggleMute}
              title={isMuted ? 'Unmute AURA Voice' : 'Mute AURA Voice'}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-300" />}
            </button>

            <button
              onClick={toggleCommandGuide}
              title="Voice Command Guide"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200"
            >
              <HelpCircle className="w-3.5 h-3.5 text-jcb-yellow" />
            </button>
          </div>
        </div>

        {/* Speech Bubble & Status */}
        <div className="rounded-lg bg-black/45 border border-white/10 px-2.5 py-1.5 text-xs space-y-0.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
            <span className="truncate">{statusMessage}</span>
            <span className="shrink-0 uppercase">
              MIC: {micPermission} •{' '}
              {speechRecognitionMode === 'on-device'
                ? 'LOCAL ASR'
                : speechRecognitionMode === 'browser-opt-in'
                ? 'VOICE ON'
                : 'TEXT/LOCAL'}
            </span>
          </div>
          {speechRecognitionMode === 'unsupported' &&
            !allowBrowserSpeechFallback &&
            hasBrowserSpeechApi && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] text-amber-300 font-mono">
                  On-device ASR unavailable. Allow browser voice?
                </span>
                <button
                  type="button"
                  onClick={() => auraVoiceController.enableBrowserSpeechWithConsent()}
                  className="px-2 py-0.5 rounded bg-cyan-400 text-black font-bold text-[10px] font-mono hover:bg-cyan-300 shrink-0"
                >
                  Allow Voice
                </button>
              </div>
            )}
          {lastTranscript && (
            <div className="text-[11px] font-mono text-gray-300 truncate">
              You: &ldquo;{lastTranscript}&rdquo;
            </div>
          )}
          <div className="text-xs font-semibold text-cyan-200 leading-snug">
            {lastResponse}
          </div>
        </div>

        {/* Local Command Input + Quick Chips (works offline without cloud ASR) */}
        <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Command AURA (e.g. 'Raise the arm', 'Start digging')..."
            className="flex-1 bg-black/50 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-lg bg-jcb-yellow text-black font-bold text-xs hover:bg-jcb-amber flex items-center gap-1"
          >
            <Send className="w-3 h-3" />
          </button>
        </form>

        <div className="flex flex-wrap gap-1">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => auraVoiceController.handleCommandText(cmd)}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-mono text-gray-300 transition"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
