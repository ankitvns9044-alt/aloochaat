import { ArrowLeft, Camera, Cpu, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { ArcadeFrame, PixelButton } from '../components/retro/ArcadeComponents';
import { VoxelWorkerSvg } from '../components/retro/ArcadeRoomDecor';
import { GAME_STATES } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';

export function PrivacyPage() {
  const setGameState = useGameStore((s) => s.setGameState);

  return (
    <ArcadeFrame mode="cabinet">
      <div className="w-full h-full overflow-y-auto arcade-workshop-bg p-4 sm:p-8 animate-screen-in">
        <div className="max-w-4xl mx-auto space-y-5">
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
              <div className="text-[10px] font-arcade font-bold text-[#64B947] uppercase">
                LOCAL SENSOR POLICY
              </div>
              <h1 className="font-pixel text-base sm:text-2xl text-[#FFF0C5] pixel-title-shadow">
                PRIVACY & INFO
              </h1>
            </div>
          </div>

          {/* Hero Guarantee Card */}
          <div className="pixel-panel-gold p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <VoxelWorkerSvg className="w-14 h-20" />
              <div className="p-3 bg-[#64B947] border-[3px] border-[#241A16] shadow-[3px_3px_0_#241A16]">
                <ShieldCheck className="w-9 h-9 text-[#241A16]" />
              </div>
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="font-pixel text-xs sm:text-sm text-[#FFC928]">
                100% LOCAL IN-BROWSER COMPUTER VISION
              </div>
              <p className="font-readable font-semibold text-xs sm:text-sm text-[#FFF0C5] leading-relaxed">
                JCB DIGGER processes all webcam video frames and MediaPipe 21-point hand landmark
                detection directly inside your own browser via WebAssembly and WebGL.
              </p>
            </div>
          </div>

          {/* Policy Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="cream-panel p-4 space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#FFC928] border-2 border-[#241A16] text-[#241A16] font-arcade font-bold text-xs">
                <Lock className="w-4 h-4" />
                <span>ZERO UPLOADS OR RECORDING</span>
              </div>
              <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-relaxed">
                No camera frames, hand landmark coordinates, audio, or screenshots are ever
                uploaded to any external server or saved to disk.
              </p>
            </div>

            <div className="cream-panel p-4 space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#39A9F5] border-2 border-[#241A16] text-[#241A16] font-arcade font-bold text-xs">
                <Cpu className="w-4 h-4" />
                <span>SELF-HOSTED AI MODEL</span>
              </div>
              <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-relaxed">
                The MediaPipe Hand Landmarker model and WASM runtime are bundled locally in this
                application and run right inside your browser tab.
              </p>
            </div>

            <div className="cream-panel p-4 space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#64B947] border-2 border-[#241A16] text-[#241A16] font-arcade font-bold text-xs">
                <Camera className="w-4 h-4" />
                <span>EXPLICIT CAMERA CONSENT</span>
              </div>
              <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-relaxed">
                Webcam access starts only when you click Enable Camera. You can toggle the camera
                off anytime or play completely without a webcam using Keyboard mode.
              </p>
            </div>

            <div className="cream-panel p-4 space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#FF8A00] border-2 border-[#241A16] text-[#241A16] font-arcade font-bold text-xs">
                <Trash2 className="w-4 h-4" />
                <span>CLEAN HARDWARE SHUTDOWN</span>
              </div>
              <p className="font-readable font-semibold text-xs sm:text-[13px] text-[#3B2214] leading-relaxed">
                Stopping the camera or returning to the main menu immediately stops all video
                tracks and clears the overlay. Local storage saves only scores, stars, and unlocks.
              </p>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="pixel-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-arcade text-[#FFF0C5]">
              ENGINE: THREE.JS + REACT THREE FIBER + MEDIAPIPE TASKS VISION
            </span>
            <PixelButton
              variant="yellow"
              onClick={() => setGameState(GAME_STATES.CALIBRATION)}
              className="px-5 py-2.5 text-xs"
            >
              <Camera className="w-4 h-4" />
              <span>OPEN CALIBRATION</span>
            </PixelButton>
          </div>
        </div>
      </div>
    </ArcadeFrame>
  );
}
