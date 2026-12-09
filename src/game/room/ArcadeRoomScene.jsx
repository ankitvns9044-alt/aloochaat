import { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, RenderTexture } from '@react-three/drei';
import * as THREE from 'three';
import { soundEngine } from '../../audio/SoundEngine';
import { Excavator } from '../excavator/Excavator';
import { ConstructionSite } from '../scene/ConstructionSite';
import { Lighting } from '../scene/Lighting';
import { getRoomTextures } from './RoomTextures';

const TV_SCREEN_W = 5.92;
const TV_SCREEN_H = 3.92;
const TV_CENTER_Y = 2.26;
const TV_SCREEN_Z = 0.31;

function TVPreviewCamera() {
  const camRef = useRef();
  useFrame((state) => {
    if (!camRef.current) return;
    const t = state.clock.elapsedTime;
    camRef.current.position.set(
      0.1 + Math.sin(t * 0.28) * 0.25,
      3.05 + Math.sin(t * 0.2) * 0.1,
      10.8
    );
    camRef.current.lookAt(0.1, 1.95, 0.2);
  });

  return (
    <PerspectiveCamera
      ref={camRef}
      makeDefault
      manual
      aspect={TV_SCREEN_W / TV_SCREEN_H}
      fov={44}
      near={0.1}
      far={120}
      position={[0.1, 3.05, 10.8]}
    />
  );
}

function RoomCameraRig({ pointerRef, overlayRef }) {
  const { camera, size } = useThree();
  const topLeft = useRef(new THREE.Vector3());
  const bottomRight = useRef(new THREE.Vector3());
  const smoothPointer = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = Math.max(0.42, size.width / Math.max(1, size.height));
    const fovRad = THREE.MathUtils.degToRad(38);
    const halfTan = Math.tan(fovRad / 2);

    // Desktop (~16:9): TV spans ~66% of viewport width while keeping both joysticks, lanterns & shelves fully visible
    const targetVisibleW = aspect >= 1.25 ? 10.2 : 7.0;
    const dist = Math.max(9.65, targetVisibleW / (2 * aspect * halfTan));

    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointerRef.current.x,
      dt * 5
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointerRef.current.y,
      dt * 5
    );

    const px = smoothPointer.current.x * 0.22;
    const py = smoothPointer.current.y * 0.1;

    camera.position.set(px, 2.38 - py, TV_SCREEN_Z + dist);
    camera.lookAt(px * 0.2, 2.18, TV_SCREEN_Z);
    camera.updateMatrixWorld();

    // Project 3D CRT glass bounds to viewport CSS pixels so HTML UI locks inside TV screen
    if (overlayRef?.current) {
      topLeft.current
        .set(-TV_SCREEN_W / 2, TV_CENTER_Y + TV_SCREEN_H / 2, TV_SCREEN_Z)
        .project(camera);
      bottomRight.current
        .set(TV_SCREEN_W / 2, TV_CENTER_Y - TV_SCREEN_H / 2, TV_SCREEN_Z)
        .project(camera);

      const x1 = ((topLeft.current.x + 1) / 2) * size.width;
      const y1 = ((1 - topLeft.current.y) / 2) * size.height;
      const x2 = ((bottomRight.current.x + 1) / 2) * size.width;
      const y2 = ((1 - bottomRight.current.y) / 2) * size.height;

      const el = overlayRef.current;
      el.style.left = `${x1.toFixed(1)}px`;
      el.style.top = `${y1.toFixed(1)}px`;
      el.style.width = `${Math.max(0, x2 - x1).toFixed(1)}px`;
      el.style.height = `${Math.max(0, y2 - y1).toFixed(1)}px`;
    }
  });

  return null;
}

function GlowingLantern3D({ position, scale = 1, lightIntensity = 1.6 }) {
  const lightRef = useRef();
  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity =
        lightIntensity + Math.sin(state.clock.elapsedTime * 3.1 + position[0]) * 0.22;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Top Wooden Cap */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.46, 0.1, 0.46]} />
        <meshStandardMaterial color="#3E2315" roughness={0.75} />
      </mesh>
      {/* Glowing Amber Core */}
      <mesh>
        <boxGeometry args={[0.38, 0.48, 0.38]} />
        <meshStandardMaterial
          color="#FFC928"
          emissive="#FF8A00"
          emissiveIntensity={1.6}
          roughness={0.3}
        />
      </mesh>
      {/* Corner Frame Bars */}
      {[
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0, z]} castShadow>
          <boxGeometry args={[0.07, 0.56, 0.07]} />
          <meshStandardMaterial color="#241A16" roughness={0.8} />
        </mesh>
      ))}
      {/* Bottom Wooden Base */}
      <mesh position={[0, -0.32, 0]} castShadow>
        <boxGeometry args={[0.5, 0.12, 0.5]} />
        <meshStandardMaterial color="#3E2315" roughness={0.75} />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0, 0.2]}
        color="#FFAE38"
        distance={5.5}
        decay={1.8}
        intensity={lightIntensity}
      />
    </group>
  );
}

function VoxelWorkerFigurine3D({ position, rotationY = 0.3 }) {
  const groupRef = useRef();
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = rotationY + Math.sin(state.clock.elapsedTime * 1.4) * 0.06;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Boots */}
      <mesh position={[-0.14, 0.12, 0.03]} castShadow>
        <boxGeometry args={[0.2, 0.18, 0.28]} />
        <meshStandardMaterial color="#3E2315" roughness={0.85} />
      </mesh>
      <mesh position={[0.14, 0.12, 0.03]} castShadow>
        <boxGeometry args={[0.2, 0.18, 0.28]} />
        <meshStandardMaterial color="#3E2315" roughness={0.85} />
      </mesh>
      {/* Blue Pants */}
      <mesh position={[-0.14, 0.38, 0]} castShadow>
        <boxGeometry args={[0.19, 0.36, 0.22]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.75} />
      </mesh>
      <mesh position={[0.14, 0.38, 0]} castShadow>
        <boxGeometry args={[0.19, 0.36, 0.22]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.75} />
      </mesh>
      {/* Torso + Orange Safety Vest */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[0.5, 0.48, 0.28]} />
        <meshStandardMaterial color="#2563EB" roughness={0.7} />
      </mesh>
      <mesh position={[-0.14, 0.78, 0.02]} castShadow>
        <boxGeometry args={[0.17, 0.46, 0.31]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.55} />
      </mesh>
      <mesh position={[0.14, 0.78, 0.02]} castShadow>
        <boxGeometry args={[0.17, 0.46, 0.31]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.55} />
      </mesh>
      {/* Reflective Vest Stripes */}
      <mesh position={[-0.14, 0.72, 0.18]}>
        <boxGeometry args={[0.16, 0.07, 0.02]} />
        <meshStandardMaterial color="#FFC928" />
      </mesh>
      <mesh position={[0.14, 0.72, 0.18]}>
        <boxGeometry args={[0.16, 0.07, 0.02]} />
        <meshStandardMaterial color="#FFC928" />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.34, 0.78, 0]} castShadow>
        <boxGeometry args={[0.16, 0.42, 0.18]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.7} />
      </mesh>
      <mesh position={[0.34, 0.78, 0]} castShadow>
        <boxGeometry args={[0.16, 0.42, 0.18]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.7} />
      </mesh>
      <mesh position={[-0.34, 0.52, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.16]} />
        <meshStandardMaterial color="#F4BA8B" roughness={0.65} />
      </mesh>
      <mesh position={[0.34, 0.52, 0]}>
        <boxGeometry args={[0.14, 0.12, 0.16]} />
        <meshStandardMaterial color="#F4BA8B" roughness={0.65} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.24, 0]} castShadow>
        <boxGeometry args={[0.44, 0.42, 0.42]} />
        <meshStandardMaterial color="#F4BA8B" roughness={0.65} />
      </mesh>
      {/* Brown Hair Sideburns */}
      <mesh position={[-0.2, 1.32, -0.04]}>
        <boxGeometry args={[0.07, 0.2, 0.32]} />
        <meshStandardMaterial color="#50301F" />
      </mesh>
      <mesh position={[0.2, 1.32, -0.04]}>
        <boxGeometry args={[0.07, 0.2, 0.32]} />
        <meshStandardMaterial color="#50301F" />
      </mesh>
      {/* Eyes & Smile */}
      <mesh position={[-0.1, 1.26, 0.215]}>
        <boxGeometry args={[0.07, 0.08, 0.02]} />
        <meshBasicMaterial color="#1E3A8A" />
      </mesh>
      <mesh position={[0.1, 1.26, 0.215]}>
        <boxGeometry args={[0.07, 0.08, 0.02]} />
        <meshBasicMaterial color="#1E3A8A" />
      </mesh>
      <mesh position={[0, 1.13, 0.215]}>
        <boxGeometry args={[0.14, 0.04, 0.02]} />
        <meshBasicMaterial color="#8C4A32" />
      </mesh>
      {/* Yellow Hard Hat */}
      <mesh position={[0, 1.5, 0.02]} castShadow>
        <boxGeometry args={[0.5, 0.16, 0.52]} />
        <meshStandardMaterial color="#FFC928" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <boxGeometry args={[0.4, 0.12, 0.42]} />
        <meshStandardMaterial color="#FFD84D" roughness={0.4} />
      </mesh>
    </group>
  );
}

function HangingVoxelVine({ position, length = 1.6, phase = 0 }) {
  const vineRef = useRef();
  useFrame((state) => {
    if (vineRef.current) {
      vineRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1 + phase) * 0.04;
    }
  });

  const segments = Math.max(3, Math.round(length / 0.34));
  return (
    <group ref={vineRef} position={position}>
      {Array.from({ length: segments }, (_, i) => (
        <mesh
          key={i}
          position={[i % 2 === 0 ? 0.06 : -0.06, -i * 0.32, 0]}
          castShadow
        >
          <boxGeometry args={[0.24, 0.28, 0.2]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#64B947' : '#499832'}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

function CenterCrtTelevision({ onToggleCrt, onToggleSound }) {
  const textures = getRoomTextures();
  const bezelColor = '#5E4B4F';
  const bezelDark = '#3B2D30';
  const bevelRim = '#756165';

  return (
    <group name="CenterCrtTelevision" position={[0, 0, 0]}>
      {/* TV Support Feet */}
      <mesh position={[-2.35, -0.1, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.25, 1.3]} />
        <meshStandardMaterial color="#241A16" roughness={0.8} />
      </mesh>
      <mesh position={[2.35, -0.1, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.25, 1.3]} />
        <meshStandardMaterial color="#241A16" roughness={0.8} />
      </mesh>

      {/* Main Deep CRT Cabinet Rear Body */}
      <mesh position={[0, 2.2, -0.65]} castShadow receiveShadow>
        <boxGeometry args={[6.55, 4.6, 1.55]} />
        <meshStandardMaterial color={bezelDark} roughness={0.72} metalness={0.12} />
      </mesh>

      {/* Top Cartridge / Console Box on TV */}
      <mesh position={[-0.25, 4.78, -0.45]} castShadow>
        <boxGeometry args={[2.2, 0.34, 1.0]} />
        <meshStandardMaterial color="#58464A" roughness={0.68} />
      </mesh>

      {/* Dimensional Stepped Front TV Bezel Frame */}
      {/* Top Bezel */}
      <mesh position={[0, 4.4, 0.22]} castShadow receiveShadow>
        <boxGeometry args={[6.38, 0.44, 0.48]} />
        <meshStandardMaterial color={bezelColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.25, 0.36]}>
        <boxGeometry args={[6.0, 0.14, 0.22]} />
        <meshStandardMaterial color={bevelRim} roughness={0.58} />
      </mesh>

      {/* Left & Right Bezel Pillars */}
      <mesh position={[-3.16, 2.2, 0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 4.2, 0.48]} />
        <meshStandardMaterial color={bezelColor} roughness={0.62} />
      </mesh>
      <mesh position={[3.16, 2.2, 0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 4.2, 0.48]} />
        <meshStandardMaterial color={bezelColor} roughness={0.62} />
      </mesh>

      {/* Stepped Voxel Pixel Corners (matching the CRT pixel silhouette) */}
      {[
        [-3.05, 4.3],
        [3.05, 4.3],
        [-3.05, 0.14],
        [3.05, 0.14],
      ].map(([x, y], idx) => (
        <mesh key={idx} position={[x, y, 0.22]} castShadow>
          <boxGeometry args={[0.4, 0.38, 0.46]} />
          <meshStandardMaterial color={bevelRim} roughness={0.62} />
        </mesh>
      ))}

      {/* Lower Control Chin Panel */}
      <mesh position={[0, 0.08, 0.24]} castShadow receiveShadow>
        <boxGeometry args={[6.68, 0.56, 0.52]} />
        <meshStandardMaterial color={bezelColor} roughness={0.62} />
      </mesh>
      {/* Recessed Chin Strip */}
      <mesh position={[0, 0.08, 0.49]}>
        <boxGeometry args={[6.2, 0.38, 0.05]} />
        <meshStandardMaterial color={bezelDark} roughness={0.72} />
      </mesh>

      {/* Center JCB DIGGER Plaque on TV Chin */}
      <mesh position={[0, 0.08, 0.52]}>
        <planeGeometry args={[1.72, 0.3]} />
        <meshBasicMaterial map={textures?.tvPlaque || null} />
      </mesh>

      {/* Left & Right Speaker Grilles */}
      <mesh position={[-2.42, 0.08, 0.52]}>
        <planeGeometry args={[0.6, 0.28]} />
        <meshBasicMaterial map={textures?.speakerGrille || null} />
      </mesh>
      <mesh position={[2.42, 0.08, 0.52]}>
        <planeGeometry args={[0.6, 0.28]} />
        <meshBasicMaterial map={textures?.speakerGrille || null} />
      </mesh>

      {/* Glowing Green Power LEDs + Amber Switch on TV Chin */}
      <mesh
        position={[1.42, 0.08, 0.52]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSound();
        }}
      >
        <boxGeometry args={[0.13, 0.13, 0.06]} />
        <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={1.9} />
      </mesh>
      <mesh
        position={[1.64, 0.08, 0.52]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleCrt();
        }}
      >
        <boxGeometry args={[0.13, 0.13, 0.06]} />
        <meshStandardMaterial color="#86EFAC" emissive="#4ADE80" emissiveIntensity={1.7} />
      </mesh>
      <pointLight position={[1.53, 0.08, 0.65]} color="#4ADE80" distance={1.3} intensity={0.45} />
      <mesh position={[1.84, 0.08, 0.52]}>
        <boxGeometry args={[0.11, 0.11, 0.05]} />
        <meshStandardMaterial color="#6D585C" roughness={0.6} />
      </mesh>

      {/* LIVE 3D CONSTRUCTION WORLD INSIDE THE CRT SCREEN */}
      <mesh position={[0, TV_CENTER_Y, TV_SCREEN_Z]}>
        <planeGeometry args={[TV_SCREEN_W, TV_SCREEN_H]} />
        <meshBasicMaterial toneMapped={false}>
          <RenderTexture attach="map" width={1024} height={680} samples={2}>
            <TVPreviewCamera />
            <color attach="background" args={['#39A9F5']} />
            <fog attach="fog" args={['#7DD3FC', 28, 72]} />
            <Lighting />
            <ConstructionSite previewMode />
            <group position={[-3.85, 0, 1.05]} rotation={[0, 1.05, 0]} scale={0.94}>
              <Excavator previewMode />
            </group>
          </RenderTexture>
        </meshBasicMaterial>
      </mesh>
    </group>
  );
}

function ArcadeConsole3D({ position, rotation, side = 'left' }) {
  const textures = getRoomTextures();
  const stickRef = useRef();
  const [nudge, setNudge] = useState(0);
  const [activeBtn, setActiveBtn] = useState(-1);

  useFrame((_, delta) => {
    if (stickRef.current) {
      stickRef.current.rotation.z = THREE.MathUtils.lerp(
        stickRef.current.rotation.z,
        nudge,
        Math.min(1, delta * 12)
      );
    }
  });

  const triggerStick = (dir) => {
    soundEngine.playClick();
    setNudge(dir * 0.28);
    setTimeout(() => setNudge(0), 220);
  };

  const triggerBtn = (idx) => {
    soundEngine.playSelect();
    setActiveBtn(idx);
    setTimeout(() => setActiveBtn(-1), 180);
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Lower Orange Chamfer Base */}
      <mesh position={[0, -0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 1.02, 0.28, 8]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.45} />
      </mesh>
      {/* Top Bright Yellow Console Shell */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.94, 0.16, 8]} />
        <meshStandardMaterial color="#FFC928" roughness={0.38} />
      </mesh>
      {/* Dark Chocolate Control Deck */}
      <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.75, 0.06, 8]} />
        <meshStandardMaterial
          map={side === 'left' ? textures?.leftPadDecal || null : null}
          color={side === 'left' ? '#FFFFFF' : '#3B2B28'}
          roughness={0.65}
        />
      </mesh>

      {/* Front Emblem on Right Console */}
      {side === 'right' && (
        <mesh position={[0, 0.04, 0.91]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[0.42, 0.2]} />
          <meshBasicMaterial map={textures?.miniLogo || null} />
        </mesh>
      )}

      {/* Left Console: 4-Way Chunky D-Pad Arrows */}
      {side === 'left' && (
        <>
          {[
            { p: [-0.34, 0.25, 0.02], dir: 1 },
            { p: [0.34, 0.25, 0.02], dir: -1 },
            { p: [0, 0.25, 0.34], dir: 0.5 },
          ].map((b, i) => (
            <mesh
              key={i}
              position={b.p}
              castShadow
              onClick={(e) => {
                e.stopPropagation();
                triggerStick(b.dir);
              }}
            >
              <boxGeometry args={[0.2, 0.06, 0.2]} />
              <meshStandardMaterial color={i === 1 ? '#FFF0C5' : '#94A3B8'} roughness={0.4} />
            </mesh>
          ))}
        </>
      )}

      {/* Right Console: 4 Colorful Arcade Buttons */}
      {side === 'right' && (
        <>
          {[
            { p: [-0.34, 0.25, 0.06], c: '#64B947' },
            { p: [-0.14, 0.25, 0.28], c: '#FFC928' },
            { p: [0.14, 0.25, 0.28], c: '#EF4444' },
            { p: [0.34, 0.25, 0.06], c: '#39A9F5' },
          ].map((btn, i) => (
            <mesh
              key={i}
              position={[btn.p[0], activeBtn === i ? 0.22 : btn.p[1], btn.p[2]]}
              castShadow
              onClick={(e) => {
                e.stopPropagation();
                triggerBtn(i);
              }}
            >
              <boxGeometry args={[0.18, 0.09, 0.18]} />
              <meshStandardMaterial color={btn.c} roughness={0.35} />
            </mesh>
          ))}
        </>
      )}

      {/* 3D Joystick Shaft & Yellow Octagonal Ball-Top */}
      <group
        ref={stickRef}
        position={[0, 0.25, side === 'left' ? -0.06 : -0.14]}
        onClick={(e) => {
          e.stopPropagation();
          triggerStick(Math.random() > 0.5 ? 1 : -1);
        }}
      >
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 0.52, 8]} />
          <meshStandardMaterial color="#241A16" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.58, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.24, 8]} />
          <meshStandardMaterial color="#FFC928" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.71, 0]}>
          <cylinderGeometry args={[0.12, 0.18, 0.05, 8]} />
          <meshStandardMaterial color="#FFE26A" roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function ArcadeRoomEnvironment({ onToggleCrt, onToggleSound }) {
  const textures = getRoomTextures();

  return (
    <group name="ArcadeGamingRoom">
      {/* Room Lighting: Warm Indoor Fill + Window Sunlight + Glowing Lantern Lights */}
      <ambientLight intensity={0.85} color="#FFEBD0" />
      <hemisphereLight args={['#9AE0FF', '#6B3E23', 0.8]} />
      <directionalLight
        position={[-7.5, 6.5, 6.5]}
        intensity={1.75}
        color="#FFF2CC"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={8}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />

      {/* Wooden Back Wall */}
      <mesh position={[0, 2.8, -1.85]} receiveShadow>
        <planeGeometry args={[24, 12]} />
        <meshStandardMaterial map={textures?.woodWall || null} color="#FFFFFF" roughness={0.85} />
      </mesh>
      {/* Top Wood Beam */}
      <mesh position={[0, 5.45, -1.35]} castShadow>
        <boxGeometry args={[18, 0.6, 1.1]} />
        <meshStandardMaterial color="#4B2A18" roughness={0.8} />
      </mesh>

      {/* Wooden Desk / Floor */}
      <mesh position={[0, -0.26, 1.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 9.5]} />
        <meshStandardMaterial map={textures?.woodDesk || null} color="#FFFFFF" roughness={0.82} />
      </mesh>

      {/* Foreground Woven Red/Orange Pixel Rug */}
      <mesh position={[0, -0.23, 2.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 2.1]} />
        <meshStandardMaterial map={textures?.carpet || null} color="#FFFFFF" roughness={0.95} />
      </mesh>

      {/* LEFT SIDE: Angled Wall + Sunlit Window + Shelf + Worker + Plant + Lantern */}
      <group position={[-4.25, 0, -0.05]} rotation={[0, 0.34, 0]}>
        {/* Left Wood Wall Backing Around Window */}
        <mesh position={[-0.25, 2.8, -1.0]} receiveShadow>
          <boxGeometry args={[3.6, 10, 0.3]} />
          <meshStandardMaterial map={textures?.woodWall || null} color="#E6BA92" roughness={0.85} />
        </mesh>

        {/* Sunlit Multi-Pane Window Frame */}
        <group position={[0.05, 3.35, -0.78]}>
          {/* Bright Blue Outdoor Sky & Trees Behind Window */}
          <mesh position={[0, 0, -0.05]}>
            <planeGeometry args={[2.15, 2.35]} />
            <meshBasicMaterial color="#39A9F5" />
          </mesh>
          <mesh position={[-0.45, 0.55, -0.03]}>
            <boxGeometry args={[0.7, 0.22, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.4, -0.68, -0.02]}>
            <boxGeometry args={[2.15, 0.9, 0.02]} />
            <meshBasicMaterial color="#64B947" />
          </mesh>
          <mesh position={[-0.5, -0.35, -0.01]}>
            <boxGeometry args={[0.65, 0.65, 0.02]} />
            <meshBasicMaterial color="#499832" />
          </mesh>
          {/* Window Wood Mullions */}
          <mesh position={[0, 0, 0.04]} castShadow>
            <boxGeometry args={[0.14, 2.4, 0.14]} />
            <meshStandardMaterial color="#4B2A18" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.08, 0.04]} castShadow>
            <boxGeometry args={[2.2, 0.14, 0.14]} />
            <meshStandardMaterial color="#4B2A18" roughness={0.8} />
          </mesh>
          {/* Outer Window Trim */}
          <mesh position={[0, 1.22, 0.05]} castShadow>
            <boxGeometry args={[2.35, 0.18, 0.18]} />
            <meshStandardMaterial color="#3E2315" roughness={0.8} />
          </mesh>
          <mesh position={[0, -1.22, 0.05]} castShadow>
            <boxGeometry args={[2.35, 0.18, 0.18]} />
            <meshStandardMaterial color="#3E2315" roughness={0.8} />
          </mesh>
          <mesh position={[-1.1, 0, 0.05]} castShadow>
            <boxGeometry args={[0.18, 2.45, 0.18]} />
            <meshStandardMaterial color="#3E2315" roughness={0.8} />
          </mesh>
          <mesh position={[1.1, 0, 0.05]} castShadow>
            <boxGeometry args={[0.18, 2.45, 0.18]} />
            <meshStandardMaterial color="#3E2315" roughness={0.8} />
          </mesh>
          {/* Warm Sunbeam Shaft */}
          <mesh position={[1.15, -0.7, 0.75]} rotation={[0.1, 0.15, -0.45]}>
            <planeGeometry args={[1.6, 3.2]} />
            <meshBasicMaterial
              color="#FFF0C5"
              transparent
              opacity={0.13}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Left Wooden Shelf Ledge */}
        <mesh position={[0.15, 1.15, -0.15]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.28, 1.2]} />
          <meshStandardMaterial color="#854E2D" roughness={0.78} />
        </mesh>
        {/* Potted Voxel Plant */}
        <group position={[-0.38, 1.48, 0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.34, 0.38]} />
            <meshStandardMaterial color="#A84C24" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[0.52, 0.4, 0.52]} />
            <meshStandardMaterial color="#64B947" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[0.3, 0.25, 0.3]} />
            <meshStandardMaterial color="#82D962" roughness={0.82} />
          </mesh>
        </group>
        {/* 3D Voxel Construction Worker Figurine */}
        <VoxelWorkerFigurine3D position={[0.38, 1.3, 0.14]} rotationY={0.22} />

        {/* Left Glowing Desk Lantern */}
        <GlowingLantern3D position={[-0.3, 0.22, 1.05]} scale={1.0} lightIntensity={2.0} />
      </group>

      {/* RIGHT SIDE: Shelves, Green Mascot, Books, Gold Trophy, Framed Art, Headphones, Lantern */}
      <group position={[4.25, 0, -0.05]} rotation={[0, -0.34, 0]}>
        {/* Right Wood Wall Backing */}
        <mesh position={[0.25, 2.8, -1.0]} receiveShadow>
          <boxGeometry args={[3.6, 10, 0.3]} />
          <meshStandardMaterial map={textures?.woodWall || null} color="#E6BA92" roughness={0.85} />
        </mesh>

        {/* Top Wooden Shelf */}
        <mesh position={[-0.1, 3.65, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.18, 0.88]} />
          <meshStandardMaterial color="#754326" roughness={0.78} />
        </mesh>
        {/* Green Voxel Block Mascot on Top Shelf */}
        <group position={[0.15, 4.02, -0.35]} rotation={[0, -0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.54, 0.54, 0.54]} />
            <meshStandardMaterial color="#64B947" roughness={0.7} />
          </mesh>
          <mesh position={[-0.12, 0.08, 0.275]}>
            <boxGeometry args={[0.1, 0.1, 0.02]} />
            <meshBasicMaterial color="#241A16" />
          </mesh>
          <mesh position={[0.12, 0.08, 0.275]}>
            <boxGeometry args={[0.1, 0.1, 0.02]} />
            <meshBasicMaterial color="#241A16" />
          </mesh>
          <mesh position={[0, -0.1, 0.275]}>
            <boxGeometry args={[0.18, 0.14, 0.02]} />
            <meshBasicMaterial color="#241A16" />
          </mesh>
        </group>

        {/* Second Wooden Shelf (Books + Gold Trophy) */}
        <mesh position={[-0.1, 2.75, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.18, 0.88]} />
          <meshStandardMaterial color="#754326" roughness={0.78} />
        </mesh>
        {/* Standing Colorful Books */}
        {[
          { x: -0.78, h: 0.62, c: '#2563EB' },
          { x: -0.58, h: 0.68, c: '#3A7D24' },
          { x: -0.36, h: 0.72, c: '#DC2626' },
          { x: -0.16, h: 0.58, c: '#FFC928' },
        ].map((b, i) => (
          <mesh key={i} position={[b.x, 2.84 + b.h / 2, -0.38]} castShadow>
            <boxGeometry args={[0.16, b.h, 0.42]} />
            <meshStandardMaterial color={b.c} roughness={0.6} />
          </mesh>
        ))}
        {/* Gold Voxel Trophy Cup */}
        <group position={[0.25, 2.86, -0.35]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.38, 0.12, 0.38]} />
            <meshStandardMaterial color="#3E2315" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.14, 0.22, 0.14]} />
            <meshStandardMaterial color="#FFC928" roughness={0.25} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.42, 0.34, 0.42]} />
            <meshStandardMaterial color="#FFC928" roughness={0.22} metalness={0.5} />
          </mesh>
          <mesh position={[-0.27, 0.45, 0]} castShadow>
            <boxGeometry args={[0.12, 0.2, 0.12]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.25} metalness={0.45} />
          </mesh>
          <mesh position={[0.27, 0.45, 0]} castShadow>
            <boxGeometry args={[0.12, 0.2, 0.12]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.25} metalness={0.45} />
          </mesh>
        </group>

        {/* Framed Excavator Pixel Illustration on Right Wall */}
        <group position={[0.15, 1.75, -0.68]}>
          <mesh castShadow>
            <boxGeometry args={[1.18, 1.0, 0.12]} />
            <meshStandardMaterial color="#50301F" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[0.96, 0.78]} />
            <meshBasicMaterial map={textures?.framedArt || null} />
          </mesh>
        </group>

        {/* Hanging 3D Retro Headphones */}
        <group position={[-0.65, 1.48, -0.58]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.46, 0.1, 0.18]} />
            <meshStandardMaterial color="#241A16" roughness={0.6} />
          </mesh>
          <mesh position={[-0.22, -0.05, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.24]} />
            <meshStandardMaterial color="#3E2B23" roughness={0.55} />
          </mesh>
          <mesh position={[0.22, -0.05, 0]} castShadow>
            <boxGeometry args={[0.18, 0.36, 0.24]} />
            <meshStandardMaterial color="#3E2B23" roughness={0.55} />
          </mesh>
        </group>

        {/* Right Desk Glowing Lantern */}
        <GlowingLantern3D position={[0.3, 0.22, 1.05]} scale={1.0} lightIntensity={2.0} />
      </group>

      {/* Top Ceiling Glowing Lanterns Flanking Above TV */}
      <GlowingLantern3D position={[-2.0, 4.92, 0.15]} scale={0.92} lightIntensity={1.65} />
      <GlowingLantern3D position={[2.0, 4.92, 0.15]} scale={0.92} lightIntensity={1.65} />

      {/* Hanging Voxel Leaf Vines */}
      <HangingVoxelVine position={[-3.7, 5.2, 0.35]} length={1.8} phase={0.1} />
      <HangingVoxelVine position={[-3.2, 5.25, 0.15]} length={1.15} phase={1.2} />
      <HangingVoxelVine position={[3.2, 5.25, 0.25]} length={1.65} phase={2.1} />
      <HangingVoxelVine position={[3.7, 5.2, 0.45]} length={1.3} phase={0.7} />

      {/* Central Dimensional 3D CRT Television */}
      <CenterCrtTelevision onToggleCrt={onToggleCrt} onToggleSound={onToggleSound} />

      {/* Foreground Left & Right Chunky 3D Arcade Consoles */}
      <group scale={0.92} position={[-3.55, 0.04, 1.75]}>
        <ArcadeConsole3D
          side="left"
          position={[0, 0, 0]}
          rotation={[0.28, 0.36, 0]}
        />
      </group>
      <group scale={0.92} position={[3.55, 0.04, 1.75]}>
        <ArcadeConsole3D
          side="right"
          position={[0, 0, 0]}
          rotation={[0.28, -0.36, 0]}
        />
      </group>
    </group>
  );
}

export function ArcadeRoomScene({ overlayRef, onToggleCrt, onToggleSound }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    pointerRef.current.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
      className="absolute inset-0 bg-[#3B2214]"
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.08, 9.2], fov: 38, near: 0.1, far: 80 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        className="w-full h-full"
      >
        <color attach="background" args={['#3B2214']} />
        <RoomCameraRig pointerRef={pointerRef} overlayRef={overlayRef} />
        <ArcadeRoomEnvironment
          onToggleCrt={onToggleCrt}
          onToggleSound={onToggleSound}
        />
      </Canvas>
    </div>
  );
}
