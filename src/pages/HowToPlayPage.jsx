import { ArrowLeft, Camera, Hand, Keyboard, Target, Trophy } from 'lucide-react';
import {
  ArcadeFrame,
  PixelButton,
  PixelDumperSvg,
  PixelExcavatorSvg,
} from '../components/retro/ArcadeComponents';
import {
  GestureIllustrationSvg,
  VoxelWorkerSvg,
} from '../components/retro/ArcadeRoomDecor';
import { GAME_STATES } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';

const WORKFLOW_STEPS = [
  {
    num: '1',
    title: 'POSITION',
    accent: 'bg-[#FFC928] text-[#241A16]',
    border: 'border-[#FFC928]',
    desc: 'Swing left & lower the boom until your bucket enters the glowing soil pit.',
    visual: <PixelExcavatorSvg className="w-12 h-9" />,
  },
  {
    num: '2',
    title: 'PINCH & DIG',
    accent: 'bg-[#64B947] text-[#241A16]',
    border: 'border-[#64B947]',
    desc: 'Pinch thumb & index together to curl the bucket and scoop soil up to 100%.',
    visual: <GestureIllustrationSvg kind="pinch" className="w-10 h-10" />,
  },
  {
    num: '3',
    title: 'LIFT & SWING',
    accent: 'bg-[#39A9F5] text-[#241A16]',
    border: 'border-[#39A9F5]',
    desc: 'Hold your pinch while raising the boom and swinging right over the dumper truck.',
    visual: <GestureIllustrationSvg kind="left-right" className="w-10 h-10" />,
  },
  {
    num: '4',
    title: 'UNLOAD',
    accent: 'bg-[#FF8A00] text-[#241A16]',
    border: 'border-[#FF8A00]',
    desc: 'Hover over the yellow dumper bed and release your pinch to dump & score!',
    visual: <PixelDumperSvg className="w-12 h-9" />,
  },
];

const GESTURE_GUIDE = [
  {
    kind: 'up-down',
    gesture: 'MOVE HAND UP / DOWN',
    action: 'Raise or lower the main hydraulic boom',
    badge: 'bg-[#FFC928] text-[#241A16]',
  },
  {
    kind: 'left-right',
    gesture: 'MOVE HAND LEFT / RIGHT',
    action: 'Swing upper excavator turret smoothly',
    badge: 'bg-[#39A9F5] text-[#241A16]',
  },
  {
    kind: 'depth',
    gesture: 'PUSH CLOSER / PULL BACK',
    action: 'Extend or curl the secondary dipper arm',
    badge: 'bg-[#64B947] text-[#241A16]',
  },
  {
    kind: 'pinch',
    gesture: 'PINCH THUMB + INDEX',
    action: 'Close bucket jaws & scoop dirt bites',
    badge: 'bg-[#64B947] text-[#241A16]',
  },
  {
    kind: 'release',
    gesture: 'RELEASE PINCH',
    action: 'Open bucket & dump soil into dumper',
    badge: 'bg-[#FF8A00] text-[#241A16]',
  },
  {
    kind: 'palm',
    gesture: 'WIDE OPEN PALM (5 FINGERS)',
    action: 'Neutral hold — freeze arm safely in place',
    badge: 'bg-[#39A9F5] text-[#241A16]',
  },
  {
    kind: 'auto-pause',
    gesture: 'HAND LOST FROM CAMERA',
    action: 'Instant safety auto-pause until hand returns',
    badge: 'bg-[#EF4444] text-[#FFF0C5]',
  },
];

export function HowToPlayPage() {
  const setGameState = useGameStore((s) => s.setGameState);

  return (
    <ArcadeFrame mode="cabinet">
      <div className="w-full h-full overflow-y-auto arcade-workshop-bg p-4 sm:p-7 animate-screen-in">
        <div className="max-w-5xl mx-auto space-y-5">
          {/* Top Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <PixelButton
              variant="yellow"
              onClick={() => setGameState(GAME_STATES.HOME)}
              className="px-4 py-2.5 text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO MENU</span>
            </PixelButton>

            <div className="flex items-center gap-3 pixel-panel px-4 py-2">
              <VoxelWorkerSvg className="w-10 h-14 hidden sm:block" />
              <div className="text-right">
                <div className="text-[10px] font-arcade font-bold text-[#FFC928] uppercase tracking-wider">
                  SITE OPERATOR MANUAL
                </div>
                <h1 className="font-pixel text-base sm:text-2xl text-[#FFF0C5] pixel-title-shadow">
                  HOW TO PLAY
                </h1>
              </div>
            </div>
          </div>

          {/* 4-Step Construction Workflow */}
          <div className="pixel-panel-gold p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="px-3 py-1 bg-[#FFC928] border-2 border-[#241A16] font-pixel text-[10px] sm:text-xs text-[#241A16]">
                THE 4-STEP DIGGING LOOP
              </span>
              <div className="flex items-center gap-2 px-3 py-1 wood-inset">
                <PixelExcavatorSvg className="w-8 h-6" />
                <span className="text-[#FFC928] font-pixel text-xs">→</span>
                <PixelDumperSvg className="w-8 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {WORKFLOW_STEPS.map((step) => (
                <div
                  key={step.num}
                  className={`cream-panel p-3.5 flex flex-col justify-between gap-2.5 border-[3px] ${step.border}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 border-2 border-[#241A16] font-arcade font-bold text-xs ${step.accent}`}
                    >
                      {step.num}. {step.title}
                    </span>
                    {step.visual}
                  </div>
                  <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-snug">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Hand Gestures & Keyboard Fallback */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Webcam Hand Gestures (Illustrated Cards) */}
            <div className="lg:col-span-7 pixel-panel p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#FFC928] font-pixel text-xs">
                  <Hand className="w-4 h-4" />
                  <span>WEBCAM HAND GESTURES</span>
                </div>
                <span className="px-2 py-0.5 bg-[#64B947] border-2 border-[#241A16] text-[10px] font-arcade font-bold text-[#241A16]">
                  21 LANDMARKS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {GESTURE_GUIDE.map((item) => (
                  <div
                    key={item.gesture}
                    className="cream-panel p-2.5 flex items-center gap-3"
                  >
                    <GestureIllustrationSvg kind={item.kind} className="w-12 h-12 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-block px-1.5 py-0.5 border border-[#241A16] font-arcade font-bold text-[10px] leading-tight ${item.badge}`}
                      >
                        {item.gesture}
                      </span>
                      <p className="font-readable font-semibold text-xs text-[#3B2214] mt-1 leading-snug">
                        {item.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Keyboard Controls + Bonus Tips */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="pixel-panel p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#39A9F5] font-pixel text-xs">
                  <Keyboard className="w-4 h-4" />
                  <span>KEYBOARD ARCADE KEYS</span>
                </div>

                <div className="space-y-2 text-xs">
                  {[
                    ['W / S or ↑ / ↓', 'Raise / Lower Boom'],
                    ['A / D or ← / →', 'Swing Turret Left / Right'],
                    ['Q / E', 'Retract / Extend Dipper'],
                    ['SPACEBAR', 'Toggle Bucket Closed / Open'],
                    ['P or ESC', 'Pause Simulation'],
                  ].map(([k, desc]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between gap-2 p-2 wood-inset"
                    >
                      <span className="px-2 py-1 bg-[#FFC928] border-2 border-[#241A16] shadow-[0_2px_0_#241A16] text-[#241A16] font-arcade font-bold text-[10px] sm:text-[11px] whitespace-nowrap">
                        {k}
                      </span>
                      <span className="font-readable font-semibold text-[#FFF0C5] text-right">
                        {desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cream-panel p-4 space-y-2 border-[3px] border-[#241A16]">
                <div className="flex items-center gap-2 px-2.5 py-1 bg-[#64B947] border-2 border-[#241A16] text-[#241A16] font-pixel text-[10px] w-fit">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>PRO OPERATOR BONUS TIPS</span>
                </div>
                <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-relaxed">
                  Center the bucket directly above the dumper bed for a{' '}
                  <span className="px-1 bg-[#39A9F5]/30 font-bold text-[#0C4A6E]">
                    +15 Bullseye Bonus
                  </span>
                  , keep your pinch locked mid-air for{' '}
                  <span className="px-1 bg-[#64B947]/35 font-bold text-[#1B4311]">
                    +30 No-Spill Bonus
                  </span>
                  , and steer clear of steel pylons on Stage 03!
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-wrap justify-between items-center gap-3 pb-2">
            <PixelButton
              variant="brown"
              onClick={() => setGameState(GAME_STATES.HOME)}
              className="px-5 py-3 text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>BACK TO MENU</span>
            </PixelButton>

            <div className="flex flex-wrap gap-3">
              <PixelButton
                variant="sky"
                onClick={() => setGameState(GAME_STATES.CALIBRATION)}
                className="px-5 py-3 text-xs"
              >
                <Camera className="w-4 h-4" />
                <span>CALIBRATE WEBCAM</span>
              </PixelButton>
              <PixelButton
                variant="yellow"
                onClick={() => setGameState(GAME_STATES.MISSION_SELECT)}
                className="px-6 py-3 text-xs"
              >
                <Target className="w-4 h-4" />
                <span>SELECT MISSION</span>
              </PixelButton>
            </div>
          </div>
        </div>
      </div>
    </ArcadeFrame>
  );
}
