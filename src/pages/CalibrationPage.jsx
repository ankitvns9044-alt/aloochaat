import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Keyboard,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { CameraPreview } from '../components/camera/CameraPreview';
import {
  ArcadeFrame,
  PixelButton,
  PixelProgressBar,
} from '../components/retro/ArcadeComponents';
import { GestureIllustrationSvg } from '../components/retro/ArcadeRoomDecor';
import { CONTROL_MODES, GAME_STATES } from '../game/gameplay/GameConstants';
import { useCamera } from '../hooks/useCamera';
import { useGameControls } from '../hooks/useGameControls';
import { useHandTracking } from '../hooks/useHandTracking';
import { liveControlBuffer, useControlStore } from '../store/controlStore';
import { useGameStore } from '../store/gameStore';
import { clamp } from '../utils/helpers';
import { handLandmarkerManager } from '../vision/HandLandmarker';

function LiveArmTestRig() {
  const [rigAngles, setRigAngles] = useState({
    turret: 0,
    boom: -22,
    dipper: 38,
    bucketClosed: false,
  });
  const manualOverrideRef = useRef({ boom: 0, dipper: 0, turret: 0, bucketClosed: null });

  useEffect(() => {
    let rafId = null;
    let state = { turret: 0, boom: -22, dipper: 38, bucketClosed: false };
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const m = manualOverrideRef.current;
      let tIn = m.turret;
      let bIn = m.boom;
      let dIn = m.dipper;
      let closed = m.bucketClosed;

      if (liveControlBuffer.isTracking) {
        if (tIn === 0) tIn = liveControlBuffer.turretInput;
        if (bIn === 0) bIn = liveControlBuffer.boomInput;
        if (dIn === 0) dIn = liveControlBuffer.dipperInput;
        if (closed === null) closed = liveControlBuffer.bucketClosed;
      } else if (liveControlBuffer.keyboard?.active) {
        tIn = liveControlBuffer.keyboard.turret;
        bIn = liveControlBuffer.keyboard.boom;
        dIn = liveControlBuffer.keyboard.dipper;
        closed = liveControlBuffer.keyboard.bucketClosed;
      } else if (closed === null) {
        closed = state.bucketClosed;
      }

      state = {
        turret: clamp(state.turret + tIn * 65 * dt, -55, 55),
        boom: clamp(state.boom - bIn * 55 * dt, -48, 12),
        dipper: clamp(state.dipper - dIn * 55 * dt, 10, 75),
        bucketClosed: closed ?? state.bucketClosed,
      };
      setRigAngles(state);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const setManual = (axis, val) => {
    manualOverrideRef.current[axis] = val;
  };

  return (
    <div className="pixel-panel p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-[11px] text-[#FFC928]">
          LIVE ARM TEST BENCH
        </span>
        <span className="px-2 py-0.5 wood-inset text-[10px] font-arcade text-[#FFF0C5]">
          TURRET {Math.round(rigAngles.turret)}° • BUCKET{' '}
          <strong className={rigAngles.bucketClosed ? 'text-[#86EFAC]' : 'text-[#39A9F5]'}>
            {rigAngles.bucketClosed ? 'CLOSED' : 'OPEN'}
          </strong>
        </span>
      </div>

      {/* Sunny Outdoor Construction Test Arena */}
      <div className="relative h-40 bg-[#39A9F5] border-[3px] border-[#241A16] shadow-[inset_0_3px_0_rgba(255,255,255,0.3)] overflow-hidden flex items-center justify-center">
        <svg viewBox="0 0 260 140" className="w-full h-full">
          {/* Sky & Clouds */}
          <rect x="0" y="0" width="260" height="106" fill="#39A9F5" />
          <rect x="18" y="16" width="38" height="10" fill="#FFFFFF" />
          <rect x="26" y="10" width="22" height="7" fill="#FFFFFF" />
          <rect x="195" y="22" width="36" height="9" fill="#FFFFFF" />
          {/* Grass Strip & Brown Earth */}
          <rect x="0" y="106" width="260" height="14" fill="#64B947" />
          <rect x="0" y="120" width="260" height="20" fill="#754326" />
          <rect x="0" y="120" width="260" height="3" fill="#50301F" />

          {/* Articulated JCB Excavator */}
          <g transform={`translate(${90 + rigAngles.turret * 0.25}, 100)`}>
            <rect x="-26" y="10" width="52" height="11" rx="2" fill="#241A16" />
            <rect x="-22" y="-5" width="44" height="16" fill="#FFC928" stroke="#241A16" strokeWidth="2" />
            <rect x="-22" y="-5" width="10" height="16" fill="#50301F" stroke="#241A16" strokeWidth="2" />
            <rect x="-15" y="-20" width="22" height="16" fill="#50301F" stroke="#241A16" strokeWidth="2" />
            <rect x="-11" y="-16" width="14" height="10" fill="#39A9F5" />
            <rect x="-8" y="-24" width="5" height="4" fill="#FF8A00" />
            {/* Boom Pivot */}
            <g transform={`translate(14, 0) rotate(${rigAngles.boom})`}>
              <rect x="0" y="-5" width="66" height="10" fill="#FFC928" stroke="#241A16" strokeWidth="2" />
              {/* Dipper Pivot */}
              <g transform={`translate(64, 0) rotate(${rigAngles.dipper})`}>
                <rect x="-4" y="0" width="9" height="46" fill="#FF8A00" stroke="#241A16" strokeWidth="2" />
                {/* Bucket Pivot */}
                <g transform={`translate(0, 44) rotate(${rigAngles.bucketClosed ? -45 : 22})`}>
                  <path
                    d="M -9 0 L 11 0 L 15 15 L -7 15 Z"
                    fill={rigAngles.bucketClosed ? '#64B947' : '#50301F'}
                    stroke="#241A16"
                    strokeWidth="2"
                  />
                </g>
              </g>
            </g>
          </g>
        </svg>

        <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#50301F]/90 border border-[#241A16] text-[9px] font-arcade text-[#FFF0C5]">
          MOVE HAND OR HOLD BUTTONS BELOW
        </div>
      </div>

      {/* Chunky Test Control Buttons */}
      <div className="grid grid-cols-3 gap-2 text-[10px] font-arcade">
        <div className="flex gap-1">
          <button
            type="button"
            onMouseDown={() => setManual('boom', 1)}
            onMouseUp={() => setManual('boom', 0)}
            onMouseLeave={() => setManual('boom', 0)}
            onTouchStart={() => setManual('boom', 1)}
            onTouchEnd={() => setManual('boom', 0)}
            className="pixel-btn flex-1 py-1.5 bg-[#FFC928] text-[#241A16] font-bold cursor-pointer"
          >
            BOOM ↑
          </button>
          <button
            type="button"
            onMouseDown={() => setManual('boom', -1)}
            onMouseUp={() => setManual('boom', 0)}
            onMouseLeave={() => setManual('boom', 0)}
            onTouchStart={() => setManual('boom', -1)}
            onTouchEnd={() => setManual('boom', 0)}
            className="pixel-btn flex-1 py-1.5 bg-[#FF8A00] text-[#241A16] font-bold cursor-pointer"
          >
            BOOM ↓
          </button>
        </div>

        <div className="flex gap-1">
          <button
            type="button"
            onMouseDown={() => setManual('dipper', -1)}
            onMouseUp={() => setManual('dipper', 0)}
            onMouseLeave={() => setManual('dipper', 0)}
            onTouchStart={() => setManual('dipper', -1)}
            onTouchEnd={() => setManual('dipper', 0)}
            className="pixel-btn flex-1 py-1.5 bg-[#39A9F5] text-[#241A16] font-bold cursor-pointer"
          >
            IN
          </button>
          <button
            type="button"
            onMouseDown={() => setManual('dipper', 1)}
            onMouseUp={() => setManual('dipper', 0)}
            onMouseLeave={() => setManual('dipper', 0)}
            onTouchStart={() => setManual('dipper', 1)}
            onTouchEnd={() => setManual('dipper', 0)}
            className="pixel-btn flex-1 py-1.5 bg-[#39A9F5] text-[#241A16] font-bold cursor-pointer"
          >
            OUT
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !rigAngles.bucketClosed;
            manualOverrideRef.current.bucketClosed = next;
            setTimeout(() => {
              manualOverrideRef.current.bucketClosed = null;
            }, 900);
          }}
          className="pixel-btn py-1.5 bg-[#64B947] text-[#241A16] font-bold cursor-pointer"
        >
          TEST BUCKET
        </button>
      </div>
    </div>
  );
}

export function CalibrationPage() {
  const setGameState = useGameStore((s) => s.setGameState);
  const startMission = useGameStore((s) => s.startMission);
  const mission = useGameStore((s) => s.mission);

  const { cameraActive, diagnostics, stopCamera } = useCamera();
  const { isTracking, handTooFar, isPinching, isOpenPalm, normalizedPos, confidence } =
    useHandTracking();
  const { sensitivity, deadZone, setSensitivity, setDeadZone } = useGameControls();

  const calibrationSteps = useControlStore((s) => s.calibrationSteps);
  const captureNeutralDepth = useControlStore((s) => s.captureNeutralDepth);
  const resetCalibrationSteps = useControlStore((s) => s.resetCalibrationSteps);

  const [showDiagnostics, setShowDiagnostics] = useState(import.meta.env.DEV);

  useEffect(() => {
    let active = true;
    const store = useControlStore.getState();
    if (!store.modelLoaded) {
      store.updateDiagnostics({ mediaPipeStatus: 'Loading' });
      handLandmarkerManager
        .initialize()
        .then(({ delegate }) => {
          if (!active) return;
          useControlStore.getState().setModelStatus({ modelLoaded: true, modelError: null });
          useControlStore.getState().updateDiagnostics({
            mediaPipeStatus: 'Initialized',
            mediaPipeDelegate: delegate,
          });
        })
        .catch((err) => {
          if (!active) return;
          const msg = err?.message || 'MediaPipe initialization failed.';
          useControlStore.getState().setModelStatus({ modelLoaded: false, modelError: msg });
          useControlStore.getState().updateDiagnostics({
            mediaPipeStatus: 'Failed',
            lastError: msg,
          });
        });
    }
    return () => {
      active = false;
    };
  }, []);

  const completedChecks = [
    calibrationSteps.handDetected,
    calibrationSteps.boomTested,
    calibrationSteps.swingTested,
    calibrationSteps.pinchTested,
  ].filter(Boolean).length;
  const calibrationPct = completedChecks * 25;
  const readyToStart = cameraActive && isTracking;

  const handleBack = () => {
    stopCamera();
    setGameState(GAME_STATES.HOME);
  };

  const gestureCards = [
    {
      done: calibrationSteps.handDetected,
      kind: 'palm',
      label: '1. Show Hand',
      hint: 'Hold palm in view',
    },
    {
      done: calibrationSteps.boomTested,
      kind: 'up-down',
      label: '2. Boom Up / Down',
      hint: 'Move hand vertically',
    },
    {
      done: calibrationSteps.swingTested,
      kind: 'left-right',
      label: '3. Swing Left / Right',
      hint: 'Sweep sideways',
    },
    {
      done: calibrationSteps.pinchTested,
      kind: 'pinch',
      label: '4. Pinch Scoop',
      hint: 'Touch thumb & index',
    },
  ];

  return (
    <ArcadeFrame mode="cabinet">
      <div className="w-full h-full overflow-y-auto arcade-workshop-bg p-4 sm:p-6 animate-screen-in">
        <div className="max-w-6xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PixelButton variant="yellow" onClick={handleBack} className="px-4 py-2.5 text-xs">
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO MENU</span>
            </PixelButton>

            <div className="pixel-panel px-4 py-2 text-right">
              <div className="text-[10px] font-arcade font-bold text-[#FFC928] uppercase">
                PRE-FLIGHT CHECK • STAGE 0{mission.number}: {mission.title}
              </div>
              <h1 className="font-pixel text-base sm:text-xl text-[#FFF0C5] pixel-title-shadow">
                CAMERA CALIBRATION
              </h1>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: Monitor Frame, Animated Gesture Cards, Progress & Diagnostics */}
            <div className="lg:col-span-6 space-y-3.5">
              <CameraPreview />

              {/* Calibration Progress + Animated Gesture Cards */}
              <div className="pixel-panel p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[11px] text-[#FFC928]">
                    CALIBRATION PROGRESS
                  </span>
                  <button
                    type="button"
                    onClick={resetCalibrationSteps}
                    className="px-2 py-0.5 wood-inset text-[10px] font-arcade text-[#FFF0C5] hover:text-[#FFC928] flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>RESET</span>
                  </button>
                </div>

                <PixelProgressBar
                  value={calibrationPct}
                  max={100}
                  segments={4}
                  color={calibrationPct === 100 ? 'green' : 'yellow'}
                  valueText={`${calibrationPct}%`}
                />

                {/* 4 Animated Gesture Cards */}
                <div className="grid grid-cols-2 gap-2">
                  {gestureCards.map((card) => (
                    <div
                      key={card.label}
                      className={`p-2 border-[3px] border-[#241A16] flex items-center gap-2.5 transition-colors ${
                        card.done ? 'bg-[#64B947] text-[#241A16]' : 'cream-panel'
                      }`}
                    >
                      <GestureIllustrationSvg kind={card.kind} className="w-10 h-10 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 font-arcade font-bold text-[11px] leading-tight">
                          <span className="truncate">{card.label}</span>
                          {card.done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                        </div>
                        <div className="font-readable font-semibold text-[10px] opacity-85">
                          {card.hint}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="px-3.5 py-2.5 bg-[#64B947] border-[3px] border-[#241A16] shadow-[0_3px_0_#241A16] font-readable font-bold text-xs text-[#241A16] flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>
                  100% Local Tracking — webcam frames never leave your browser.
                </span>
              </div>

              {/* Sensor Diagnostics Accordion */}
              <div className="pixel-panel overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowDiagnostics((v) => !v)}
                  className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-arcade font-bold text-[#FFF0C5] hover:text-[#FFC928] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#FFC928]" />
                    <span>SENSOR DIAGNOSTICS</span>
                  </span>
                  {showDiagnostics ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showDiagnostics && (
                  <div className="px-4 pb-3 pt-2 border-t-2 border-[#241A16] grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-arcade">
                    <div>
                      <span className="text-[#FFF0C5]/65">CAM: </span>
                      <span className={cameraActive ? 'text-[#86EFAC] font-bold' : 'text-[#FFC928]'}>
                        {cameraActive ? 'ON' : 'OFF'} ({diagnostics.cameraSupport})
                      </span>
                    </div>
                    <div>
                      <span className="text-[#FFF0C5]/65">PERM: </span>
                      <span className="text-[#FFF0C5] uppercase">{diagnostics.permission}</span>
                    </div>
                    <div>
                      <span className="text-[#FFF0C5]/65">RES: </span>
                      <span className={diagnostics.videoReady ? 'text-[#86EFAC]' : 'text-[#FFC928]'}>
                        {diagnostics.videoResolution}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#FFF0C5]/65">AI: </span>
                      <span
                        className={
                          diagnostics.mediaPipeStatus === 'Initialized'
                            ? 'text-[#86EFAC]'
                            : 'text-[#FFC928]'
                        }
                      >
                        {diagnostics.mediaPipeStatus}
                        {diagnostics.mediaPipeDelegate ? ` (${diagnostics.mediaPipeDelegate})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#FFF0C5]/65">LANDMARKS: </span>
                      <span className="text-[#FFF0C5]">
                        {diagnostics.detectedHands}/{diagnostics.landmarkCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#FFF0C5]/65">FPS: </span>
                      <span className="text-[#FFF0C5]">{diagnostics.detectionFps}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Arm Test Bench, Telemetry, Sensitivity & Start Mission */}
            <div className="lg:col-span-6 space-y-3.5">
              <LiveArmTestRig />

              {/* Tracking Indicators + Radar + Sensitivity Controls */}
              <div className="pixel-panel p-4 space-y-3.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-arcade">
                  <div
                    className={`p-2 border-2 border-[#241A16] ${
                      isTracking && !handTooFar
                        ? 'bg-[#64B947] text-[#241A16]'
                        : 'bg-[#FFC928] text-[#241A16]'
                    }`}
                  >
                    <div className="text-[9px] font-bold opacity-80">TRACKING</div>
                    <div className="font-bold">
                      {isTracking ? (handTooFar ? 'TOO FAR' : 'GREEN OK') : 'WAITING'}
                    </div>
                  </div>
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/65 text-[9px]">BUCKET</div>
                    <div className={isPinching ? 'text-[#86EFAC] font-bold' : 'text-[#FFF0C5] font-bold'}>
                      {isPinching ? 'PINCH' : 'OPEN'}
                    </div>
                  </div>
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/65 text-[9px]">POSE</div>
                    <div className="text-[#39A9F5] font-bold">
                      {!isTracking ? '—' : isOpenPalm ? 'HOLD' : 'STEER'}
                    </div>
                  </div>
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/65 text-[9px]">CONF</div>
                    <div className="text-[#FFC928] font-bold">
                      {isTracking ? `${Math.round(confidence * 100)}%` : '0%'}
                    </div>
                  </div>
                </div>

                {/* Crosshair Radar + Sensitivity Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <div className="flex justify-between text-[10px] font-arcade text-[#FFF0C5] mb-1">
                      <span>HAND RADAR</span>
                      <span className="text-[#FFC928]">
                        X:{normalizedPos.x.toFixed(2)} Y:{normalizedPos.y.toFixed(2)}
                      </span>
                    </div>
                    <div className="relative h-24 bg-[#3E2315] border-[3px] border-[#241A16] overflow-hidden">
                      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#754326]" />
                      <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#754326]" />
                      <div
                        className="absolute w-4 h-4 -ml-2 -mt-2 bg-[#FFC928] border-2 border-[#241A16] shadow-[0_0_8px_#FFC928]"
                        style={{
                          left: `${50 + normalizedPos.x * 44}%`,
                          top: `${50 - normalizedPos.y * 44}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs font-arcade">
                    <div className="flex items-center justify-between text-[#FFC928] font-bold">
                      <span className="flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5" />
                        <span>SENSITIVITY</span>
                      </span>
                      <button
                        type="button"
                        onClick={captureNeutralDepth}
                        disabled={!isTracking}
                        className="px-2 py-0.5 bg-[#39A9F5] border-2 border-[#241A16] text-[10px] text-[#241A16] font-bold disabled:opacity-45 flex items-center gap-1 cursor-pointer"
                      >
                        <Crosshair className="w-3 h-3" />
                        <span>ZERO DEPTH</span>
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-[#FFF0C5] mb-1">
                        <span>SPEED</span>
                        <span className="text-[#FFC928] font-bold">{sensitivity.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.6"
                        max="1.8"
                        step="0.1"
                        value={sensitivity}
                        onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                        className="w-full arcade-slider"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-[#FFF0C5] mb-1">
                        <span>DEAD ZONE</span>
                        <span className="text-[#FFC928] font-bold">{Math.round(deadZone * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.25"
                        step="0.01"
                        value={deadZone}
                        onChange={(e) => setDeadZone(parseFloat(e.target.value))}
                        className="w-full arcade-slider"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Large START MISSION CTA + Keyboard Fallback */}
              <div className="space-y-2.5">
                <PixelButton
                  variant={readyToStart ? 'green' : 'yellow'}
                  disabled={!readyToStart}
                  onClick={() => startMission(mission.id, CONTROL_MODES.WEBCAM)}
                  className="w-full py-4 text-sm sm:text-base"
                >
                  {readyToStart ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>START MISSION ({mission.title})</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      <span>START MISSION (ENABLE CAM & HAND)</span>
                    </>
                  )}
                </PixelButton>

                <PixelButton
                  variant="brown"
                  onClick={() => startMission(mission.id, CONTROL_MODES.KEYBOARD)}
                  className="w-full py-2.5 text-xs"
                >
                  <Keyboard className="w-4 h-4 text-[#39A9F5]" />
                  <span>PLAY WITHOUT WEBCAM (KEYBOARD MODE)</span>
                </PixelButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ArcadeFrame>
  );
}
