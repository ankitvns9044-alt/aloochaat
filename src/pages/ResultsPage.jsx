import {
  ArrowRight,
  Award,
  Home,
  Layers,
  RotateCcw,
  Star,
  TimerOff,
  Trophy,
} from 'lucide-react';
import {
  ArcadeFrame,
  ConfettiBurst,
  CountUpNumber,
  PixelButton,
} from '../components/retro/ArcadeComponents';
import { ACHIEVEMENTS, GAME_STATES, MISSIONS } from '../game/gameplay/GameConstants';
import { useCamera } from '../hooks/useCamera';
import { useGameStore } from '../store/gameStore';
import { formatTime } from '../utils/helpers';

export function ResultsPage() {
  const score = useGameStore((s) => s.score);
  const mission = useGameStore((s) => s.mission);
  const dumperFill = useGameStore((s) => s.dumperFill);
  const successfulDigs = useGameStore((s) => s.successfulDigs);
  const successfulUnloads = useGameStore((s) => s.successfulUnloads);
  const accurateDumps = useGameStore((s) => s.accurateDumps);
  const spillsCount = useGameStore((s) => s.spillsCount);
  const obstacleHits = useGameStore((s) => s.obstacleHits);
  const maxCombo = useGameStore((s) => s.maxCombo);
  const elapsedTime = useGameStore((s) => s.elapsedTime);
  const missionTimedOut = useGameStore((s) => s.missionTimedOut);
  const scoreBreakdown = useGameStore((s) => s.scoreBreakdown);
  const lastStarsEarned = useGameStore((s) => s.lastStarsEarned);
  const bestScores = useGameStore((s) => s.bestScores);
  const unlockedMissions = useGameStore((s) => s.unlockedMissions);
  const newlyUnlockedAchievements = useGameStore((s) => s.newlyUnlockedAchievements);
  const controlMode = useGameStore((s) => s.controlMode);

  const startMission = useGameStore((s) => s.startMission);
  const setGameState = useGameStore((s) => s.setGameState);
  const { stopCamera } = useCamera();

  const missionIndex = MISSIONS.findIndex((m) => m.id === mission.id);
  const nextMission =
    missionIndex >= 0 && missionIndex + 1 < MISSIONS.length
      ? MISSIONS[missionIndex + 1]
      : null;
  const canPlayNext = Boolean(nextMission && unlockedMissions.includes(nextMission.id));

  const accuracy =
    successfulUnloads > 0
      ? Math.round((accurateDumps / successfulUnloads) * 100)
      : 0;
  const rank =
    missionTimedOut
      ? 'D'
      : lastStarsEarned >= 3
      ? 'S'
      : lastStarsEarned === 2
      ? 'A'
      : 'B';

  const bestForMission = bestScores[mission.id] || score;

  const handleHome = () => {
    stopCamera();
    setGameState(GAME_STATES.HOME);
  };

  return (
    <ArcadeFrame mode="cabinet">
      <div className="relative w-full h-full overflow-y-auto arcade-workshop-bg p-4 sm:p-8 flex items-center justify-center animate-screen-in">
        {!missionTimedOut && <ConfettiBurst count={28} />}

        <div className="relative z-20 pixel-panel-gold max-w-3xl w-full p-5 sm:p-7 space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#241A16] pb-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`p-3 border-[3px] border-[#241A16] shadow-[3px_3px_0_#241A16] ${
                  missionTimedOut ? 'bg-[#EF4444]' : 'bg-[#FFC928]'
                }`}
              >
                {missionTimedOut ? (
                  <TimerOff className="w-9 h-9 text-[#FFF0C5]" />
                ) : (
                  <Trophy className="w-9 h-9 text-[#241A16]" />
                )}
              </div>
              <div>
                <div
                  className={`inline-block px-2 py-0.5 border border-[#241A16] text-[10px] font-arcade font-bold uppercase ${
                    missionTimedOut
                      ? 'bg-[#EF4444] text-[#FFF0C5]'
                      : 'bg-[#64B947] text-[#241A16]'
                  }`}
                >
                  {missionTimedOut ? 'TIME EXPIRED' : 'MISSION ACCOMPLISHED'}
                </div>
                <h1 className="font-pixel text-base sm:text-xl text-[#FFF0C5] pixel-title-sm-shadow mt-1">
                  STAGE 0{mission.number}: {mission.title}
                </h1>
              </div>
            </div>

            <div className="px-4 py-2 wood-inset text-center">
              <div className="text-[9px] font-arcade text-[#FFF0C5]/75">ARCADE RANK</div>
              <div className="font-pixel text-3xl text-[#FFC928] pixel-title-shadow">
                {rank}
              </div>
            </div>
          </div>

          {/* Stars & Final Score */}
          <div className="cream-panel p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-arcade font-bold text-[#50301F]">FINAL SCORE</div>
              <div className="font-pixel text-3xl sm:text-4xl text-[#FF6D00] mt-1">
                <CountUpNumber value={score} /> PTS
              </div>
              <div className="inline-block mt-1.5 px-2.5 py-0.5 bg-[#64B947] border border-[#241A16] text-[11px] font-arcade font-bold text-[#241A16]">
                BEST RECORD: {bestForMission} PTS
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3 py-2 bg-[#50301F] border-[3px] border-[#241A16]">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  style={{ animationDelay: `${idx * 150}ms` }}
                  className={idx <= lastStarsEarned ? 'animate-star-pop' : ''}
                >
                  <Star
                    className={`w-9 h-9 ${
                      idx <= lastStarsEarned
                        ? 'text-[#FFC928] fill-[#FFC928] drop-shadow-[0_0_8px_rgba(255,201,40,0.85)]'
                        : 'text-[#3E2315]'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Itemized Score Breakdown */}
          {scoreBreakdown && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] font-arcade">
              <div className="p-2.5 wood-inset">
                <div className="text-[#FFF0C5]/70 text-[10px]">DIG & LOAD</div>
                <div className="text-[#FFF0C5] font-bold">+{scoreBreakdown.workScore}</div>
              </div>
              <div className="p-2.5 wood-inset">
                <div className="text-[#FFF0C5]/70 text-[10px]">CLEAR BONUS</div>
                <div className="text-[#FFC928] font-bold">+{scoreBreakdown.missionBonus}</div>
              </div>
              <div className="p-2.5 wood-inset">
                <div className="text-[#FFF0C5]/70 text-[10px]">NO SPILL</div>
                <div className="text-[#86EFAC] font-bold">+{scoreBreakdown.noSpillBonus}</div>
              </div>
              <div className="p-2.5 wood-inset">
                <div className="text-[#FFF0C5]/70 text-[10px]">NO DAMAGE</div>
                <div className="text-[#39A9F5] font-bold">+{scoreBreakdown.damageFreeBonus}</div>
              </div>
              <div className="p-2.5 wood-inset">
                <div className="text-[#FFF0C5]/70 text-[10px]">TIME BONUS</div>
                <div className="text-[#FF8A00] font-bold">+{scoreBreakdown.timeBonus}</div>
              </div>
            </div>
          )}

          {/* Performance Metrics */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] font-arcade text-center">
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">SOIL</div>
              <div className="text-[#FFF0C5] font-bold">
                {dumperFill}/{mission.targetSoilUnits}%
              </div>
            </div>
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">TIME</div>
              <div className="text-[#FFF0C5] font-bold">{formatTime(elapsedTime)}</div>
            </div>
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">DIG BITES</div>
              <div className="text-[#FFF0C5] font-bold">{successfulDigs}</div>
            </div>
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">BULLSEYE</div>
              <div className="text-[#39A9F5] font-bold">{accuracy}%</div>
            </div>
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">MAX COMBO</div>
              <div className="text-[#86EFAC] font-bold">{maxCombo}x</div>
            </div>
            <div className="p-2 wood-inset">
              <div className="text-[#FFF0C5]/65 text-[9px]">SPILL/HIT</div>
              <div className="text-[#FF8A00] font-bold">
                {spillsCount}/{obstacleHits}
              </div>
            </div>
          </div>

          {/* Newly Unlocked Rewards & Achievements */}
          {newlyUnlockedAchievements.length > 0 && (
            <div className="p-3.5 bg-[#64B947] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16] space-y-2">
              <div className="flex items-center gap-2 text-xs font-pixel text-[#241A16]">
                <Award className="w-4 h-4" />
                <span>NEW REWARDS UNLOCKED!</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {newlyUnlockedAchievements.map((id) => {
                  const ach = ACHIEVEMENTS.find((a) => a.id === id);
                  if (!ach) return null;
                  return (
                    <span
                      key={id}
                      className="px-3 py-1 bg-[#FFF0C5] border-2 border-[#241A16] text-xs font-arcade font-bold text-[#241A16]"
                    >
                      {ach.badge} {ach.title}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            {canPlayNext && (
              <PixelButton
                variant="green"
                onClick={() => startMission(nextMission.id, controlMode)}
                className="flex-1 min-w-[165px] py-3 text-xs"
              >
                <span>NEXT MISSION: {nextMission.title}</span>
                <ArrowRight className="w-4 h-4" />
              </PixelButton>
            )}

            <PixelButton
              variant="yellow"
              onClick={() => startMission(mission.id, controlMode)}
              className="flex-1 min-w-[130px] py-3 text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span>REPLAY</span>
            </PixelButton>

            <PixelButton
              variant="sky"
              onClick={() => setGameState(GAME_STATES.MISSION_SELECT)}
              className="px-4 py-3 text-xs"
            >
              <Layers className="w-4 h-4" />
              <span>MISSIONS</span>
            </PixelButton>

            <PixelButton variant="brown" onClick={handleHome} className="px-4 py-3 text-xs">
              <Home className="w-4 h-4" />
              <span>MAIN MENU</span>
            </PixelButton>
          </div>
        </div>
      </div>
    </ArcadeFrame>
  );
}
