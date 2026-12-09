import { SITE_ZONES } from '../gameplay/GameConstants';

const SOIL_SHADES = ['#7c4a24', '#6b3e1d', '#8c582e', '#5d3518'];

/**
 * Discrete voxel-based soil mound inside the excavation pit.
 * Supports carving individual voxels as the excavator scoops soil,
 * with automatic top-up if the player spills repeatedly so the mission never soft-locks.
 */
export class SoilVoxelSystem {
  constructor() {
    this.voxels = [];
    this.version = 0;
    this.initialCount = 1;
    this.gridConfig = { cols: 6, rows: 5, layers: 3, voxelSize: 0.56 };
    this.reset(this.gridConfig);
  }

  reset(gridConfig = { cols: 6, rows: 5, layers: 3, voxelSize: 0.56 }) {
    this.gridConfig = gridConfig;
    const { cols, rows, layers, voxelSize } = gridConfig;
    const [cx, , cz] = SITE_ZONES.DIG_ZONE.center;
    const voxels = [];

    for (let layer = 0; layer < layers; layer++) {
      // Taper higher layers inward to form an inviting voxel dirt pile
      const margin = layer === 0 ? 0 : layer === 1 ? 0.45 : 1.05;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lx = (c - (cols - 1) / 2) * voxelSize;
          const lz = (r - (rows - 1) / 2) * voxelSize;
          const radial = Math.hypot(lx, lz);
          const maxR = (Math.min(cols, rows) * voxelSize) * 0.56 - margin * voxelSize;
          if (radial > maxR) continue;

          voxels.push({
            id: voxels.length,
            x: cx + lx,
            y: voxelSize * 0.5 + layer * voxelSize * 0.92,
            z: cz + lz,
            size: voxelSize,
            layer,
            active: true,
            color: SOIL_SHADES[(c * 3 + r * 7 + layer * 5) % SOIL_SHADES.length],
          });
        }
      }
    }

    this.voxels = voxels;
    this.initialCount = Math.max(1, voxels.length);
    this.version += 1;
  }

  getActiveCount() {
    let count = 0;
    for (let i = 0; i < this.voxels.length; i++) {
      if (this.voxels[i].active) count += 1;
    }
    return count;
  }

  getRemainingRatio() {
    return this.getActiveCount() / this.initialCount;
  }

  hasActiveNear(pos, radius = 0.95) {
    const rSq = radius * radius;
    for (let i = 0; i < this.voxels.length; i++) {
      const v = this.voxels[i];
      if (!v.active) continue;
      const dx = v.x - pos.x;
      const dy = v.y - pos.y;
      const dz = v.z - pos.z;
      if (dx * dx + dy * dy + dz * dz <= rSq) return true;
    }
    return false;
  }

  /**
   * Removes up to `maxCount` active soil voxels closest to `pos` (preferring upper layers).
   * Returns removed voxel positions for particle bursts.
   */
  digAt(pos, radius = 1.05, maxCount = 2) {
    const candidates = [];
    const rSq = radius * radius;
    for (let i = 0; i < this.voxels.length; i++) {
      const v = this.voxels[i];
      if (!v.active) continue;
      const dx = v.x - pos.x;
      const dy = v.y - pos.y;
      const dz = v.z - pos.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq <= rSq) {
        candidates.push({ v, score: distSq - v.layer * 0.25 });
      }
    }

    if (candidates.length === 0) return [];

    candidates.sort((a, b) => a.score - b.score);
    const removed = [];
    const take = Math.min(maxCount, candidates.length);
    for (let i = 0; i < take; i++) {
      const v = candidates[i].v;
      v.active = false;
      removed.push({ x: v.x, y: v.y, z: v.z });
    }

    // Never allow complete soft-lock if player spilled many loads
    if (this.getActiveCount() < 4) {
      this.reset(this.gridConfig);
    } else {
      this.version += 1;
    }

    return removed;
  }
}

export const soilVoxelSystem = new SoilVoxelSystem();
