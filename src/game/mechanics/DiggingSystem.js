import { useGameStore } from '../../store/gameStore';
import { distance2D } from '../../utils/helpers';
import { BUCKET_BITE_PCT, SITE_ZONES } from '../gameplay/GameConstants';
import { soilVoxelSystem } from './SoilVoxelSystem';

/**
 * Evaluates bucket world position against voxel soil pit, dumper bed container,
 * and mission obstacles. Handles scoop bites, strict overhead unloading, and spill detection.
 */
export class DiggingSystem {
  constructor() {
    this.wasBucketClosed = false;
    this.lastInDigZone = false;
    this.lastInUnloadZone = false;
    this.lastIsAccurate = false;
    this.digCooldown = 0;
  }

  reset() {
    this.wasBucketClosed = false;
    this.lastInDigZone = false;
    this.lastInUnloadZone = false;
    this.lastIsAccurate = false;
    this.digCooldown = 0;
  }

  isInsideDigZone(pos, mission) {
    const { center, maxHeight } = SITE_ZONES.DIG_ZONE;
    const radius = mission?.digRadius || SITE_ZONES.DIG_ZONE.radius;
    const horizDist = distance2D(
      { x: pos.x, y: pos.z },
      { x: center[0], y: center[2] }
    );
    return horizDist <= radius && pos.y <= maxHeight && pos.y >= -0.25;
  }

  /**
   * Checks whether bucket is positioned directly above the Dump Truck's open container
   * in the truck's rotated local frame.
   */
  evaluateDumperZone(pos) {
    const [tx, , tz] = SITE_ZONES.DUMP_TRUCK.position;
    const rotY = SITE_ZONES.DUMP_TRUCK.rotationY;
    const dx = pos.x - tx;
    const dz = pos.z - tz;

    const cos = Math.cos(-rotY);
    const sin = Math.sin(-rotY);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;

    // Dump bed is centered at local z = +0.55, inner width ~1.6m, length ~2.1m
    const bedLz = lz - 0.55;
    const inUnloadZone =
      Math.abs(lx) <= 1.08 &&
      Math.abs(bedLz) <= 1.32 &&
      pos.y >= 1.05 &&
      pos.y <= 3.75;

    const isAccurate =
      inUnloadZone && Math.abs(lx) <= 0.55 && Math.abs(bedLz) <= 0.72;

    return { inUnloadZone, isAccurate };
  }

  update(bucketWorldPos, isBucketClosed, delta) {
    this.digCooldown = Math.max(0, this.digCooldown - delta);

    const store = useGameStore.getState();
    const mission = store.mission;

    const inDigZone = this.isInsideDigZone(bucketWorldPos, mission);
    const { inUnloadZone, isAccurate } = this.evaluateDumperZone(bucketWorldPos);

    if (
      inDigZone !== this.lastInDigZone ||
      inUnloadZone !== this.lastInUnloadZone ||
      isAccurate !== this.lastIsAccurate
    ) {
      this.lastInDigZone = inDigZone;
      this.lastInUnloadZone = inUnloadZone;
      this.lastIsAccurate = isAccurate;
      store.setZoneStatus(inDigZone, inUnloadZone, isAccurate);
    }

    // 1. Digging: bucket enters soil area and performs pinch/scoop (bites up to 100%)
    const justClosed = isBucketClosed && !this.wasBucketClosed;
    const nearSoil = soilVoxelSystem.hasActiveNear(bucketWorldPos, 1.08);
    if (
      store.bucketFill < 100 &&
      isBucketClosed &&
      (inDigZone || nearSoil) &&
      bucketWorldPos.y <= 1.55 &&
      (justClosed || this.digCooldown <= 0)
    ) {
      const removed = soilVoxelSystem.digAt(bucketWorldPos, 1.15, 2);
      if (removed.length > 0 || inDigZone) {
        const biteSuccess = store.recordDigBite(bucketWorldPos, BUCKET_BITE_PCT);
        if (biteSuccess) {
          store.setSoilRemainingRatio(soilVoxelSystem.getRemainingRatio());
          this.digCooldown = 0.42;
        }
      }
    }

    // 2. Unloading: bucket opens ONLY while genuinely above the dumper bed
    if (store.bucketFill > 0 && !isBucketClosed) {
      if (inUnloadZone) {
        store.recordUnload(bucketWorldPos, isAccurate);
      } else if (this.wasBucketClosed && (!inDigZone || bucketWorldPos.y > 0.95)) {
        // Opened outside both dumper bed & dig pit while carrying soil -> spill!
        store.recordSpill(bucketWorldPos);
      }
    }

    this.wasBucketClosed = isBucketClosed;
  }
}
