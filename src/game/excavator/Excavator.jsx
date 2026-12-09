import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../../audio/SoundEngine';
import { liveControlBuffer, useControlStore } from '../../store/controlStore';
import { useGameStore } from '../../store/gameStore';
import { GAME_STATES } from '../gameplay/GameConstants';
import { DiggingSystem } from '../mechanics/DiggingSystem';
import { soilVoxelSystem } from '../mechanics/SoilVoxelSystem';
import { Boom } from './Boom';
import { Bucket } from './Bucket';
import { Dipper } from './Dipper';
import { ExcavatorBody, ExcavatorTracks } from './ExcavatorBody';
import { ExcavatorController } from './ExcavatorController';

const _bucketWorldPos = new THREE.Vector3();

export function Excavator({ previewMode = false }) {
  const turretRef = useRef();
  const boomRef = useRef();
  const dipperRef = useRef();
  const bucketRef = useRef();
  const bucketTipRef = useRef();

  const controllerRef = useRef(new ExcavatorController());
  const diggingSystemRef = useRef(new DiggingSystem());

  const bucketFill = useGameStore((s) => s.bucketFill);
  const missionRunId = useGameStore((s) => s.missionRunId);
  const mission = useGameStore((s) => s.mission);
  const gameState = useGameStore((s) => s.gameState);

  // Reset controller, digging state, and soil voxel pit whenever a new mission run begins
  useEffect(() => {
    if (previewMode) return;
    controllerRef.current.reset();
    diggingSystemRef.current.reset();
    liveControlBuffer.keyboard.bucketClosed = false;
    useControlStore.getState().setKeyboardBucketClosed(false);
    soilVoxelSystem.reset(mission.gridConfig);
    useGameStore.getState().setSoilRemainingRatio(soilVoxelSystem.getRemainingRatio());
  }, [missionRunId, mission.gridConfig, previewMode]);

  useFrame((state, delta) => {
    if (previewMode) {
      const t = state.clock.elapsedTime;
      if (turretRef.current) turretRef.current.rotation.y = Math.sin(t * 0.45) * 0.55;
      if (boomRef.current) boomRef.current.rotation.x = -0.22 + Math.sin(t * 0.7) * 0.14;
      if (dipperRef.current) dipperRef.current.rotation.x = -0.3 + Math.cos(t * 0.7) * 0.12;
      if (bucketRef.current) bucketRef.current.rotation.x = Math.sin(t * 1.1) * 0.35;
      return;
    }

    const store = useGameStore.getState();
    const isPlaying = store.gameState === GAME_STATES.PLAYING;

    if (isPlaying) {
      store.tickTimer(delta);
    }

    const joints = controllerRef.current.update(liveControlBuffer, delta, isPlaying, {
      controlMode: store.controlMode,
      obstacles: store.mission?.obstacles || [],
      onObstacleHit: (label) => store.recordObstacleHit(label),
    });

    if (isPlaying && joints.motionIntensity > 0.25) {
      soundEngine.playMovePulse(joints.motionIntensity);
    }

    if (turretRef.current) turretRef.current.rotation.y = joints.turretYaw;
    if (boomRef.current) boomRef.current.rotation.x = joints.boomPitch;
    if (dipperRef.current) dipperRef.current.rotation.x = joints.dipperPitch;
    if (bucketRef.current) bucketRef.current.rotation.x = joints.bucketPitch;

    if (isPlaying && bucketTipRef.current) {
      bucketTipRef.current.getWorldPosition(_bucketWorldPos);
      diggingSystemRef.current.update(_bucketWorldPos, joints.isBucketClosed, delta);
    }
  });

  return (
    <group name="ExcavatorRoot" position={[0, 0, 0]}>
      <ExcavatorTracks />
      <group ref={turretRef} name="ExcavatorTurretPivot">
        <ExcavatorBody active={previewMode || gameState === GAME_STATES.PLAYING}>
          <Boom ref={boomRef}>
            <Dipper ref={dipperRef}>
              <Bucket
                ref={bucketRef}
                bucketTipRef={bucketTipRef}
                bucketFill={previewMode ? 50 : bucketFill}
              />
            </Dipper>
          </Boom>
        </ExcavatorBody>
      </group>
    </group>
  );
}
