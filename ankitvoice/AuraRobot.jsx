import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { GAME_STATES } from '../game/gameplay/GameConstants';
import { useGameStore } from '../store/gameStore';
import { AURA_STATES, getExpressionForState } from './AuraExpressions';
import { AuraMovementController } from './AuraMovementController';
import { auraLiveChannel, useAuraStore } from './auraStore';

const PARTICLE_OFFSETS = [
  [-0.55, 0.35, 0.25],
  [0.55, 0.45, -0.2],
  [-0.35, 0.75, -0.35],
  [0.4, 0.7, 0.35],
  [0, 0.9, 0],
  [-0.65, 0.15, -0.25],
];

/**
 * Custom voxel-style AURA 2.0 companion robot rendered in the Three.js scene.
 * Maintains the Minecraft-inspired construction-yellow & charcoal aesthetic.
 */
export function AuraRobot({ previewMode = false }) {
  const rootRef = useRef();
  const bodyRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftAntennaRef = useRef();
  const rightAntennaRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const thrusterRef = useRef();
  const particlesRef = useRef();

  const movementRef = useRef(new AuraMovementController());

  const auraState = useAuraStore((s) => s.auraState);
  const expr = useMemo(() => getExpressionForState(auraState), [auraState]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const gameState = useGameStore.getState().gameState;
    const currentAuraState = useAuraStore.getState().auraState;

    const effectiveAuraState =
      gameState === GAME_STATES.MISSION_COMPLETED
        ? AURA_STATES.MISSION_COMPLETE
        : currentAuraState;

    const targetZone = previewMode
      ? 'IDLE'
      : gameState === GAME_STATES.MISSION_COMPLETED
      ? 'MISSION_COMPLETE'
      : auraLiveChannel.targetZone;

    const pose = movementRef.current.update(
      delta,
      targetZone,
      effectiveAuraState,
      state.camera.position
    );

    if (rootRef.current) {
      rootRef.current.position.set(pose.x, pose.y, pose.z);
      rootRef.current.rotation.y = pose.yaw;
      auraLiveChannel.robotPosition[0] = pose.x;
      auraLiveChannel.robotPosition[1] = pose.y;
      auraLiveChannel.robotPosition[2] = pose.z;
    }

    // Expressive body tilt / spin
    if (bodyRef.current) {
      if (effectiveAuraState === AURA_STATES.THINKING) {
        bodyRef.current.rotation.y = Math.sin(t * 5) * 0.25;
        bodyRef.current.rotation.z = 0;
      } else if (effectiveAuraState === AURA_STATES.ERROR) {
        bodyRef.current.rotation.z = 0.16;
        bodyRef.current.rotation.y = 0;
      } else if (
        effectiveAuraState === AURA_STATES.SUCCESS ||
        effectiveAuraState === AURA_STATES.MISSION_COMPLETE
      ) {
        bodyRef.current.rotation.y = Math.sin(t * 6) * 0.45;
        bodyRef.current.rotation.z = 0;
      } else {
        bodyRef.current.rotation.y = 0;
        bodyRef.current.rotation.z = Math.sin(t * 1.4) * 0.03;
      }
    }

    // Mechanical arm animation
    const armSwing =
      effectiveAuraState === AURA_STATES.MISSION_COMPLETE ||
      effectiveAuraState === AURA_STATES.SUCCESS
        ? Math.sin(t * 8) * 0.55 - 0.5
        : Math.sin(t * 2.4) * 0.15;
    if (leftArmRef.current) leftArmRef.current.rotation.x = armSwing;
    if (rightArmRef.current) rightArmRef.current.rotation.x = -armSwing;

    // Antennae wiggle
    const antAngle = Math.sin(t * expr.antennaSpeed) * 0.16;
    if (leftAntennaRef.current) leftAntennaRef.current.rotation.z = 0.18 + antAngle;
    if (rightAntennaRef.current) rightAntennaRef.current.rotation.z = -0.18 - antAngle;

    // Occasional natural eye blink in IDLE
    const blink =
      effectiveAuraState === AURA_STATES.IDLE && Math.sin(t * 0.9) > 0.97 ? 0.15 : 1.0;
    if (leftEyeRef.current) leftEyeRef.current.scale.set(expr.eyeScaleX, expr.eyeScaleY * blink, 1);
    if (rightEyeRef.current) rightEyeRef.current.scale.set(expr.eyeScaleX, expr.eyeScaleY * blink, 1);

    // Hover thruster pulse
    if (thrusterRef.current) {
      const pulse = 0.85 + Math.sin(t * 12) * 0.15;
      thrusterRef.current.scale.set(pulse, 1, pulse);
    }

    // Celebration voxel particles
    if (particlesRef.current) {
      particlesRef.current.visible =
        effectiveAuraState === AURA_STATES.MISSION_COMPLETE ||
        effectiveAuraState === AURA_STATES.SUCCESS;
      if (particlesRef.current.visible) {
        particlesRef.current.rotation.y = t * 1.8;
      }
    }
  });

  return (
    <group ref={rootRef} name="AuraRobotRoot" position={[-1.85, 2.25, -1.35]}>
      <group ref={bodyRef}>
        {/* Main Construction-Yellow Voxel Body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.58, 0.54, 0.52]} />
          <meshStandardMaterial color="#facc15" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Top Charcoal Cap */}
        <mesh position={[0, 0.29, 0]} castShadow>
          <boxGeometry args={[0.48, 0.07, 0.44]} />
          <meshStandardMaterial color="#1f2328" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Dark Charcoal Visor Frame (+Z Front) */}
        <mesh position={[0, 0.03, 0.255]}>
          <boxGeometry args={[0.46, 0.34, 0.04]} />
          <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Glowing Pixel Eyes */}
        <mesh ref={leftEyeRef} position={[-0.11, 0.07, 0.28]}>
          <boxGeometry args={[0.1, 0.1, 0.025]} />
          <meshStandardMaterial
            color={expr.eyeColor}
            emissive={expr.eyeColor}
            emissiveIntensity={expr.eyeEmissiveIntensity}
          />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.11, 0.07, 0.28]}>
          <boxGeometry args={[0.1, 0.1, 0.025]} />
          <meshStandardMaterial
            color={expr.eyeColor}
            emissive={expr.eyeColor}
            emissiveIntensity={expr.eyeEmissiveIntensity}
          />
        </mesh>

        {/* Expressive Pixel Mouth */}
        <mesh
          position={[0, -0.07, 0.28]}
          scale={[
            expr.mouthPattern === 'open' ? 0.85 : expr.mouthPattern === 'dash' ? 0.5 : 1.0,
            expr.mouthPattern === 'open' ? 1.8 : 1.0,
            1,
          ]}
        >
          <boxGeometry args={[0.18, 0.04, 0.02]} />
          <meshStandardMaterial
            color={expr.eyeColor}
            emissive={expr.eyeColor}
            emissiveIntensity={expr.eyeEmissiveIntensity * 0.8}
          />
        </mesh>

        {/* Side Mechanical Vent Plates */}
        <mesh position={[-0.3, 0.02, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.28]} />
          <meshStandardMaterial color="#1f2328" roughness={0.7} metalness={0.4} />
        </mesh>
        <mesh position={[0.3, 0.02, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.28]} />
          <meshStandardMaterial color="#1f2328" roughness={0.7} metalness={0.4} />
        </mesh>

        {/* Small Mechanical Arms */}
        <group ref={leftArmRef} position={[-0.36, -0.06, 0.04]}>
          <mesh position={[0, -0.1, 0]} castShadow>
            <boxGeometry args={[0.1, 0.24, 0.1]} />
            <meshStandardMaterial color="#374151" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.23, 0.03]}>
            <boxGeometry args={[0.11, 0.07, 0.12]} />
            <meshStandardMaterial color="#facc15" roughness={0.5} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.36, -0.06, 0.04]}>
          <mesh position={[0, -0.1, 0]} castShadow>
            <boxGeometry args={[0.1, 0.24, 0.1]} />
            <meshStandardMaterial color="#374151" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.23, 0.03]}>
            <boxGeometry args={[0.11, 0.07, 0.12]} />
            <meshStandardMaterial color="#facc15" roughness={0.5} />
          </mesh>
        </group>

        {/* Two Antennae */}
        <group ref={leftAntennaRef} position={[-0.15, 0.33, -0.04]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.04, 0.24, 0.04]} />
            <meshStandardMaterial color="#1f2328" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <boxGeometry args={[0.08, 0.08, 0.08]} />
            <meshStandardMaterial
              color={expr.eyeColor}
              emissive={expr.eyeColor}
              emissiveIntensity={expr.eyeEmissiveIntensity}
            />
          </mesh>
        </group>

        <group ref={rightAntennaRef} position={[0.15, 0.33, -0.04]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.04, 0.24, 0.04]} />
            <meshStandardMaterial color="#1f2328" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.26, 0]}>
            <boxGeometry args={[0.08, 0.08, 0.08]} />
            <meshStandardMaterial
              color={expr.eyeColor}
              emissive={expr.eyeColor}
              emissiveIntensity={expr.eyeEmissiveIntensity}
            />
          </mesh>
        </group>

        {/* Floating Hover Engine */}
        <mesh position={[0, -0.31, 0]}>
          <boxGeometry args={[0.34, 0.08, 0.34]} />
          <meshStandardMaterial color="#1f2328" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh ref={thrusterRef} position={[0, -0.38, 0]}>
          <boxGeometry args={[0.24, 0.06, 0.24]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      {/* Celebration Cyan Voxel Particles */}
      <group ref={particlesRef} visible={false}>
        {PARTICLE_OFFSETS.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <boxGeometry args={[0.09, 0.09, 0.09]} />
            <meshStandardMaterial
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={2.5}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
