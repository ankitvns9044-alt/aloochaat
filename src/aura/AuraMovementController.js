import * as THREE from 'three';
import { SITE_ZONES } from '../game/gameplay/GameConstants';
import { AURA_STATES, getExpressionForState } from './AuraExpressions';

const WAYPOINTS = {
  IDLE: new THREE.Vector3(-1.85, 2.25, -1.35),
  EXCAVATOR: new THREE.Vector3(1.85, 2.25, -1.15),
  DIG_ZONE: new THREE.Vector3(-2.35, 2.15, 0.75),
  UNLOAD_ZONE: new THREE.Vector3(2.25, 2.5, 0.75),
  DUMP_TRUCK: new THREE.Vector3(2.25, 2.5, 0.75),
  MISSION_COMPLETE: new THREE.Vector3(-1.55, 2.35, -0.85),
};

const LOOK_TARGETS = {
  IDLE: new THREE.Vector3(0, 1.1, 0.2),
  EXCAVATOR: new THREE.Vector3(0, 1.2, 0.4),
  DIG_ZONE: new THREE.Vector3(...SITE_ZONES.DIG_ZONE.center),
  UNLOAD_ZONE: new THREE.Vector3(...SITE_ZONES.DUMP_TRUCK.position),
  DUMP_TRUCK: new THREE.Vector3(...SITE_ZONES.DUMP_TRUCK.position),
  MISSION_COMPLETE: new THREE.Vector3(0, 1.5, 2.0),
};

const AVOID_OBSTACLES = [
  { x: 0, z: 0, radius: 1.55 }, // Excavator base
  { x: SITE_ZONES.DIG_ZONE.center[0], z: SITE_ZONES.DIG_ZONE.center[2], radius: 1.35 },
  { x: SITE_ZONES.DUMP_TRUCK.position[0], z: SITE_ZONES.DUMP_TRUCK.position[2], radius: 1.55 },
];

/**
 * Lightweight delta-time autonomous movement controller for AURA 2.0.
 * Handles smooth waypoint navigation, hover bobbing, look-at orientation,
 * and simple obstacle/camera-sightline avoidance.
 */
export class AuraMovementController {
  constructor() {
    this.position = WAYPOINTS.IDLE.clone();
    this.targetPos = WAYPOINTS.IDLE.clone();
    this.lookPos = LOOK_TARGETS.IDLE.clone();
    this.yaw = 0.4;
    this.time = 0;
  }

  update(delta, targetZone, auraState, cameraPos) {
    const dt = Math.min(delta, 0.05);
    this.time += dt;

    const expr = getExpressionForState(auraState);
    const waypoint = WAYPOINTS[targetZone] || WAYPOINTS.IDLE;
    this.targetPos.copy(waypoint);

    // Smoothly interpolate toward target waypoint
    const moveFactor = 1 - Math.exp(-3.2 * dt);
    this.position.lerp(this.targetPos, moveFactor);

    // Lightweight 2D collision avoidance against excavator, soil pile, and dump truck
    for (const obs of AVOID_OBSTACLES) {
      const dx = this.position.x - obs.x;
      const dz = this.position.z - obs.z;
      const distSq = dx * dx + dz * dz;
      const minR = obs.radius;
      if (distSq < minR * minR && distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const push = (minR - dist) * 0.65;
        this.position.x += (dx / dist) * push;
        this.position.z += (dz / dist) * push;
      }
    }

    // Keep AURA behind/beside excavator so it never blocks camera's front view of the excavator
    if (this.position.z > 2.4) {
      this.position.z = THREE.MathUtils.lerp(this.position.z, 2.4, 0.25);
    }

    // Gentle hover + idle micro-sway
    const hoverOffset = Math.sin(this.time * expr.hoverSpeed) * expr.hoverAmplitude;
    const idleSwayX =
      auraState === AURA_STATES.IDLE ? Math.sin(this.time * 0.7) * 0.12 : 0;

    // Determine look target
    if (auraState === AURA_STATES.LISTENING && cameraPos) {
      this.lookPos.copy(cameraPos);
    } else {
      const baseLook = LOOK_TARGETS[targetZone] || LOOK_TARGETS.IDLE;
      this.lookPos.copy(baseLook);
      if (auraState === AURA_STATES.IDLE) {
        this.lookPos.x += Math.sin(this.time * 0.55) * 0.7;
      }
    }

    const desiredYaw = Math.atan2(
      this.lookPos.x - this.position.x,
      this.lookPos.z - this.position.z
    );

    // Shortest-angle yaw interpolation
    let yawDiff = desiredYaw - this.yaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    this.yaw += yawDiff * (1 - Math.exp(-5.0 * dt));

    return {
      x: this.position.x + idleSwayX,
      y: this.position.y + hoverOffset,
      z: this.position.z,
      yaw: this.yaw,
    };
  }
}
