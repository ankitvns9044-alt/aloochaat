import {
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Keyboard,
  Lock,
  Play,
  Star,
  Unlock,
} from 'lucide-react';
import { ArcadeFrame, PixelButton } from '../components/retro/ArcadeComponents';
import { MissionMiniSceneSvg } from '../components/retro/ArcadeRoomDecor';
import {
  ACHIEVEMENTS,
  CONTROL_MODES,
  GAME_STATES,
  MISSIONS,
} from '../game/gameplay/GameConstants';
import { useHandTracking } from '../hooks/useHandTracking';
import { useGameStore } from '../store/gameStore';

const DIFFICULTY_BADGE = {
  ROOKIE: 'bg-[#64B947] text-[#241A16]',
  OPERATOR: 'bg-[#FFC928] text-[#241A16]',
  FOREMAN: 'bg-[#FF8A00] text-[#241A16]',
};

export function MissionSelectPage() {
  const selectedMissionId = useGameStore((s) => s.selectedMissionId);
  const controlMode = useGameStore((s) => s.controlMode);
  const unlockedMissions = useGameStore((s) => s.unlockedMissions);
  const bestScores = useGameStore((s) => s.bestScores);
  const missionStars = useGameStore((s) => s.missionStars);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);

  const selectMission = useGameStore((s) => s.selectMission);
  const setControlMode = useGameStore((s) => s.setControlMode);
  const setGameState = useGameStore((s) => s.setGameState);
  const startMission = useGameStore((s) => s.startMission);
  const unlockAllMissions = useGameStore((s) => s.unlockAllMissions);

  const { isTracking } = useHandTracking();

  const handleLaunch = (missionId) => {
    selectMission(missionId);
    if (controlMode === CONTROL_MODES.KEYBOARD) {
      startMission(missionId, CONTROL_MODES.KEYBOARD);
    } else if (isTracking) {
      startMission(missionId, CONTROL_MODES.WEBCAM);
    } else {
      setGameState(GAME_STATES.CALIBRATION);
    }
  };

  return (
    <ArcadeFrame mode="cabinet">
      <div className="w-full h-full overflow-y-auto arcade-workshop-bg p-4 sm:p-7 animate-screen-in">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PixelButton
              variant="yellow"
              onClick={() => setGameState(GAME_STATES.HOME)}
              className="px-4 py-2.5 text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO MENU</span>
            </PixelButton>

            <div className="pixel-panel px-4 py-2 text-right">
              <div className="text-[10px] font-arcade font-bold text-[#FFC928] tracking-widest">
                STAGE SELECT
              </div>
              <h1 className="font-pixel text-base sm:text-2xl text-[#FFF0C5] pixel-title-shadow">
                CONSTRUCTION MISSIONS
              </h1>
            </div>
          </div>

          {/* Control Mode Switchboard */}
          <div className="pixel-panel p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-pixel text-xs text-[#FFC928]">CONTROLLER INPUT MODE</div>
              <div className="font-readable font-semibold text-xs sm:text-sm text-[#FFF0C5] mt-1">
                {controlMode === CONTROL_MODES.WEBCAM
                  ? isTracking
                    ? 'Webcam hand tracking active and locked on!'
                    : 'Webcam mode selected — launches Calibration check first.'
                  : 'Keyboard fallback selected — play immediately with W/A/S/D + Space.'}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <PixelButton
                variant={controlMode === CONTROL_MODES.WEBCAM ? 'yellow' : 'brown'}
                onClick={() => setControlMode(CONTROL_MODES.WEBCAM)}
                className="px-4 py-2.5 text-xs"
              >
                <Camera className="w-4 h-4" />
                <span>WEBCAM HAND</span>
              </PixelButton>
              <PixelButton
                variant={controlMode === CONTROL_MODES.KEYBOARD ? 'sky' : 'brown'}
                onClick={() => setControlMode(CONTROL_MODES.KEYBOARD)}
                className="px-4 py-2.5 text-xs"
              >
                <Keyboard className="w-4 h-4" />
                <span>KEYBOARD</span>
              </PixelButton>
            </div>
          </div>

          {/* Illustrated Mission Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MISSIONS.map((m) => {
              const unlocked = unlockedMissions.includes(m.id);
              const selected = selectedMissionId === m.id;
              const stars = missionStars[m.id] || 0;
              const best = bestScores[m.id] || 0;

              return (
                <div
                  key={m.id}
                  onClick={() => unlocked && selectMission(m.id)}
                  className={`p-4 flex flex-col justify-between gap-3.5 transition-transform duration-150 ${
                    unlocked ? 'cursor-pointer hover:-translate-y-1' : 'opacity-85'
                  } ${selected && unlocked ? 'pixel-panel-gold' : 'pixel-panel'}`}
                >
                  <div className="space-y-3">
                    {/* Top Row: Stage Badge + Stars */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 border-2 border-[#241A16] font-arcade font-bold text-[10px] ${
                          DIFFICULTY_BADGE[m.difficulty] || 'bg-[#FFC928] text-[#241A16]'
                        }`}
                      >
                        STAGE 0{m.number} • {m.difficulty}
                      </span>
                      <div className="flex items-center gap-1 px-2 py-0.5 wood-inset">
                        {[1, 2, 3].map((sIdx) => (
                          <Star
                            key={sIdx}
                            className={`w-4 h-4 ${
                              sIdx <= stars
                                ? 'text-[#FFC928] fill-[#FFC928]'
                                : 'text-[#50301F]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Miniature Illustrated Construction Scene */}
                    <div className="relative">
                      <MissionMiniSceneSvg missionNumber={m.number} />
                      {!unlocked && (
                        <div className="absolute inset-0 bg-[#241A16]/55 flex items-center justify-center">
                          <div className="px-3 py-1 bg-[#50301F] border-2 border-[#FFC928] flex items-center gap-1.5 text-xs font-arcade font-bold text-[#FFC928]">
                            <Lock className="w-3.5 h-3.5" />
                            <span>LOCKED</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mission Title & Subtitle */}
                    <div>
                      <h2 className="font-pixel text-sm text-[#FFF0C5] pixel-title-sm-shadow leading-snug">
                        {m.title}
                      </h2>
                      <div className="text-[11px] font-arcade font-bold text-[#FFC928] mt-0.5">
                        {m.subtitle}
                      </div>
                    </div>

                    {/* Objective Description */}
                    <div className="cream-panel p-2.5">
                      <p className="font-readable font-semibold text-xs text-[#3B2214] leading-snug">
                        {m.description}
                      </p>
                    </div>

                    {/* Target, Timer & Reward Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-arcade">
                      <div className="p-2 wood-inset">
                        <div className="text-[#FFF0C5]/70 text-[10px]">OBJECTIVE</div>
                        <div className="text-[#FFC928] font-bold">
                          {m.targetSoilUnits / 100} LOADS ({m.targetSoilUnits}%)
                        </div>
                      </div>
                      <div className="p-2 wood-inset">
                        <div className="text-[#FFF0C5]/70 text-[10px]">SITE TIMER</div>
                        <div className="text-[#39A9F5] font-bold">
                          {m.timeLimit ? `${m.timeLimit} SEC` : 'FREE DIG'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Reward & Launch Action */}
                  <div className="space-y-2.5 pt-2 border-t-2 border-[#241A16]">
                    <div className="flex items-center justify-between text-[11px] font-arcade">
                      <span className="text-[#FFF0C5]/80">REWARD / BEST</span>
                      <span className="px-2 py-0.5 bg-[#64B947] border border-[#241A16] text-[#241A16] font-bold">
                        {best > 0 ? `${best} PTS` : `${m.starThresholds.three}+ PTS 3★`}
                      </span>
                    </div>

                    {unlocked ? (
                      <PixelButton
                        variant={selected ? 'yellow' : 'green'}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLaunch(m.id);
                        }}
                        className="w-full py-2.5 text-xs"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>
                          {controlMode === CONTROL_MODES.WEBCAM && !isTracking
                            ? 'CALIBRATE & PLAY'
                            : 'START MISSION'}
                        </span>
                      </PixelButton>
                    ) : (
                      <div className="w-full py-2.5 px-3 wood-inset text-[#FFF0C5]/60 font-arcade text-xs flex items-center justify-center gap-2">
                        <Lock className="w-3.5 h-3.5" />
                        <span>COMPLETE STAGE 0{m.number - 1}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Arcade Trophy & Achievements Shelf */}
          <div className="pixel-panel p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#FFC928]">
                <Award className="w-4 h-4" />
                <span>
                  ARCADE TROPHY SHELF ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
                </span>
              </div>

              {unlockedMissions.length < MISSIONS.length && (
                <PixelButton
                  variant="orange"
                  onClick={unlockAllMissions}
                  className="px-3 py-1.5 text-[10px]"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>UNLOCK ALL STAGES (FREE PLAY)</span>
                </PixelButton>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const earned = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-2.5 border-[3px] border-[#241A16] flex items-start gap-2.5 ${
                      earned
                        ? 'cream-panel'
                        : 'wood-inset opacity-75'
                    }`}
                  >
                    <span className="text-xl leading-none">{ach.badge}</span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`flex items-center gap-1 font-arcade font-bold text-xs truncate ${
                          earned ? 'text-[#241A16]' : 'text-[#FFF0C5]'
                        }`}
                      >
                        <span>{ach.title}</span>
                        {earned && <CheckCircle2 className="w-3.5 h-3.5 text-[#3A7D24] shrink-0" />}
                      </div>
                      <p
                        className={`font-readable font-semibold text-[11px] leading-snug mt-0.5 ${
                          earned ? 'text-[#50301F]' : 'text-[#FFF0C5]/70'
                        }`}
                      >
                        {ach.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </ArcadeFrame>
  );
}
