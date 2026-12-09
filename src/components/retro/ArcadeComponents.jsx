import { useEffect, useState } from 'react';
import { Monitor, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../../audio/SoundEngine';
import { useGameStore } from '../../store/gameStore';
import {
  ArcadeJoystickLeft,
  ArcadeJoystickRight,
  FramedExcavatorArt,
  PixelHeadphonesSvg,
  PottedVoxelPlantSvg,
  VoxelLanternSvg,
  VoxelTrophyShelfProps,
  VoxelWorkerSvg,
} from './ArcadeRoomDecor';

export function PixelExcavatorSvg({ className = 'w-16 h-12' }) {
  return (
    <svg
      viewBox="0 0 36 26"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Tracks */}
      <rect x="2" y="19" width="15" height="5" fill="#241A16" />
      <rect x="3" y="20" width="13" height="3" fill="#3E271E" />
      <rect x="4" y="21" width="2" height="2" fill="#FFC928" />
      <rect x="9" y="21" width="2" height="2" fill="#945834" />
      <rect x="13" y="21" width="2" height="2" fill="#FFC928" />
      {/* Body & Counterweight */}
      <rect x="2" y="13" width="14" height="6" fill="#FFC928" stroke="#241A16" strokeWidth="1" />
      <rect x="2" y="13" width="4" height="6" fill="#50301F" />
      <rect x="3" y="15" width="2" height="2" fill="#FF8A00" />
      {/* Cab */}
      <rect x="6" y="7" width="8" height="6" fill="#50301F" />
      <rect x="7" y="8" width="5" height="4" fill="#39A9F5" />
      <rect x="5" y="6" width="10" height="1" fill="#FFC928" />
      {/* Beacon */}
      <rect x="8" y="4" width="2" height="2" fill="#FF8A00" />
      {/* Articulated Boom & Dipper */}
      <rect x="15" y="10" width="4" height="4" fill="#FF8A00" />
      <rect x="18" y="6" width="4" height="5" fill="#FFC928" />
      <rect x="21" y="3" width="6" height="4" fill="#FFC928" />
      <rect x="25" y="5" width="4" height="8" fill="#FF8A00" />
      {/* Bucket */}
      <rect x="24" y="13" width="7" height="5" fill="#50301F" />
      <rect x="22" y="15" width="3" height="2" fill="#FFC928" />
      <rect x="25" y="18" width="6" height="2" fill="#241A16" />
    </svg>
  );
}

export function PixelDumperSvg({ className = 'w-16 h-12' }) {
  return (
    <svg
      viewBox="0 0 34 24"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Dirt Pile */}
      <rect x="12" y="6" width="13" height="3" fill="#754326" />
      <rect x="14" y="4" width="9" height="2" fill="#9E5E36" />
      {/* Dump Bed */}
      <rect x="10" y="9" width="20" height="7" fill="#FFC928" stroke="#241A16" strokeWidth="1" />
      <rect x="11" y="10" width="18" height="2" fill="#FF8A00" />
      {/* Cab */}
      <rect x="2" y="10" width="8" height="6" fill="#FFC928" stroke="#241A16" strokeWidth="1" />
      <rect x="3" y="11" width="5" height="3" fill="#39A9F5" />
      <rect x="2" y="9" width="7" height="1" fill="#FFF0C5" />
      {/* Chassis */}
      <rect x="2" y="16" width="28" height="2" fill="#50301F" />
      {/* Wheels */}
      <rect x="4" y="17" width="5" height="5" fill="#241A16" />
      <rect x="6" y="19" width="1" height="1" fill="#FFC928" />
      <rect x="16" y="17" width="5" height="5" fill="#241A16" />
      <rect x="18" y="19" width="1" height="1" fill="#FFC928" />
      <rect x="23" y="17" width="5" height="5" fill="#241A16" />
      <rect x="25" y="19" width="1" height="1" fill="#FFC928" />
    </svg>
  );
}

export function PixelJcbLogo({ compact = false, tvResponsive = false }) {
  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {/* Top row: Metallic Light-Grey/White "JCB" + Integrated Excavator Arm */}
      <div className="relative flex items-end justify-center leading-none">
        <span
          className={`font-pixel font-bold tracking-wider text-[#F1F5F9] ${
            compact
              ? 'text-2xl sm:text-3xl'
              : tvResponsive
              ? 'text-[clamp(16px,2.9vw,42px)]'
              : 'text-3xl sm:text-5xl md:text-[54px]'
          }`}
          style={{
            paintOrder: 'stroke fill',
            WebkitTextStroke: compact ? '4px #241A16' : '6px #241A16',
            textShadow: '0 4px 0 #94A3B8, 0 6px 0 #241A16',
          }}
        >
          JCB
        </span>

        {/* Pixel Excavator Boom & Bucket perched into the JCB logo */}
        <svg
          viewBox="0 0 46 30"
          className={
            compact
              ? 'w-11 h-8 -ml-2 -mb-1'
              : tvResponsive
              ? 'w-[clamp(36px,5.2vw,82px)] h-[clamp(24px,3.6vw,54px)] -ml-1.5 -mb-1 drop-shadow-[3px_3px_0_#241A16]'
              : 'w-16 h-11 sm:w-22 sm:h-14 md:w-24 md:h-16 -ml-2 sm:-ml-3 -mb-1 sm:-mb-2 drop-shadow-[3px_3px_0_#241A16]'
          }
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Boom Base */}
          <rect x="2" y="18" width="10" height="8" fill="#50301F" />
          <rect x="4" y="14" width="9" height="8" fill="#FF8A00" />
          {/* Rising Boom */}
          <rect x="10" y="6" width="10" height="10" fill="#FFC928" />
          <rect x="17" y="2" width="13" height="7" fill="#FFC928" />
          <rect x="19" y="3" width="9" height="2" fill="#FFF0C5" />
          {/* Hydraulic piston */}
          <rect x="13" y="12" width="9" height="3" fill="#E2E8F0" />
          {/* Dipper Arm */}
          <rect x="27" y="6" width="7" height="12" fill="#FF8A00" />
          <rect x="29" y="8" width="3" height="9" fill="#FFC928" />
          {/* Bucket */}
          <rect x="28" y="17" width="12" height="8" fill="#50301F" />
          <rect x="26" y="19" width="4" height="4" fill="#FFC928" />
          <rect x="30" y="24" width="11" height="3" fill="#241A16" />
          {/* Soil bits */}
          <rect x="34" y="15" width="4" height="3" fill="#754326" />
        </svg>
      </div>

      {/* Bottom row: Giant Solid Extruded Construction Yellow/Orange DIGGER */}
      <div
        className={`font-pixel font-bold tracking-wider leading-none mt-0.5 text-[#FFC928] ${
          compact
            ? 'text-2xl sm:text-3xl'
            : tvResponsive
            ? 'text-[clamp(17px,3.2vw,46px)]'
            : 'text-3xl sm:text-5xl md:text-[56px]'
        }`}
        style={{
          paintOrder: 'stroke fill',
          WebkitTextStroke: compact ? '4px #241A16' : '7px #241A16',
          textShadow: compact
            ? '0 3px 0 #D96500, 0 5px 0 #241A16'
            : '0 4px 0 #E07000, 0 7px 0 #241A16, 3px 7px 0 #241A16',
        }}
      >
        DIGGER
      </div>

      {!compact && (
        <div
          className={`mt-1 sm:mt-2 px-2.5 sm:px-3 py-0.5 bg-[#3E2315]/95 border-2 border-[#241A16] shadow-[2px_3px_0_#241A16] font-arcade font-bold tracking-wider text-[#FFF0C5] uppercase ${
            tvResponsive ? 'text-[clamp(6.5px,0.85vw,11px)]' : 'text-[10px] sm:text-xs'
          }`}
        >
          HAND-CONTROLLED CONSTRUCTION SIMULATOR
        </div>
      )}
    </div>
  );
}

const BTN_VARIANTS = {
  yellow:
    'bg-gradient-to-b from-[#FFE055] via-[#FFC928] to-[#FF9B00] text-[#241A16] hover:from-[#FFF088]',
  brown:
    'bg-gradient-to-b from-[#7F4A2B] to-[#50301F] text-[#FFF0C5] hover:from-[#945834]',
  dark:
    'bg-gradient-to-b from-[#754326] to-[#50301F] text-[#FFF0C5] hover:from-[#8C5130]',
  orange:
    'bg-gradient-to-b from-[#FFA726] to-[#FF6D00] text-[#241A16] hover:from-[#FFB74D]',
  green:
    'bg-gradient-to-b from-[#7CD957] to-[#4E9F33] text-[#241A16] hover:from-[#92E66E]',
  red:
    'bg-gradient-to-b from-[#FF5E5E] to-[#C62828] text-[#FFF0C5] hover:from-[#FF7A7A]',
  sky:
    'bg-gradient-to-b from-[#6CC4FF] to-[#268CE0] text-[#241A16] hover:from-[#8CD1FF]',
  cream:
    'bg-gradient-to-b from-[#FFF7DF] to-[#F2D99B] text-[#241A16] hover:from-[#FFFFFF]',
};

export function PixelButton({
  children,
  onClick,
  variant = 'yellow',
  disabled = false,
  className = '',
  type = 'button',
  title,
}) {
  const handleClick = (e) => {
    if (disabled) return;
    soundEngine.playClick();
    if (onClick) onClick(e);
  };

  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={handleClick}
      className={`pixel-btn font-arcade font-bold tracking-wider uppercase flex items-center justify-center gap-2.5 ${
        BTN_VARIANTS[variant] || BTN_VARIANTS.yellow
      } ${disabled ? 'opacity-50 cursor-not-allowed grayscale-[45%]' : 'cursor-pointer'} ${className}`}
    >
      {children}
    </button>
  );
}

export function PixelProgressBar({
  value = 0,
  max = 100,
  segments = 8,
  color = 'yellow',
  label,
  valueText,
  heightClass = 'h-3.5',
}) {
  const ratio = Math.max(0, Math.min(1, value / Math.max(1, max)));
  const filledCount = Math.round(ratio * segments);
  const fillClass =
    color === 'green'
      ? 'bg-gradient-to-b from-[#8CE864] to-[#4FA333] border-[#241A16]'
      : color === 'sky'
      ? 'bg-gradient-to-b from-[#72CAFF] to-[#268CE0] border-[#241A16]'
      : color === 'orange'
      ? 'bg-gradient-to-b from-[#FFB347] to-[#FF6D00] border-[#241A16]'
      : 'bg-gradient-to-b from-[#FFE266] to-[#FF9B00] border-[#241A16]';

  return (
    <div className="w-full">
      {(label || valueText) && (
        <div className="flex items-center justify-between text-[11px] font-arcade mb-1">
          <span className="text-[#FFF0C5] font-bold uppercase">{label}</span>
          <span className="text-[#FFC928] font-bold">{valueText}</span>
        </div>
      )}
      <div
        className="grid gap-1 p-1 bg-[#3A2013] border-2 border-[#241A16] shadow-[inset_0_2px_0_rgba(0,0,0,0.45)]"
        style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: segments }, (_, i) => (
          <div
            key={i}
            className={`${heightClass} border transition-all duration-150 ${
              i < filledCount
                ? `${fillClass} shadow-[inset_0_2px_0_rgba(255,255,255,0.45)]`
                : 'bg-[#543220]/70 border-[#241A16]/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ['#FFC928', '#FF8A00', '#64B947', '#39A9F5', '#FFF0C5', '#EF4444'];

export function ConfettiBurst({ count = 28 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const left = ((i * 37 + 11) % 96) + 2;
        const delay = ((i * 19) % 24) * 0.1;
        const duration = 2.1 + ((i * 13) % 14) * 0.12;
        const size = i % 3 === 0 ? 10 : 7;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        return (
          <span
            key={i}
            className="animate-confetti absolute -top-4 border border-[#241A16]"
            style={{
              left: `${left}%`,
              width: `${size}px`,
              height: `${size}px`,
              backgroundColor: color,
              '--fall-delay': `${delay}s`,
              '--fall-duration': `${duration}s`,
            }}
          />
        );
      })}
    </div>
  );
}

export function CountUpNumber({ value = 0, durationMs = 850 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (target <= 0) {
      setDisplay(0);
      return;
    }
    let rafId = null;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, durationMs]);

  return <>{display}</>;
}

function SpeakerVentGrid() {
  return (
    <div className="grid grid-cols-5 gap-1" aria-hidden="true">
      {Array.from({ length: 10 }, (_, idx) => (
        <span key={idx} className="w-1.5 h-1.5 bg-[#241A16] border-b border-[#6C4B3B]/40" />
      ))}
    </div>
  );
}

/**
 * Physical Retro CRT Television & Arcade Room Shell.
 * - mode="room": full-screen colorful retro gaming room around the centerpiece CRT TV (for HomePage).
 * - mode="cabinet": full-bleed chunky wooden/dark-brown CRT arcade monitor frame (for gameplay & inner screens).
 */
export function ArcadeFrame({ children, showBezel = true, mode = 'cabinet' }) {
  const crtEnabled = useGameStore((s) => s.crtEnabled);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleCrt = useGameStore((s) => s.toggleCrt);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const isRoom = mode === 'room';

  const handlePointerMove = (e) => {
    if (!isRoom) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  return (
    <div
      onMouseMove={isRoom ? handlePointerMove : undefined}
      onMouseLeave={isRoom ? () => setParallax({ x: 0, y: 0 }) : undefined}
      className={`relative w-full h-full overflow-hidden flex flex-col items-center justify-center ${
        isRoom ? 'wood-wall-bg p-2 sm:p-4 lg:p-6' : 'bg-[#3B2214] p-1.5 sm:p-2.5'
      }`}
    >
      {/* Warm Room Ambient Lighting & Wooden Floor when in Room Mode */}
      {isRoom && (
        <>
          {/* Sunlit Left Window Glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 10% 24%, rgba(57,169,245,0.34), transparent 38%), radial-gradient(circle at 50% 8%, rgba(255,201,40,0.22), transparent 45%), radial-gradient(circle at 92% 72%, rgba(255,138,0,0.24), transparent 36%)',
            }}
          />

          {/* Wooden Desk / Floor Horizon Strip */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[19%] bg-gradient-to-b from-[#6A3D23] to-[#422313] border-t-4 border-[#241A16]">
            {/* Plank Seams */}
            <div className="absolute inset-x-0 top-1/3 h-0.5 bg-[#241A16]/40" />
            <div className="absolute inset-x-0 top-2/3 h-0.5 bg-[#241A16]/50" />
            {/* Center Checkered Red/Orange Woven Rug */}
            <div className="mx-auto mt-1 w-[56%] max-w-[540px] h-[88%] bg-[#B91C1C] border-4 border-[#241A16] shadow-[0_4px_0_#241A16] overflow-hidden grid grid-cols-12 grid-rows-4 opacity-95">
              {Array.from({ length: 48 }, (_, idx) => {
                const palette = ['#DC2626', '#EA580C', '#F59E0B', '#991B1B', '#D97706'];
                return (
                  <div
                    key={idx}
                    style={{ backgroundColor: palette[(idx * 7 + (idx >> 2)) % palette.length] }}
                  />
                );
              })}
            </div>
          </div>

          {/* Left Wall Props: Window + Hanging Vines + Shelf with Worker Figurine, Plant & Lantern */}
          <div
            className="hidden md:flex flex-col justify-between pointer-events-none absolute left-2 lg:left-5 top-3 bottom-24 w-36 lg:w-44 z-0 transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${parallax.x * -7}px, ${parallax.y * -5}px, 0)`,
            }}
          >
            {/* Sunlit Multi-pane Window */}
            <div className="relative bg-[#39A9F5] border-4 border-[#241A16] shadow-[4px_5px_0_#241A16] h-44 lg:h-52 overflow-hidden">
              {/* Sky clouds & green outdoor hills */}
              <div className="absolute top-4 left-3 w-10 h-3 bg-white" />
              <div className="absolute top-10 right-3 w-12 h-3 bg-white/95" />
              <div className="absolute bottom-0 inset-x-0 h-14 bg-[#64B947] border-t-4 border-[#499832]" />
              <div className="absolute bottom-10 left-4 w-10 h-10 bg-[#499832]" />
              {/* Wooden Window Mullions */}
              <div className="absolute inset-0 border-4 border-[#50301F]" />
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 bg-[#50301F]" />
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-[#50301F]" />
              {/* Sunbeam overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#FFF0C5]/35 via-transparent to-transparent" />
            </div>

            {/* Hanging Voxel Vine from Window Top */}
            <div className="absolute -top-2 left-2 flex gap-2">
              <div className="w-3 h-16 bg-[#64B947] border-2 border-[#241A16]" />
              <div className="w-3 h-24 bg-[#499832] border-2 border-[#241A16]" />
            </div>

            {/* Wooden Ledge with Potted Plant, Worker Figurine & Glowing Lantern */}
            <div className="relative mt-auto">
              <div className="flex items-end justify-around px-1 -mb-1">
                <PottedVoxelPlantSvg className="w-11 h-12" />
                <VoxelWorkerSvg className="w-16 h-24 drop-shadow-[3px_3px_0_#241A16]" />
              </div>
              <div className="h-5 bg-[#8C5130] border-[3px] border-[#241A16] shadow-[0_5px_0_#241A16]" />
              {/* Bottom-left Glowing Lantern */}
              <div className="mt-2 ml-1 flex items-center gap-2">
                <VoxelLanternSvg className="w-12 h-14" />
              </div>
            </div>
          </div>

          {/* Right Wall Props: Trophy Shelf, Framed Excavator Art, Headphones & Lantern */}
          <div
            className="hidden md:flex flex-col justify-between items-end pointer-events-none absolute right-2 lg:right-5 top-3 bottom-24 w-36 lg:w-44 z-0 transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${parallax.x * -7}px, ${parallax.y * -5}px, 0)`,
            }}
          >
            {/* Hanging Vine Top Right */}
            <div className="flex gap-1.5 mr-3 -mt-2">
              <div className="w-3 h-14 bg-[#499832] border-2 border-[#241A16]" />
              <div className="w-3 h-20 bg-[#64B947] border-2 border-[#241A16]" />
            </div>

            {/* Top Wooden Shelf with Mascot, Books & Gold Trophy */}
            <div className="w-full">
              <VoxelTrophyShelfProps />
              <div className="h-4 bg-[#8C5130] border-[3px] border-[#241A16] shadow-[0_4px_0_#241A16]" />
            </div>

            {/* Framed Excavator Picture & Headphones */}
            <div className="w-full flex items-center justify-between gap-2 pl-2">
              <PixelHeadphonesSvg className="w-11 h-14 drop-shadow-[2px_3px_0_#241A16]" />
              <FramedExcavatorArt />
            </div>

            {/* Right Desk Glowing Lantern */}
            <div className="mr-2">
              <VoxelLanternSvg className="w-12 h-14" />
            </div>
          </div>

          {/* Two Warm Ceiling Lanterns & Hanging Vines Flanking Top of TV */}
          <div
            className="hidden sm:flex pointer-events-none items-center justify-between w-full max-w-[780px] -mb-2 z-10 px-8"
            style={{
              transform: `translate3d(${parallax.x * -4}px, ${parallax.y * -3}px, 0)`,
            }}
          >
            <div className="flex items-start gap-3">
              <VoxelLanternSvg className="w-11 h-12" />
              <div className="hidden lg:block w-3 h-8 bg-[#64B947] border-2 border-[#241A16]" />
            </div>
            <div className="px-4 py-1 bg-[#50301F] border-[3px] border-[#241A16] shadow-[0_3px_0_#241A16] text-[10px] font-arcade text-[#FFC928] tracking-widest">
              ARCADE CABINET • MODEL JCB-88
            </div>
            <div className="flex items-start gap-3">
              <div className="hidden lg:block w-3 h-10 bg-[#499832] border-2 border-[#241A16]" />
              <VoxelLanternSvg className="w-11 h-12" />
            </div>
          </div>
        </>
      )}

      {/* CENTERPIECE CHUNKY PURPLE-BROWN CRT TELEVISION FRAME */}
      <div
        className={`relative z-10 flex flex-col w-full ${
          isRoom
            ? 'max-w-[920px] flex-1 max-h-[82vh] sm:max-h-[80vh]'
            : 'flex-1 h-full'
        }`}
      >
        {/* TV Outer Voxel Shell */}
        <div
          className={`relative flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-[#4D3A3E] via-[#3E2E31] to-[#2B1F21] ${
            showBezel
              ? 'p-1.5 sm:p-2.5 border-[4px] border-[#241A16] rounded-2xl shadow-[0_8px_0_#241A16,0_14px_28px_rgba(0,0,0,0.55),inset_0_3px_0_rgba(255,240,197,0.16)]'
              : ''
          }`}
        >
          {/* Inner Recessed CRT Bezel & Glass Screen */}
          <div
            className={`relative flex-1 min-h-0 w-full overflow-hidden bg-[#39A9F5] animate-crt-on ${
              showBezel
                ? 'border-[4px] border-[#241A16] rounded-xl shadow-[inset_0_0_16px_rgba(36,26,22,0.45)]'
                : ''
            }`}
          >
            {/* Definite-sized inset container so 100%-height children & WebGL Canvas never collapse */}
            <div className="absolute inset-0 w-full h-full">
              {children}
            </div>

            {crtEnabled && (
              <>
                <div className="crt-scanlines absolute inset-0 z-40" />
                <div className="crt-vignette absolute inset-0 z-40" />
              </>
            )}
          </div>

          {/* Chunky TV Bottom Control Bezel with Speaker Vents, JCB DIGGER Plaque & Green LEDs */}
          {showBezel && (
            <div className="mt-1.5 h-8 sm:h-9 px-3 sm:px-5 flex items-center justify-between bg-gradient-to-b from-[#443235] to-[#2F2123] border-[3px] border-[#241A16] rounded-lg shadow-[inset_0_2px_0_rgba(255,240,197,0.12)]">
              <div className="flex items-center gap-3">
                <SpeakerVentGrid />
                <span className="hidden md:inline text-[10px] font-arcade text-[#FFF0C5]/75 tracking-widest">
                  CH-03 • AV
                </span>
              </div>

              <div className="px-3 py-0.5 bg-[#241A16] border-2 border-[#5B4447] text-[#FFF0C5] font-pixel text-[9px] sm:text-[11px] tracking-widest">
                JCB DIGGER
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                {/* Glowing Green Power LEDs like reference TV */}
                <div className="flex items-center gap-1.5 mr-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#64B947] border border-[#241A16] shadow-[0_0_8px_#64B947]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#86EFAC] border border-[#241A16] shadow-[0_0_6px_#86EFAC]" />
                  <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-[#5B4447] border border-[#241A16]" />
                </div>

                <button
                  type="button"
                  onClick={toggleCrt}
                  title="Toggle CRT Scanlines"
                  className={`px-2 py-0.5 border-2 border-[#241A16] text-[10px] font-arcade font-bold flex items-center gap-1 transition cursor-pointer ${
                    crtEnabled
                      ? 'bg-[#39A9F5] text-[#241A16]'
                      : 'bg-[#50301F] text-[#FFF0C5]/80'
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  <span className="hidden sm:inline">CRT</span>
                </button>

                <button
                  type="button"
                  onClick={toggleSound}
                  title="Toggle Arcade Sound"
                  className={`px-2 py-0.5 border-2 border-[#241A16] text-[10px] font-arcade font-bold flex items-center gap-1 transition cursor-pointer ${
                    soundEnabled
                      ? 'bg-[#FFC928] text-[#241A16]'
                      : 'bg-[#50301F] text-[#FFF0C5]/80'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span className="hidden sm:inline">{soundEnabled ? 'SFX' : 'MUTE'}</span>
                </button>

                <div className="hidden sm:block">
                  <SpeakerVentGrid />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Left & Right Interactive Chunky Arcade Joysticks (Room Mode) */}
      {isRoom && (
        <>
          <div
            className="hidden sm:block absolute bottom-1 left-2 sm:left-5 lg:left-10 z-20 transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${parallax.x * 8}px, ${parallax.y * 5}px, 0)`,
            }}
          >
            <ArcadeJoystickLeft />
          </div>
          <div
            className="hidden sm:block absolute bottom-1 right-2 sm:right-5 lg:right-10 z-20 transition-transform duration-200 ease-out"
            style={{
              transform: `translate3d(${parallax.x * 8}px, ${parallax.y * 5}px, 0)`,
            }}
          >
            <ArcadeJoystickRight />
          </div>
        </>
      )}
    </div>
  );
}
