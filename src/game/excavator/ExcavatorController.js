import { clamp, damp } from '../../utils/helpers';
import { CONTROL_MODES, EXCAVATOR_LIMITS, SITE_ZONES } from '../gameplay/GameConstants';

/**
 * Computes approximate world positions of key excavator joints via forward kinematics
 * so ground clearance, dumper hull, and mission obstacle collisions can be enforced
 * before committing joint rotations.
 */
function computeBucketWorldEstimate(turretYaw, boomPitch, dipperPitch) {
  // Upper body offset: [0, 0.72, 0]
  // Boom pivot in upper body: [0.15, 0.58, 0.62]
  // Boom tip (dipper pivot) in boom local: [0, 0.85, 2.70]
  // Dipper tip (bucket pivot) in dipper local: [0, -1.85, 0]
  // Bucket center/tip offset in bucket local: [0, -0.38, 0.16]
  const bx = 0.15;
  const by = 0.72 + 0.58;
  const bz = 0.62;

  const cosB = Math.cos(boomPitch);
  const sinB = Math.sin(boomPitch);
  const dyLocal = 0.85 * cosB - 2.7 * sinB;
  const dzLocal = 0.85 * sinB + 2.7 * cosB;

  const totalArmPitch = boomPitch + dipperPitch;
  const cosD = Math.cos(totalArmPitch);
  const sinD = Math.sin(totalArmPitch);
  // Dipper + bucket length (~2.22m down)
  const tipYLocal = by + dyLocal - 2.22 * cosD;
  const tipZLocal = bz + dzLocal - 2.22 * sinD;

  const cosT = Math.cos(turretYaw);
  const sinT = Math.sin(turretYaw);
  const worldX = bx * cosT + tipZLocal * sinT;
  const worldZ = -bx * sinT + tipZLocal * cosT;

  return { x: worldX, y: tipYLocal, z: worldZ };
}

function isInsideTruckSolidHull(pos) {
  const [tx, , tz] = SITE_ZONES.DUMP_TRUCK.position;
  const rotY = SITE_ZONES.DUMP_TRUCK.rotationY;
  const dx = pos.x - tx;
  const dz = pos.z - tz;

  const cos = Math.cos(-rotY);
  const sin = Math.sin(-rotY);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;

  // Solid truck cab (lz < -0.45) is tall; dump bed walls block below y = 1.32
  const inFootprint = Math.abs(lx) < 1.12 && lz > -2.0 && lz < 1.85;
  if (!inFootprint) return false;
  if (lz < -0.45 && pos.y < 1.95) return true; // Truck cab height
  if (pos.y < 1.25) return true; // Truck bed & chassis below rim
  return false;
}

function findHitObstacle(pos, obstacles = []) {
  const pad = 0.32;
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    const [ox, oy, oz] = obs.position;
    const [sx, sy, sz] = obs.size;
    if (
      Math.abs(pos.x - ox) <= sx * 0.5 + pad &&
      Math.abs(pos.y - oy) <= sy * 0.5 + pad &&
      Math.abs(pos.z - oz) <= sz * 0.5 + pad
    ) {
      return obs;
    }
  }
  return null;
}

/**
 * Centralized mechanical controller for the articulated excavator.
 * Reads either webcam hand tracking or keyboard fallback, enforces ground/truck/obstacle
 * physical bounds, and smoothly interpolates joint angles.
 */
export class ExcavatorController {
  constructor() {
    this.reset();
  }

  reset() {
    this.turretYaw = EXCAVATOR_LIMITS.turretYaw.initial;
    this.boomPitch = EXCAVATOR_LIMITS.boomPitch.initial;
    this.dipperPitch = EXCAVATOR_LIMITS.dipperPitch.initial;
    this.bucketPitch = EXCAVATOR_LIMITS.bucketPitch.initial;

    this.targetTurretYaw = this.turretYaw;
    this.targetBoomPitch = this.boomPitch;
    this.targetDipperPitch = this.dipperPitch;
    this.targetBucketPitch = this.bucketPitch;

    this.isBucketClosed = false;
    this.motionIntensity = 0;
  }

  update(control, delta, active, { controlMode = CONTROL_MODES.WEBCAM, obstacles = [], onObstacleHit } = {}) {
    const dt = Math.min(delta, 0.05);
    this.motionIntensity = 0;

    let turretAxis = 0;
    let boomAxis = 0;
    let dipperAxis = 0;
    let desiredBucketClosed = this.isBucketClosed;
    let hasLiveInput = false;

    if (active) {
      if (controlMode === CONTROL_MODES.KEYBOARD) {
        turretAxis = control.keyboard.turret;
        boomAxis = control.keyboard.boom;
        dipperAxis = control.keyboard.dipper;
        desiredBucketClosed = control.keyboard.bucketClosed;
        hasLiveInput = true;
      } else if (control.isTracking) {
        turretAxis = control.turretInput;
        boomAxis = control.boomInput;
        dipperAxis = control.dipperInput;
        desiredBucketClosed = Boolean(control.bucketClosed);
        hasLiveInput = true;
      } else if (control.keyboard?.active) {
        // Allow keyboard assist if user presses keys during testing
        turretAxis = control.keyboard.turret;
        boomAxis = control.keyboard.boom;
        dipperAxis = control.keyboard.dipper;
        desiredBucketClosed = control.keyboard.bucketClosed;
        hasLiveInput = true;
      }
    }

    if (active && hasLiveInput) {
      const turretSpeed = 1.5;
      const boomSpeed = 1.0;
      const dipperSpeed = 0.95;

      const candidateTurret = clamp(
        this.targetTurretYaw + turretAxis * turretSpeed * dt,
        EXCAVATOR_LIMITS.turretYaw.min,
        EXCAVATOR_LIMITS.turretYaw.max
      );
      const candidateBoom = clamp(
        this.targetBoomPitch - boomAxis * boomSpeed * dt,
        EXCAVATOR_LIMITS.boomPitch.min,
        EXCAVATOR_LIMITS.boomPitch.max
      );

      // Gentle reach coordination when user isn't manually pushing depth/Q/E
      const coordinatedDipper =
        Math.abs(dipperAxis) > 0.02
          ? this.targetDipperPitch - dipperAxis * dipperSpeed * dt
          : this.targetDipperPitch - boomAxis * 0.14 * dt;

      const candidateDipper = clamp(
        coordinatedDipper,
        EXCAVATOR_LIMITS.dipperPitch.min,
        EXCAVATOR_LIMITS.dipperPitch.max
      );

      const estPos = computeBucketWorldEstimate(candidateTurret, candidateBoom, candidateDipper);

      // Floor protection: allow dipping slightly inside soil pit (-0.12), keep solid floor >= 0.02 elsewhere
      const distToPit = Math.hypot(
        estPos.x - SITE_ZONES.DIG_ZONE.center[0],
        estPos.z - SITE_ZONES.DIG_ZONE.center[2]
      );
      const minAllowedY = distToPit <= 2.15 ? -0.14 : 0.04;

      let nextBoom = candidateBoom;
      let nextDipper = candidateDipper;
      if (estPos.y < minAllowedY && nextBoom > this.targetBoomPitch) {
        nextBoom = this.targetBoomPitch;
      }

      const postFloorPos = computeBucketWorldEstimate(candidateTurret, nextBoom, nextDipper);
      const hitTruck = isInsideTruckSolidHull(postFloorPos);
      const hitObstacle = findHitObstacle(postFloorPos, obstacles);

      if (hitObstacle) {
        if (onObstacleHit) onObstacleHit(hitObstacle.label);
      } else if (!hitTruck) {
        this.targetTurretYaw = candidateTurret;
        this.targetBoomPitch = nextBoom;
        this.targetDipperPitch = nextDipper;
      } else {
        // When near truck side walls, still allow lifting boom upward freely!
        if (nextBoom < this.targetBoomPitch) {
          this.targetBoomPitch = nextBoom;
        }
      }

      this.isBucketClosed = desiredBucketClosed;
      this.targetBucketPitch = this.isBucketClosed ? -0.78 : 0.36;
      this.motionIntensity = Math.min(
        1,
        Math.hypot(turretAxis, boomAxis, dipperAxis)
      );
    }

    this.turretYaw = damp(this.turretYaw, this.targetTurretYaw, 10, dt);
    this.boomPitch = damp(this.boomPitch, this.targetBoomPitch, 10, dt);
    this.dipperPitch = damp(this.dipperPitch, this.targetDipperPitch, 9, dt);
    this.bucketPitch = damp(this.bucketPitch, this.targetBucketPitch, 13, dt);

    return {
      turretYaw: this.turretYaw,
      boomPitch: this.boomPitch,
      dipperPitch: this.dipperPitch,
      bucketPitch: this.bucketPitch,
      isBucketClosed: this.isBucketClosed,
      motionIntensity: this.motionIntensity,
    };
  }
}
