import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { liveEffectsBuffer } from '../../store/gameStore';

const MAX_PARTICLES = 96;

export function ParticleEffects() {
  const meshRef = useRef();

  const pool = useMemo(
    () =>
      Array.from({ length: MAX_PARTICLES }, () => ({
        active: false,
        x: 0,
        y: -20,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rot: 0,
        life: 0,
        maxLife: 0.8,
        size: 0.14,
        color: new THREE.Color('#7c4a24'),
      })),
    []
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorDig = useMemo(() => ['#754326', '#8E542E', '#5B321A', '#FFC928', '#FF8A00'].map((c) => new THREE.Color(c)), []);
  const colorSpill = useMemo(() => ['#EF4444', '#754326', '#FF8A00'].map((c) => new THREE.Color(c)), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const mesh = meshRef.current;
    if (!mesh) return;

    // Drain particle spawn events from liveEffectsBuffer
    while (liveEffectsBuffer.particleQueue.length > 0) {
      const evt = liveEffectsBuffer.particleQueue.shift();
      const [px, py, pz] = evt.position;
      let spawned = 0;

      for (let i = 0; i < MAX_PARTICLES && spawned < evt.count; i++) {
        const p = pool[i];
        if (p.active) continue;
        p.active = true;
        p.x = px + (Math.random() - 0.5) * 0.45;
        p.y = py + (Math.random() - 0.5) * 0.25;
        p.z = pz + (Math.random() - 0.5) * 0.45;

        if (evt.type === 'unload') {
          // Falling stream downward into dumper bed
          p.vx = (Math.random() - 0.5) * 1.1;
          p.vy = -1.2 - Math.random() * 1.8;
          p.vz = (Math.random() - 0.5) * 1.1;
          p.maxLife = 0.65 + Math.random() * 0.25;
          p.size = 0.16 + Math.random() * 0.08;
        } else {
          // Outward scoop / spill burst
          p.vx = (Math.random() - 0.5) * 3.4;
          p.vy = 1.6 + Math.random() * 2.6;
          p.vz = (Math.random() - 0.5) * 3.4;
          p.maxLife = 0.55 + Math.random() * 0.35;
          p.size = 0.12 + Math.random() * 0.09;
        }

        p.life = p.maxLife;
        p.rot = Math.random() * Math.PI;
        const palette = evt.type === 'spill' ? colorSpill : colorDig;
        p.color.copy(palette[Math.floor(Math.random() * palette.length)]);
        mesh.setColorAt(i, p.color);
        spawned += 1;
      }
    }

    let anyColor = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = pool[i];
      if (!p.active) {
        dummy.position.set(0, -30, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      p.life -= dt;
      if (p.life <= 0 || p.y < -0.2) {
        p.active = false;
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }

      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += 6 * dt;

      const s = p.size * Math.min(1, (p.life / p.maxLife) * 1.4);
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot * 0.7, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      anyColor = true;
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (anyColor && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[null, null, MAX_PARTICLES]}
      frustumCulled={false}
      castShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.92} />
    </instancedMesh>
  );
}
