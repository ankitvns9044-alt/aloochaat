import { useRef } from 'react';
import { Camera, Gamepad2, Info, Monitor, Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import { PixelButton, PixelJcbLogo } from '../components/retro/ArcadeComponents';
import { ArcadeRoomScene } from '../game/room/ArcadeRoomScene';
import { GAME_STATES } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';

export function HomePage() {
  const overlayRef = useRef(null);
  const setGameState = useGameStore((s) => s.setGameState);
  const bestScores = useGameStore((s) => s.bestScores);
  const crtEnabled = useGameStore((s) => s.crtEnabled);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleCrt = useGameStore((s) => s.toggleCrt);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const totalBest = Object.values(bestScores).reduce((sum, v) => sum + v, 0);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#3B2214]">
      {/* Real 3D Voxel Arcade Room + Central 3D CRT TV + Live 3D Construction World */}
      <ArcadeRoomScene
        overlayRef={overlayRef}
        onToggleCrt={toggleCrt}
        onToggleSound={toggleSound}
      />

      {/* Interactive UI Anchored Precisely Inside the 3D CRT TV Screen Bounds */}
      <div
        ref={overlayRef}
        className="pointer-events-none fixed z-20 overflow-hidden flex flex-col items-center justify-between px-2.5 py-1.5 sm:px-5 sm:py-2.5"
        style={{ left: '16%', top: '12%', width: '68%', height: '66%' }}
      >
        {/* Optional CRT Scanlines & Vignette Exclusively Inside the 3D TV Glass */}
        {crtEnabled && (
          <>
            <div className="crt-scanlines absolute inset-0 z-30" />
            <div className="crt-vignette absolute inset-0 z-30" />
          </>
        )}

        {/* Top Corner Compact Badges (Hidden on ultra-small mobile TV glass so buttons have generous room) */}
        <div className="relative z-20 w-full hidden sm:flex items-center justify-between gap-2 text-[10px] font-arcade">
          <div className="pointer-events-auto flex items-center gap-1">
            <button
              type="button"
              onClick={toggleCrt}
              title="Toggle CRT Scanlines"
              className={`px-1.5 py-0.5 border-2 border-[#241A16] font-bold flex items-center gap-1 cursor-pointer ${
                crtEnabled
                  ? 'bg-[#39A9F5]/90 text-[#241A16]'
                  : 'bg-[#50301F]/90 text-[#FFF0C5]'
              }`}
            >
              <Monitor className="w-2.5 h-2.5" />
              <span className="hidden md:inline">CRT</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              title="Toggle Arcade Sound"
              className={`px-1.5 py-0.5 border-2 border-[#241A16] font-bold flex items-center gap-1 cursor-pointer ${
                soundEnabled
                  ? 'bg-[#FFC928]/95 text-[#241A16]'
                  : 'bg-[#50301F]/90 text-[#FFF0C5]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-2.5 h-2.5" />
              ) : (
                <VolumeX className="w-2.5 h-2.5" />
              )}
              <span className="hidden md:inline">{soundEnabled ? 'SFX' : 'MUTE'}</span>
            </button>
          </div>

          <div className="px-2 py-0.5 bg-[#50301F]/90 border-2 border-[#241A16] shadow-[2px_2px_0_#241A16] flex items-center gap-1 text-[#FFF0C5] font-bold">
            <Trophy className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FFC928]" />
            <span>HI {String(totalBest).padStart(5, '0')}</span>
          </div>
        </div>

        {/* Upper-Middle Logo + Vertically Stacked 4 Arcade Menu Buttons */}
        <div className="relative z-20 flex flex-col items-center justify-center text-center my-auto w-full">
          <PixelJcbLogo tvResponsive />

          <div className="pointer-events-auto mt-1 sm:mt-3.5 w-[64%] max-w-[258px] min-w-[164px] flex flex-col gap-1 sm:gap-2">
            <PixelButton
              variant="yellow"
              onClick={() => setGameState(GAME_STATES.MISSION_SELECT)}
              className="w-full py-1 sm:py-2.5 text-[10px] sm:text-sm animate-play-cta"
            >
              <Play className="w-3 h-3 sm:w-5 sm:h-5 fill-current" />
              <span>PLAY GAME</span>
            </PixelButton>

            <PixelButton
              variant="brown"
              onClick={() => setGameState(GAME_STATES.HOW_TO_PLAY)}
              className="w-full py-0.5 sm:py-2 text-[9px] sm:text-xs"
            >
              <Gamepad2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFF0C5]" />
              <span>HOW TO PLAY</span>
            </PixelButton>

            <PixelButton
              variant="brown"
              onClick={() => setGameState(GAME_STATES.CALIBRATION)}
              className="w-full py-0.5 sm:py-2 text-[9px] sm:text-xs"
            >
              <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFF0C5]" />
              <span>CALIBRATE CAMERA</span>
            </PixelButton>

            <PixelButton
              variant="brown"
              onClick={() => setGameState(GAME_STATES.PRIVACY)}
              className="w-full py-0.5 sm:py-2 text-[9px] sm:text-xs"
            >
              <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFF0C5]" />
              <span>PRIVACY & INFO</span>
            </PixelButton>
          </div>
        </div>

        {/* Bottom Spacer so Left Excavator & Right Dumper + Barriers Stay Uncovered */}
        <div className="h-0.5 sm:h-3" />
      </div>
    </div>
  );
}
