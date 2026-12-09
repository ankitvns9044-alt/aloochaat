import { useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';

export function VoxelLanternSvg({ className = 'w-14 h-16' }) {
  return (
    <svg viewBox="0 0 24 28" className={`${className} animate-lamp-glow`} shapeRendering="crispEdges" aria-hidden="true">
      {/* Top cap */}
      <rect x="7" y="1" width="10" height="2" fill="#241A16" />
      <rect x="5" y="3" width="14" height="3" fill="#50301F" />
      <rect x="6" y="4" width="12" height="1" fill="#754326" />
      {/* Frame pillars */}
      <rect x="4" y="6" width="16" height="16" fill="#241A16" />
      <rect x="6" y="6" width="12" height="14" fill="#FF8A00" />
      <rect x="7" y="7" width="10" height="12" fill="#FFC928" />
      <rect x="9" y="9" width="6" height="8" fill="#FFF0C5" />
      {/* Center crossbars */}
      <rect x="4" y="12" width="16" height="2" fill="#50301F" />
      <rect x="11" y="6" width="2" height="14" fill="#50301F" />
      {/* Base */}
      <rect x="3" y="21" width="18" height="4" fill="#3a2115" />
      <rect x="5" y="22" width="14" height="2" fill="#754326" />
      <rect x="4" y="25" width="16" height="2" fill="#241A16" />
    </svg>
  );
}

export function VoxelWorkerSvg({ className = 'w-20 h-28' }) {
  return (
    <svg viewBox="0 0 24 34" className={`${className} animate-float-gentle`} shapeRendering="crispEdges" aria-hidden="true">
      {/* Hard Hat */}
      <rect x="6" y="1" width="12" height="4" fill="#FFC928" />
      <rect x="8" y="0" width="8" height="2" fill="#FFE57F" />
      <rect x="4" y="4" width="16" height="2" fill="#FF8A00" />
      {/* Face */}
      <rect x="6" y="6" width="12" height="8" fill="#F4BA8B" />
      <rect x="6" y="6" width="2" height="3" fill="#50301F" />
      <rect x="16" y="6" width="2" height="3" fill="#50301F" />
      {/* Eyes & Smile */}
      <rect x="8" y="9" width="2" height="2" fill="#1D4ED8" />
      <rect x="14" y="9" width="2" height="2" fill="#1D4ED8" />
      <rect x="10" y="12" width="4" height="1" fill="#8C4A32" />
      {/* Torso: Blue shirt + Orange Safety Vest */}
      <rect x="5" y="14" width="14" height="10" fill="#2563EB" />
      <rect x="6" y="14" width="4" height="10" fill="#FF8A00" />
      <rect x="14" y="14" width="4" height="10" fill="#FF8A00" />
      <rect x="6" y="19" width="4" height="2" fill="#FFC928" />
      <rect x="14" y="19" width="4" height="2" fill="#FFC928" />
      {/* Arms & Hands */}
      <rect x="2" y="14" width="3" height="7" fill="#1D4ED8" />
      <rect x="19" y="14" width="3" height="7" fill="#1D4ED8" />
      <rect x="2" y="21" width="3" height="3" fill="#F4BA8B" />
      <rect x="19" y="21" width="3" height="3" fill="#F4BA8B" />
      {/* Legs & Boots */}
      <rect x="6" y="24" width="5" height="6" fill="#243B55" />
      <rect x="13" y="24" width="5" height="6" fill="#243B55" />
      <rect x="5" y="30" width="6" height="3" fill="#50301F" />
      <rect x="13" y="30" width="6" height="3" fill="#50301F" />
    </svg>
  );
}

export function PottedVoxelPlantSvg({ className = 'w-14 h-16' }) {
  return (
    <svg viewBox="0 0 20 22" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Leaves */}
      <rect x="8" y="1" width="4" height="4" fill="#7CE052" />
      <rect x="4" y="4" width="5" height="4" fill="#64B947" />
      <rect x="11" y="3" width="5" height="5" fill="#64B947" />
      <rect x="6" y="6" width="8" height="5" fill="#499832" />
      <rect x="9" y="8" width="2" height="4" fill="#3B7D27" />
      {/* Terracotta Pot */}
      <rect x="4" y="12" width="12" height="3" fill="#C46A3B" />
      <rect x="5" y="15" width="10" height="6" fill="#9E4F27" />
      <rect x="6" y="15" width="2" height="5" fill="#D47E4D" />
      <rect x="4" y="21" width="12" height="1" fill="#241A16" />
    </svg>
  );
}

export function VoxelTrophyShelfProps() {
  return (
    <div className="flex items-end justify-between px-2 gap-1.5">
      {/* Green Block Mascot */}
      <svg viewBox="0 0 16 16" className="w-10 h-10 shrink-0 drop-shadow-[2px_3px_0_#241A16]" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="0" y="0" width="16" height="16" fill="#64B947" />
        <rect x="0" y="0" width="16" height="2" fill="#82DB62" />
        <rect x="2" y="2" width="3" height="2" fill="#4B9634" />
        <rect x="11" y="1" width="3" height="3" fill="#4B9634" />
        <rect x="3" y="5" width="3" height="3" fill="#241A16" />
        <rect x="10" y="5" width="3" height="3" fill="#241A16" />
        <rect x="6" y="8" width="4" height="3" fill="#241A16" />
        <rect x="4" y="10" width="8" height="4" fill="#241A16" />
        <rect x="6" y="12" width="4" height="2" fill="#64B947" />
      </svg>

      {/* Books */}
      <div className="flex items-end gap-0.5 shrink-0">
        <div className="w-3 h-9 bg-[#2563EB] border-2 border-[#241A16]" />
        <div className="w-3.5 h-10 bg-[#DC2626] border-2 border-[#241A16]" />
        <div className="w-3 h-8 bg-[#FFC928] border-2 border-[#241A16]" />
      </div>

      {/* Gold Pixel Trophy */}
      <svg viewBox="0 0 18 20" className="w-10 h-11 shrink-0 drop-shadow-[2px_3px_0_#241A16]" shapeRendering="crispEdges" aria-hidden="true">
        <rect x="4" y="2" width="10" height="8" fill="#FFC928" />
        <rect x="5" y="3" width="3" height="5" fill="#FFF0C5" />
        <rect x="2" y="3" width="2" height="4" fill="#FF8A00" />
        <rect x="14" y="3" width="2" height="4" fill="#FF8A00" />
        <rect x="6" y="10" width="6" height="2" fill="#FF8A00" />
        <rect x="8" y="12" width="2" height="4" fill="#FFC928" />
        <rect x="5" y="16" width="8" height="3" fill="#754326" />
        <rect x="4" y="18" width="10" height="2" fill="#241A16" />
      </svg>
    </div>
  );
}

export function FramedExcavatorArt() {
  return (
    <div className="p-1.5 bg-[#754326] border-[3px] border-[#241A16] shadow-[3px_4px_0_#241A16] w-24">
      <div className="bg-[#FFF0C5] border-2 border-[#50301F] p-1.5 flex items-center justify-center">
        <svg viewBox="0 0 32 24" className="w-16 h-12" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="18" width="13" height="4" fill="#241A16" />
          <rect x="5" y="19" width="2" height="2" fill="#FFC928" />
          <rect x="12" y="19" width="2" height="2" fill="#FFC928" />
          <rect x="3" y="13" width="12" height="5" fill="#FFC928" />
          <rect x="6" y="7" width="7" height="6" fill="#50301F" />
          <rect x="7" y="8" width="5" height="4" fill="#39A9F5" />
          <rect x="14" y="10" width="4" height="3" fill="#FF8A00" />
          <rect x="17" y="6" width="5" height="4" fill="#FFC928" />
          <rect x="22" y="5" width="4" height="7" fill="#FF8A00" />
          <rect x="22" y="12" width="6" height="5" fill="#50301F" />
        </svg>
      </div>
    </div>
  );
}

export function PixelHeadphonesSvg({ className = 'w-14 h-16' }) {
  return (
    <svg viewBox="0 0 20 24" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Wooden Peg */}
      <rect x="8" y="1" width="4" height="3" fill="#945834" />
      {/* Headband */}
      <rect x="5" y="3" width="10" height="3" fill="#241A16" />
      <rect x="6" y="4" width="8" height="2" fill="#50301F" />
      <rect x="3" y="5" width="3" height="6" fill="#3E2B23" />
      <rect x="14" y="5" width="3" height="6" fill="#3E2B23" />
      {/* Earcups */}
      <rect x="1" y="10" width="5" height="9" fill="#241A16" />
      <rect x="2" y="11" width="3" height="7" fill="#50301F" />
      <rect x="5" y="11" width="1" height="7" fill="#FFC928" />
      <rect x="14" y="10" width="5" height="9" fill="#241A16" />
      <rect x="15" y="11" width="3" height="7" fill="#50301F" />
      <rect x="14" y="11" width="1" height="7" fill="#FFC928" />
    </svg>
  );
}

export function ArcadeJoystickLeft({ className = '' }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const nudge = (dx, dy) => {
    soundEngine.playClick();
    setTilt({ x: dx, y: dy });
    setTimeout(() => setTilt({ x: 0, y: 0 }), 220);
  };

  return (
    <div className={`relative select-none ${className}`}>
      <div className="relative w-36 h-32">
        {/* Chunky Yellow & Dark Brown Joystick Base */}
        <svg viewBox="0 0 120 96" className="w-full h-full drop-shadow-[0_6px_0_#241A16]" shapeRendering="crispEdges">
          {/* Outer Yellow Rim */}
          <polygon points="18,32 102,32 116,58 98,84 22,84 4,58" fill="#FF8A00" stroke="#241A16" strokeWidth="4" />
          <polygon points="20,26 100,26 112,50 96,72 24,72 8,50" fill="#FFC928" stroke="#241A16" strokeWidth="4" />
          {/* Inner Dark Chocolate Deck */}
          <polygon points="28,34 92,34 102,50 88,65 32,65 18,50" fill="#3E271E" stroke="#241A16" strokeWidth="3" />
          {/* Left / Down / Right / Up Pixel Arrows */}
          <polygon points="28,50 38,44 38,56" fill="#CBD5E1" />
          <polygon points="92,50 82,44 82,56" fill="#FFF0C5" />
          <polygon points="60,61 52,54 68,54" fill="#94A3B8" />
          <polygon points="60,36 53,42 67,42" fill="#94A3B8" />
        </svg>

        {/* Interactive Stick */}
        <button
          type="button"
          onClick={() => nudge(Math.random() > 0.5 ? 6 : -6, -4)}
          title="Arcade Directional Stick"
          className="absolute left-1/2 top-2 -translate-x-1/2 cursor-pointer transition-transform duration-150 focus:outline-none"
          style={{
            transform: `translate(calc(-50% + ${tilt.x}px), ${tilt.y}px) rotate(${tilt.x * 1.4}deg)`,
          }}
        >
          <svg viewBox="0 0 40 54" className="w-11 h-14 drop-shadow-[0_3px_0_#241A16]" shapeRendering="crispEdges">
            <rect x="17" y="20" width="6" height="24" fill="#241A16" />
            <rect x="18" y="20" width="2" height="22" fill="#5A4136" />
            {/* Yellow Octagonal Ball Top */}
            <polygon points="10,4 30,4 36,12 30,22 10,22 4,12" fill="#FF8A00" stroke="#241A16" strokeWidth="3" />
            <polygon points="12,4 28,4 33,10 28,17 12,17 7,10" fill="#FFC928" />
            <rect x="13" y="6" width="8" height="3" fill="#FFF0C5" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function ArcadeJoystickRight({ className = '' }) {
  const [pressedColor, setPressedColor] = useState(null);

  const pressBtn = (c) => {
    soundEngine.playSelect();
    setPressedColor(c);
    setTimeout(() => setPressedColor(null), 200);
  };

  return (
    <div className={`relative select-none ${className}`}>
      <div className="relative w-36 h-32">
        <svg viewBox="0 0 120 96" className="w-full h-full drop-shadow-[0_6px_0_#241A16]" shapeRendering="crispEdges">
          <polygon points="18,32 102,32 116,58 98,84 22,84 4,58" fill="#FF8A00" stroke="#241A16" strokeWidth="4" />
          <polygon points="20,26 100,26 112,50 96,72 24,72 8,50" fill="#FFC928" stroke="#241A16" strokeWidth="4" />
          <polygon points="28,34 92,34 102,50 88,65 32,65 18,50" fill="#3E271E" stroke="#241A16" strokeWidth="3" />
          {/* Front Mini Excavator Decal */}
          <rect x="49" y="75" width="16" height="4" fill="#241A16" />
          <rect x="52" y="72" width="7" height="3" fill="#50301F" />
          <rect x="59" y="70" width="8" height="3" fill="#241A16" />
        </svg>

        {/* Stick */}
        <div className="absolute left-1/2 -top-1 -translate-x-1/2 pointer-events-none">
          <svg viewBox="0 0 40 50" className="w-10 h-12 drop-shadow-[0_3px_0_#241A16]" shapeRendering="crispEdges">
            <rect x="17" y="18" width="6" height="20" fill="#241A16" />
            <polygon points="10,3 30,3 36,11 30,20 10,20 4,11" fill="#FF8A00" stroke="#241A16" strokeWidth="3" />
            <polygon points="12,3 28,3 33,9 28,15 12,15 7,9" fill="#FFC928" />
            <rect x="13" y="5" width="8" height="3" fill="#FFF0C5" />
          </svg>
        </div>

        {/* 4 Colorful Arcade Action Buttons */}
        <div className="absolute inset-x-7 top-11 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => pressBtn('green')}
            aria-label="Green arcade button"
            className={`h-4 bg-[#64B947] border-2 border-[#241A16] shadow-[0_2px_0_#241A16] transition-transform ${
              pressedColor === 'green' ? 'translate-y-0.5' : ''
            }`}
          />
          <button
            type="button"
            onClick={() => pressBtn('red')}
            aria-label="Red arcade button"
            className={`h-4 bg-[#EF4444] border-2 border-[#241A16] shadow-[0_2px_0_#241A16] transition-transform ${
              pressedColor === 'red' ? 'translate-y-0.5' : ''
            }`}
          />
          <button
            type="button"
            onClick={() => pressBtn('blue')}
            aria-label="Blue arcade button"
            className={`h-4 bg-[#39A9F5] border-2 border-[#241A16] shadow-[0_2px_0_#241A16] transition-transform ${
              pressedColor === 'blue' ? 'translate-y-0.5' : ''
            }`}
          />
        </div>
        <button
          type="button"
          onClick={() => pressBtn('yellow')}
          aria-label="Yellow arcade button"
          className={`absolute left-11 top-16 w-6 h-4 bg-[#FFC928] border-2 border-[#241A16] shadow-[0_2px_0_#241A16] transition-transform ${
            pressedColor === 'yellow' ? 'translate-y-0.5' : ''
          }`}
        />
      </div>
    </div>
  );
}

/**
 * Miniature colourful construction scenes for Mission Selection level cards.
 */
export function MissionMiniSceneSvg({ missionNumber }) {
  return (
    <svg viewBox="0 0 180 76" className="w-full h-24 block border-2 border-[#241A16]" shapeRendering="crispEdges" aria-hidden="true">
      {/* Bright Blue Sky */}
      <rect x="0" y="0" width="180" height="52" fill="#39A9F5" />
      <rect x="0" y="34" width="180" height="18" fill="#67C3FF" />
      {/* Sun */}
      <rect x="148" y="6" width="14" height="14" fill="#FFC928" />
      <rect x="151" y="9" width="8" height="8" fill="#FFF0C5" />
      {/* Voxel Clouds */}
      <rect x="14" y="8" width="28" height="8" fill="#FFFFFF" />
      <rect x="20" y="4" width="16" height="5" fill="#FFFFFF" />
      <rect x="86" y="12" width="24" height="7" fill="#FFFFFF" />
      <rect x="92" y="8" width="12" height="4" fill="#FFFFFF" />

      {/* Background Trees & Hills */}
      <rect x="0" y="42" width="180" height="14" fill="#64B947" />
      <rect x="10" y="28" width="14" height="14" fill="#499832" />
      <rect x="14" y="40" width="6" height="6" fill="#754326" />
      <rect x="156" y="26" width="16" height="16" fill="#499832" />
      <rect x="161" y="40" width="6" height="6" fill="#754326" />

      {/* Dirt Ground */}
      <rect x="0" y="54" width="180" height="22" fill="#754326" />
      <rect x="0" y="54" width="180" height="4" fill="#9E5E36" />

      {/* Yellow Excavator on Left */}
      <g transform="translate(26, 26)">
        <rect x="0" y="24" width="24" height="6" fill="#241A16" />
        <rect x="3" y="25" width="4" height="4" fill="#FFC928" />
        <rect x="17" y="25" width="4" height="4" fill="#FFC928" />
        <rect x="1" y="16" width="22" height="8" fill="#FFC928" />
        <rect x="5" y="7" width="12" height="9" fill="#3E271E" />
        <rect x="7" y="9" width="8" height="6" fill="#39A9F5" />
        <rect x="21" y="12" width="10" height="5" fill="#FF8A00" />
        <rect x="28" y="4" width="12" height="5" fill="#FFC928" />
        <rect x="37" y="7" width="5" height="14" fill="#FF8A00" />
        <rect x="36" y="20" width="9" height="7" fill="#241A16" />
      </g>

      {/* Stage-specific Elements */}
      {missionNumber === 1 && (
        <>
          {/* Rich Soil Mound */}
          <rect x="76" y="46" width="32" height="10" fill="#50301F" />
          <rect x="82" y="40" width="20" height="6" fill="#8A522E" />
          {/* Yellow Dumper */}
          <g transform="translate(116, 29)">
            <rect x="0" y="14" width="14" height="11" fill="#FFC928" />
            <rect x="2" y="16" width="7" height="5" fill="#39A9F5" />
            <rect x="14" y="12" width="26" height="13" fill="#FF8A00" />
            <rect x="16" y="8" width="18" height="4" fill="#754326" />
            <rect x="3" y="24" width="7" height="7" fill="#241A16" />
            <rect x="28" y="24" width="7" height="7" fill="#241A16" />
          </g>
        </>
      )}

      {missionNumber === 2 && (
        <>
          {/* Concrete Barrier in Center */}
          <rect x="84" y="43" width="18" height="12" fill="#FFF0C5" />
          <rect x="84" y="43" width="6" height="12" fill="#EF4444" />
          <rect x="96" y="43" width="6" height="12" fill="#EF4444" />
          {/* Loaded Dumper + Countdown Flag */}
          <g transform="translate(114, 29)">
            <rect x="0" y="14" width="14" height="11" fill="#FFC928" />
            <rect x="2" y="16" width="7" height="5" fill="#39A9F5" />
            <rect x="14" y="11" width="28" height="14" fill="#FFC928" />
            <rect x="16" y="5" width="22" height="6" fill="#754326" />
            <rect x="3" y="24" width="7" height="7" fill="#241A16" />
            <rect x="29" y="24" width="7" height="7" fill="#241A16" />
          </g>
        </>
      )}

      {missionNumber === 3 && (
        <>
          {/* Steel H-Beam & Caution Hazard Pillars */}
          <rect x="78" y="24" width="8" height="32" fill="#EF4444" />
          <rect x="77" y="28" width="10" height="5" fill="#FFC928" />
          <rect x="108" y="32" width="11" height="24" fill="#D97706" />
          <rect x="107" y="35" width="13" height="4" fill="#241A16" />
          {/* Caution Cones */}
          <polygon points="94,55 98,44 102,55" fill="#FF8A00" />
          <g transform="translate(126, 29)">
            <rect x="0" y="14" width="14" height="11" fill="#FFC928" />
            <rect x="2" y="16" width="7" height="5" fill="#39A9F5" />
            <rect x="14" y="12" width="26" height="13" fill="#FF8A00" />
            <rect x="3" y="24" width="7" height="7" fill="#241A16" />
            <rect x="27" y="24" width="7" height="7" fill="#241A16" />
          </g>
        </>
      )}
    </svg>
  );
}

/**
 * Illustrated Hand / Construction Gesture Art for How To Play & Calibration Cards.
 */
export function GestureIllustrationSvg({ kind = 'pinch', className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Background Badge */}
      <rect x="1" y="1" width="30" height="30" fill="#FFF0C5" stroke="#241A16" strokeWidth="2" />

      {kind === 'up-down' && (
        <>
          {/* Up / Down Arrows */}
          <polygon points="8,4 13,10 3,10" fill="#FF8A00" />
          <rect x="6" y="10" width="4" height="12" fill="#FF8A00" />
          <polygon points="8,28 13,22 3,22" fill="#FF8A00" />
          {/* Pixel Hand */}
          <rect x="15" y="10" width="11" height="12" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <rect x="16" y="6" width="2" height="5" fill="#F4BA8B" />
          <rect x="19" y="5" width="2" height="6" fill="#F4BA8B" />
          <rect x="22" y="6" width="2" height="5" fill="#F4BA8B" />
        </>
      )}

      {kind === 'left-right' && (
        <>
          <polygon points="3,9 9,5 9,13" fill="#39A9F5" />
          <rect x="9" y="7" width="14" height="4" fill="#39A9F5" />
          <polygon points="29,9 23,5 23,13" fill="#39A9F5" />
          <rect x="10" y="15" width="12" height="11" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <rect x="12" y="12" width="2" height="4" fill="#F4BA8B" />
          <rect x="15" y="11" width="2" height="5" fill="#F4BA8B" />
          <rect x="18" y="12" width="2" height="4" fill="#F4BA8B" />
        </>
      )}

      {kind === 'depth' && (
        <>
          <rect x="6" y="18" width="20" height="6" fill="#754326" />
          <rect x="12" y="6" width="8" height="11" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <polygon points="16,2 21,7 11,7" fill="#64B947" />
          <polygon points="16,30 21,25 11,25" fill="#FF8A00" />
        </>
      )}

      {kind === 'pinch' && (
        <g className="animate-hand-demo">
          {/* Pinching Thumb + Index + Green Spark */}
          <rect x="10" y="14" width="12" height="12" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <rect x="9" y="9" width="4" height="7" fill="#F4BA8B" />
          <rect x="14" y="8" width="4" height="7" fill="#F4BA8B" />
          <rect x="10" y="6" width="6" height="4" fill="#64B947" />
          <rect x="20" y="5" width="3" height="3" fill="#FFC928" />
          <rect x="6" y="7" width="3" height="3" fill="#FFC928" />
        </g>
      )}

      {kind === 'release' && (
        <>
          <rect x="9" y="12" width="14" height="9" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <rect x="8" y="6" width="3" height="6" fill="#F4BA8B" />
          <rect x="19" y="6" width="3" height="6" fill="#F4BA8B" />
          {/* Dropping Soil Cubes */}
          <rect x="13" y="22" width="4" height="4" fill="#754326" />
          <rect x="16" y="25" width="4" height="4" fill="#FF8A00" />
        </>
      )}

      {kind === 'palm' && (
        <>
          {/* 5 Spread Fingers */}
          <rect x="9" y="14" width="14" height="12" fill="#F4BA8B" stroke="#241A16" strokeWidth="1" />
          <rect x="5" y="16" width="4" height="3" fill="#F4BA8B" />
          <rect x="9" y="6" width="3" height="8" fill="#F4BA8B" />
          <rect x="13" y="5" width="3" height="9" fill="#F4BA8B" />
          <rect x="17" y="6" width="3" height="8" fill="#F4BA8B" />
          <rect x="21" y="8" width="3" height="7" fill="#F4BA8B" />
          <rect x="12" y="18" width="8" height="4" fill="#39A9F5" />
        </>
      )}

      {kind === 'auto-pause' && (
        <>
          <rect x="5" y="7" width="22" height="18" fill="#50301F" />
          <rect x="7" y="9" width="18" height="14" fill="#39A9F5" />
          <rect x="12" y="12" width="3" height="8" fill="#FFC928" />
          <rect x="17" y="12" width="3" height="8" fill="#FFC928" />
        </>
      )}
    </svg>
  );
}
