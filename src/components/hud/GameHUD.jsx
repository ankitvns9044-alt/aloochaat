import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  Home,
  Keyboard,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Star,
  Trophy,
} from 'lucide-react';
import { CONTROL_MODES, GAME_STATES, MISSIONS } from '../../game/gameplay/GameConstants';
import { useGameControls } from '../../hooks/useGameControls';
import { useHandTracking } from '../../hooks/useHandTracking';
import { useGameStore } from '../../store/gameStore';
import { formatTime } from '../../utils/helpers';
import { CameraPreview } from '../camera/CameraPreview';
import {
  ConfettiBurst,
  CountUpNumber,
  PixelButton,
  PixelProgressBar,
} from '../retro/ArcadeComponents';

export function GameHUD() {
  const gameState = useGameStore((s) => s.gameState);
  const controlMode = useGameStore((s) => s.controlMode);
  const mission = useGameStore((s) => s.mission);
  const bucketFill = useGameStore((s) => s.bucketFill);
  const dumperFill = useGameStore((s) => s.dumperFill);
  const soilRemainingRatio = useGameStore((s) => s.soilRemainingRatio);
  const score = useGameStore((s) => s.score);
  const combo = useGameStore((s) => s.combo);
  const elapsedTime = useGameStore((s) => s.elapsedTime);
  const inDigZone = useGameStore((s) => s.inDigZone);
  const inUnloadZone = useGameStore((s) => s.inUnloadZone);
  const isAccurateZone = useGameStore((s) => s.isAccurateZone);
  const lastFeedback = useGameStore((s) => s.lastFeedback);
  const floatingPopups = useGameStore((s) => s.floatingPopups);
  const lastStarsEarned = useGameStore((s) => s.lastStarsEarned);
  const scoreBreakdown = useGameStore((s) => s.scoreBreakdown);
  const unlockedMissions = useGameStore((s) => s.unlockedMissions);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const crtEnabled = useGameStore((s) => s.crtEnabled);

  const pauseGame = useGameStore((s) => s.pauseGame);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const startMission = useGameStore((s) => s.startMission);
  const goToResults = useGameStore((s) => s.goToResults);
  const setGameState = useGameStore((s) => s.setGameState);
  const setControlMode = useGameStore((s) => s.setControlMode);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleCrt = useGameStore((s) => s.toggleCrt);

  const { isTracking, isPinching, isOpenPalm } = useHandTracking();
  const { sensitivity, deadZone, setSensitivity, setDeadZone } = useGameControls();

  const [showSettings, setShowSettings] = useState(false);
  const [pauseSettingsOpen, setPauseSettingsOpen] = useState(false);

  const dumperPct = Math.min(
    100,
    Math.round((dumperFill / Math.max(1, mission.targetSoilUnits)) * 100)
  );
  const remainingUnits = Math.max(0, mission.targetSoilUnits - dumperFill);
  const displaySeconds = mission.timeLimit
    ? Math.max(0, Math.ceil(mission.timeLimit - elapsedTime))
    : Math.floor(elapsedTime);
  const isLowTime = Boolean(mission.timeLimit && displaySeconds <= 20);

  const missionIndex = MISSIONS.findIndex((m) => m.id === mission.id);
  const nextMission =
    missionIndex >= 0 && missionIndex + 1 < MISSIONS.length
      ? MISSIONS[missionIndex + 1]
      : null;
  const canPlayNext = Boolean(nextMission && unlockedMissions.includes(nextMission.id));

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2.5 sm:p-4 z-20">
      {/* TOP BAR: Compact Wood-Brown & Construction-Yellow HUD Panels */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        {/* Top Left: Mission Objective & Dumper Loading Progress */}
        <div className="pixel-panel pointer-events-auto px-3.5 py-2.5 min-w-[235px] sm:min-w-[268px]">
          <div className="flex items-center justify-between gap-3 text-[10px] font-arcade mb-1">
            <span className="px-1.5 py-0.5 bg-[#FFC928] border border-[#241A16] text-[#241A16] font-bold">
              STAGE 0{mission.number} • {mission.title}
            </span>
            <span className="text-[#FFF0C5] font-bold">NEED: {remainingUnits}%</span>
          </div>

          <PixelProgressBar
            value={dumperPct}
            max={100}
            segments={10}
            color="green"
            label="DUMPER LOADING"
            valueText={`${dumperPct}%`}
          />

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-arcade text-[#FFF0C5]/85">
            <span>PIT SOIL: {Math.round(soilRemainingRatio * 100)}%</span>
            <span className="text-[#FFC928] font-bold">
              {dumperFill}/{mission.targetSoilUnits}%
            </span>
          </div>
        </div>

        {/* Top Center: Score Display, Bucket Fill Meter, Arcade Timer */}
        <div className="pixel-panel pointer-events-auto px-3.5 sm:px-4 py-2 flex items-center gap-3.5 sm:gap-5">
          <div>
            <div className="text-[9px] font-arcade text-[#FFF0C5]/75">SCORE</div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-pixel text-base sm:text-lg text-[#FFC928] pixel-title-sm-shadow">
                {score}
              </span>
              {combo > 1 && (
                <span className="px-1.5 py-0.5 bg-[#64B947] border border-[#241A16] text-[9px] font-arcade font-bold text-[#241A16]">
                  {combo}x
                </span>
              )}
            </div>
          </div>

          <div className="h-9 w-[3px] bg-[#241A16]" />

          <div className="min-w-[118px] sm:min-w-[136px]">
            <PixelProgressBar
              value={bucketFill}
              max={100}
              segments={4}
              color={bucketFill >= 100 ? 'orange' : 'yellow'}
              label="BUCKET FILL"
              valueText={bucketFill >= 100 ? '100% FULL!' : `${bucketFill}%`}
              heightClass="h-4"
            />
          </div>

          <div className="h-9 w-[3px] bg-[#241A16]" />

          <div className="flex items-center gap-2">
            <div
              className={`p-1.5 border-2 border-[#241A16] ${
                isLowTime ? 'bg-[#EF4444] animate-pulse' : 'bg-[#3E2315]'
              }`}
            >
              <Clock
                className={`w-4 h-4 ${isLowTime ? 'text-[#FFF0C5]' : 'text-[#39A9F5]'}`}
              />
            </div>
            <div>
              <div className="text-[9px] font-arcade text-[#FFF0C5]/75">
                {mission.timeLimit ? 'REMAIN' : 'TIME'}
              </div>
              <div
                className={`font-pixel text-xs sm:text-sm ${
                  isLowTime ? 'text-[#FF8A00]' : 'text-[#FFF0C5]'
                } pixel-title-sm-shadow`}
              >
                {formatTime(displaySeconds)}
              </div>
            </div>
          </div>
        </div>

        {/* Top Right: Tracking Indicator, Settings, Restart, Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() =>
              setControlMode(
                controlMode === CONTROL_MODES.WEBCAM
                  ? CONTROL_MODES.KEYBOARD
                  : CONTROL_MODES.WEBCAM
              )
            }
            title="Toggle Webcam / Keyboard Control Mode"
            className={`pixel-btn px-2.5 py-2 text-[10px] font-arcade font-bold flex items-center gap-1.5 cursor-pointer ${
              controlMode === CONTROL_MODES.WEBCAM
                ? isTracking
                  ? 'bg-[#64B947] text-[#241A16]'
                  : 'bg-[#FF8A00] text-[#241A16]'
                : 'bg-[#39A9F5] text-[#241A16]'
            }`}
          >
            <span
              className={`w-2 h-2 border border-[#241A16] ${
                controlMode === CONTROL_MODES.WEBCAM
                  ? isTracking
                    ? 'bg-[#22C55E] animate-pulse'
                    : 'bg-[#FFC928] animate-pulse'
                  : 'bg-[#FFF0C5]'
              }`}
            />
            {controlMode === CONTROL_MODES.WEBCAM ? (
              <Camera className="w-3.5 h-3.5" />
            ) : (
              <Keyboard className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {controlMode === CONTROL_MODES.WEBCAM
                ? isTracking
                  ? 'HAND OK'
                  : 'CAM WAIT'
                : 'KEYBOARD'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            title="Settings"
            className="pixel-btn p-2 bg-[#754326] text-[#FFF0C5] hover:bg-[#8C5130] cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => startMission(mission.id, controlMode)}
            title="Restart Mission"
            className="pixel-btn p-2 bg-[#754326] text-[#FFF0C5] hover:bg-[#8C5130] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {gameState === GAME_STATES.PLAYING ? (
            <button
              type="button"
              onClick={pauseGame}
              className="pixel-btn px-3 py-2 bg-[#FFC928] text-[#241A16] text-xs font-arcade font-bold flex items-center gap-1 cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span className="hidden sm:inline">PAUSE</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={resumeGame}
              className="pixel-btn px-3 py-2 bg-[#64B947] text-[#241A16] text-xs font-arcade font-bold flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span className="hidden sm:inline">RESUME</span>
            </button>
          )}
        </div>
      </div>

      {/* CENTER: Non-obstructive Contextual Prompts & Floating Score Popups */}
      <div className="relative flex flex-col items-center gap-2 my-auto pointer-events-none">
        {floatingPopups.map((popup) => (
          <div
            key={popup.id}
            className={`animate-float-score absolute -top-14 left-1/2 font-pixel text-sm sm:text-base pixel-title-shadow ${
              popup.color === 'emerald'
                ? 'text-[#86EFAC]'
                : popup.color === 'sky'
                ? 'text-[#39A9F5]'
                : popup.color === 'red'
                ? 'text-[#FF5E5E]'
                : 'text-[#FFC928]'
            }`}
          >
            {popup.text}
          </div>
        ))}

        {inDigZone && bucketFill < 100 && (
          <div className="px-4 py-1.5 bg-[#64B947] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16] text-[#241A16] font-arcade font-bold text-xs animate-bounce">
            {controlMode === CONTROL_MODES.KEYBOARD
              ? 'IN SOIL PIT — PRESS SPACE TO SCOOP!'
              : 'IN SOIL PIT — PINCH THUMB & INDEX TO SCOOP!'}
          </div>
        )}

        {inUnloadZone && bucketFill > 0 && (
          <div className="px-4 py-1.5 bg-[#39A9F5] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16] text-[#241A16] font-arcade font-bold text-xs animate-bounce">
            {isAccurateZone ? 'BULLSEYE ABOVE DUMPER! ' : 'ABOVE DUMPER — '}
            {controlMode === CONTROL_MODES.KEYBOARD
              ? 'PRESS SPACE TO UNLOAD!'
              : 'RELEASE PINCH TO UNLOAD!'}
          </div>
        )}

        {!inDigZone && !inUnloadZone && bucketFill >= 100 && (
          <div className="px-3.5 py-1.5 bg-[#FFC928] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16] text-[#241A16] font-arcade font-bold text-xs">
            BUCKET 100% FULL — SWING RIGHT TO DUMPER TRUCK →
          </div>
        )}

        {!inDigZone && !inUnloadZone && bucketFill < 100 && lastFeedback && (
          <div className="px-3.5 py-1 bg-[#50301F]/95 border-[3px] border-[#241A16] shadow-[0_3px_0_#241A16] text-[#FFC928] font-arcade font-bold text-[11px]">
            {lastFeedback.text}
          </div>
        )}
      </div>

      {/* BOTTOM ROW: Compact Webcam Monitor / Keyboard Card + Operator Status */}
      <div className="flex items-end justify-between gap-3">
        <div className="pointer-events-auto">
          {controlMode === CONTROL_MODES.WEBCAM ? (
            <CameraPreview compact />
          ) : (
            <div className="pixel-panel px-3.5 py-2.5 text-[11px] font-arcade space-y-1 max-w-xs">
              <div className="text-[#FFC928] font-bold flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5" />
                <span>KEYBOARD ACTIVE</span>
              </div>
              <div className="text-[#FFF0C5]">W/S: Boom • A/D: Swing • Q/E: Dipper</div>
              <div className="text-[#86EFAC] font-bold">SPACE: Close / Open Bucket</div>
            </div>
          )}
        </div>

        <div className="pixel-panel hidden sm:block px-3.5 py-2.5 text-[11px] font-arcade space-y-1 min-w-[220px]">
          <div className="flex items-center justify-between text-[#FFC928] font-bold">
            <span>OPERATOR STATUS</span>
            <span className={isTracking ? 'text-[#86EFAC]' : 'text-[#39A9F5]'}>
              {controlMode === CONTROL_MODES.KEYBOARD
                ? 'KEY-MODE'
                : isTracking
                ? 'HAND OK'
                : 'SEARCH'}
            </span>
          </div>
          <div className="flex justify-between text-[#FFF0C5]">
            <span>Bucket Clamp</span>
            <span className={isPinching ? 'text-[#86EFAC] font-bold' : 'text-[#FFF0C5]'}>
              {controlMode === CONTROL_MODES.WEBCAM
                ? isPinching
                  ? 'PINCHED'
                  : 'OPEN'
                : isPinching
                ? 'CLOSED (SPACE)'
                : 'OPEN (SPACE)'}
            </span>
          </div>
          <div className="flex justify-between text-[#FFF0C5]">
            <span>Pose State</span>
            <span className={isOpenPalm ? 'text-[#39A9F5] font-bold' : 'text-[#FFC928]'}>
              {isOpenPalm ? 'PALM HOLD' : 'ACTIVE'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick In-Game Settings Drawer */}
      {showSettings && (
        <div className="pointer-events-auto absolute top-16 right-4 pixel-panel-gold p-4 w-72 space-y-3 z-30 text-xs font-arcade animate-screen-in">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[11px] text-[#FFC928]">SITE SETTINGS</span>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="px-1.5 py-0.5 bg-[#3E2315] border border-[#241A16] text-[#FFF0C5] hover:text-[#FFC928] cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span>HAND SENSITIVITY</span>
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
            <div className="flex justify-between mb-1">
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

          <div className="grid grid-cols-2 gap-2 pt-1">
            <PixelButton variant="brown" onClick={toggleSound} className="py-1.5 text-[10px]">
              {soundEnabled ? 'SFX: ON' : 'SFX: OFF'}
            </PixelButton>
            <PixelButton variant="brown" onClick={toggleCrt} className="py-1.5 text-[10px]">
              {crtEnabled ? 'CRT: ON' : 'CRT: OFF'}
            </PixelButton>
          </div>
        </div>
      )}

      {/* MODAL OVERLAYS: TRACKING_LOST / PAUSED / MISSION_COMPLETED */}
      {(gameState === GAME_STATES.PAUSED ||
        gameState === GAME_STATES.TRACKING_LOST ||
        gameState === GAME_STATES.MISSION_COMPLETED) && (
        <div className="pointer-events-auto absolute inset-0 bg-[#241A16]/65 flex items-center justify-center p-4 z-30">
          {gameState === GAME_STATES.MISSION_COMPLETED && <ConfettiBurst count={32} />}

          <div className="relative z-20 pixel-panel-gold max-w-md w-full p-5 sm:p-6 text-center space-y-4 animate-screen-in">
            {gameState === GAME_STATES.TRACKING_LOST && (
              <>
                <div className="w-14 h-14 mx-auto bg-[#FF8A00] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16] flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-[#241A16]" />
                </div>
                <h3 className="font-pixel text-base text-[#FFC928] pixel-title-sm-shadow">
                  HAND TRACKING LOST
                </h3>
                <p className="font-readable font-semibold text-xs sm:text-sm text-[#FFF0C5] leading-relaxed">
                  Excavator hydraulics paused safely. Show your hand clearly to the camera to
                  resume, or switch to Keyboard Mode!
                </p>
                <div className="flex flex-col gap-2.5 pt-1">
                  <PixelButton
                    variant={isTracking ? 'green' : 'brown'}
                    disabled={!isTracking}
                    onClick={resumeGame}
                    className="w-full py-3 text-xs"
                  >
                    {isTracking ? 'RESUME OPERATION' : 'WAITING FOR HAND...'}
                  </PixelButton>
                  <PixelButton
                    variant="sky"
                    onClick={() => {
                      setControlMode(CONTROL_MODES.KEYBOARD);
                      resumeGame();
                    }}
                    className="w-full py-2.5 text-xs"
                  >
                    <Keyboard className="w-4 h-4" />
                    <span>SWITCH TO KEYBOARD MODE</span>
                  </PixelButton>
                </div>
              </>
            )}

            {gameState === GAME_STATES.PAUSED && (
              <>
                <div className="h-3 w-full hazard-stripe border-2 border-[#241A16]" />
                <div className="flex items-center justify-center gap-2.5">
                  <div className="p-2 bg-[#FFC928] border-2 border-[#241A16]">
                    <Pause className="w-6 h-6 text-[#241A16]" />
                  </div>
                  <h3 className="font-pixel text-lg text-[#FFF0C5] pixel-title-shadow">
                    GAME PAUSED
                  </h3>
                </div>
                <p className="font-readable font-semibold text-xs sm:text-sm text-[#FFC928]">
                  Stage 0{mission.number}: {mission.title}
                </p>

                {pauseSettingsOpen && (
                  <div className="p-3 wood-inset text-left space-y-2.5 text-xs font-arcade">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>SENSITIVITY</span>
                        <span className="text-[#FFC928]">{sensitivity.toFixed(1)}x</span>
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
                    <div className="grid grid-cols-2 gap-2">
                      <PixelButton variant="brown" onClick={toggleSound} className="py-1.5 text-[10px]">
                        {soundEnabled ? 'SFX: ON' : 'SFX: OFF'}
                      </PixelButton>
                      <PixelButton variant="brown" onClick={toggleCrt} className="py-1.5 text-[10px]">
                        {crtEnabled ? 'CRT: ON' : 'CRT: OFF'}
                      </PixelButton>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 pt-1">
                  <PixelButton variant="yellow" onClick={resumeGame} className="w-full py-3 text-xs">
                    <Play className="w-4 h-4 fill-current" />
                    <span>RESUME</span>
                  </PixelButton>
                  <PixelButton
                    variant="green"
                    onClick={() => startMission(mission.id, controlMode)}
                    className="w-full py-2.5 text-xs"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>RESTART MISSION</span>
                  </PixelButton>
                  <div className="grid grid-cols-2 gap-2.5">
                    <PixelButton
                      variant="brown"
                      onClick={() => setPauseSettingsOpen((v) => !v)}
                      className="py-2.5 text-xs"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#FFC928]" />
                      <span>SETTINGS</span>
                    </PixelButton>
                    <PixelButton
                      variant="sky"
                      onClick={() => setGameState(GAME_STATES.CALIBRATION)}
                      className="py-2.5 text-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>CALIBRATE</span>
                    </PixelButton>
                  </div>
                  <PixelButton
                    variant="red"
                    onClick={() => setGameState(GAME_STATES.HOME)}
                    className="w-full py-2.5 text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>MAIN MENU</span>
                  </PixelButton>
                </div>
              </>
            )}

            {gameState === GAME_STATES.MISSION_COMPLETED && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#64B947] border-2 border-[#241A16] text-[#241A16] text-[11px] font-arcade font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>STAGE 0{mission.number} CLEARED!</span>
                </div>

                <h3
                  className="font-pixel text-2xl sm:text-3xl text-[#FFC928]"
                  style={{
                    WebkitTextStroke: '1.5px #241A16',
                    textShadow: '0 4px 0 #B85D00, 0 6px 0 #241A16',
                  }}
                >
                  YOU DID IT!
                </h3>

                {/* Animated Glowing Star Rewards */}
                <div className="flex justify-center gap-3 py-1">
                  {[1, 2, 3].map((idx) => {
                    const earned = idx <= lastStarsEarned;
                    return (
                      <div
                        key={idx}
                        style={{ animationDelay: `${idx * 140}ms` }}
                        className={earned ? 'animate-star-pop' : ''}
                      >
                        <Star
                          className={`w-10 h-10 ${
                            earned
                              ? 'text-[#FFC928] fill-[#FFC928] drop-shadow-[0_0_12px_rgba(255,201,40,0.85)]'
                              : 'text-[#3E2315]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Animated Total Score */}
                <div className="cream-panel py-2.5 px-4">
                  <div className="text-[10px] font-arcade font-bold text-[#50301F]">TOTAL SCORE</div>
                  <div className="font-pixel text-2xl sm:text-3xl text-[#FF6D00] mt-0.5">
                    <CountUpNumber value={score} /> PTS
                  </div>
                </div>

                {/* Mission Performance Summary */}
                <div className="grid grid-cols-3 gap-2 text-[10px] font-arcade">
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/70">SOIL</div>
                    <div className="text-[#86EFAC] font-bold">
                      {dumperFill}/{mission.targetSoilUnits}%
                    </div>
                  </div>
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/70">TIME BONUS</div>
                    <div className="text-[#FFC928] font-bold">
                      +{scoreBreakdown?.timeBonus ?? 0}
                    </div>
                  </div>
                  <div className="p-2 wood-inset">
                    <div className="text-[#FFF0C5]/70">TIME</div>
                    <div className="text-[#39A9F5] font-bold">
                      {formatTime(elapsedTime)}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2.5 pt-1">
                  {canPlayNext ? (
                    <PixelButton
                      variant="green"
                      onClick={() => startMission(nextMission.id, controlMode)}
                      className="w-full py-3.5 text-xs sm:text-sm"
                    >
                      <span>NEXT MISSION: {nextMission.title}</span>
                      <ArrowRight className="w-4 h-4" />
                    </PixelButton>
                  ) : (
                    <PixelButton
                      variant="yellow"
                      onClick={goToResults}
                      className="w-full py-3.5 text-xs sm:text-sm"
                    >
                      <Trophy className="w-4 h-4" />
                      <span>VIEW SCOREBOARD & REWARDS</span>
                    </PixelButton>
                  )}

                  <div className="grid grid-cols-2 gap-2.5">
                    <PixelButton
                      variant="yellow"
                      onClick={goToResults}
                      className="py-2.5 text-xs"
                    >
                      <Trophy className="w-4 h-4" />
                      <span>SCOREBOARD</span>
                    </PixelButton>
                    <PixelButton
                      variant="brown"
                      onClick={() => setGameState(GAME_STATES.HOME)}
                      className="py-2.5 text-xs"
                    >
                      <Home className="w-4 h-4" />
                      <span>MAIN MENU</span>
                    </PixelButton>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
