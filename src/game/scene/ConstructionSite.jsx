import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { SITE_ZONES } from '../gameplay/GameConstants';
import { soilVoxelSystem } from '../mechanics/SoilVoxelSystem';
import { getPixelTextures } from '../textures/PixelTextures';

const MAX_SOIL_VOXELS = 120;

function VoxelSoilPit({ radius, highlighted }) {
  const meshRef = useRef();
  const lastVersionRef = useRef(-1);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);
  const textures = getPixelTextures();

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (lastVersionRef.current === soilVoxelSystem.version) return;
    lastVersionRef.current = soilVoxelSystem.version;

    const voxels = soilVoxelSystem.voxels;
    for (let i = 0; i < MAX_SOIL_VOXELS; i++) {
      const v = voxels[i];
      if (!v || !v.active) {
        dummy.position.set(0, -25, 0);
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      } else {
        dummy.position.set(v.x, v.y, v.z);
        dummy.rotation.set(0, 0, 0);
        const s = v.size * 0.96;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        colorObj.set(v.color);
        mesh.setColorAt(i, colorObj);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const [cx, , cz] = SITE_ZONES.DIG_ZONE.center;

  return (
    <group name="VoxelSoilPit">
      <instancedMesh
        ref={meshRef}
        args={[null, null, MAX_SOIL_VOXELS]}
        frustumCulled={false}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={textures?.soil || null}
          roughness={0.95}
          metalness={0.02}
        />
      </instancedMesh>

      {/* Pit Base Pad & Target Ring */}
      <group position={[cx, 0.02, cz]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[radius, 28]} />
          <meshStandardMaterial color="#50301F" roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.14, radius + 0.14, 32]} />
          <meshBasicMaterial
            color={highlighted ? '#64B947' : '#FFC928'}
            transparent
            opacity={highlighted ? 0.98 : 0.72}
          />
        </mesh>
      </group>
    </group>
  );
}

function DumpTruck({ position, rotationY, fillRatio, highlighted, hasLoadToDump }) {
  const beaconBobRef = useRef();
  const bedBounceRef = useRef();
  const bounceVelRef = useRef(0);
  const prevFillRef = useRef(fillRatio);
  const textures = getPixelTextures();

  useEffect(() => {
    if (fillRatio > prevFillRef.current + 0.01) {
      bounceVelRef.current = 0.24;
    }
    prevFillRef.current = fillRatio;
  }, [fillRatio]);

  useFrame((state, delta) => {
    if (beaconBobRef.current) {
      beaconBobRef.current.position.y = 2.48 + Math.sin(state.clock.elapsedTime * 5) * 0.18;
    }
    if (bedBounceRef.current) {
      if (bounceVelRef.current > 0.001) {
        const t = state.clock.elapsedTime * 28;
        bedBounceRef.current.position.y = Math.sin(t) * bounceVelRef.current;
        bounceVelRef.current = Math.max(0, bounceVelRef.current - delta * 0.65);
      } else {
        bedBounceRef.current.position.y = 0;
      }
    }
  });

  const layersVisible = Math.ceil(fillRatio * 4);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="DumpTruck">
      <group ref={bedBounceRef}>
        {/* Main Heavy Chassis */}
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.32, 3.88]} />
          <meshStandardMaterial color="#241A16" roughness={0.7} metalness={0.35} />
        </mesh>

        {/* Truck Cab (Front -Z) */}
        <group position={[0, 1.14, -1.25]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.68, 1.18, 1.12]} />
            <meshStandardMaterial color="#FFC928" roughness={0.38} metalness={0.16} />
          </mesh>
          {/* Cab Roof */}
          <mesh position={[0, 0.64, 0.02]} castShadow>
            <boxGeometry args={[1.74, 0.12, 1.18]} />
            <meshStandardMaterial color="#FFF0C5" roughness={0.45} />
          </mesh>
          {/* Orange Roof Beacon */}
          <mesh position={[0, 0.76, -0.1]}>
            <boxGeometry args={[0.24, 0.14, 0.24]} />
            <meshStandardMaterial color="#FF8A00" emissive="#FF8A00" emissiveIntensity={0.85} />
          </mesh>
          {/* Windshield */}
          <mesh position={[0, 0.12, -0.57]}>
            <boxGeometry args={[1.38, 0.56, 0.04]} />
            <meshStandardMaterial color="#39A9F5" roughness={0.14} metalness={0.65} />
          </mesh>
          {/* Front Grille & Hazard Bumper */}
          <mesh position={[0, -0.35, -0.6]}>
            <boxGeometry args={[1.62, 0.28, 0.12]} />
            <meshStandardMaterial map={textures?.hazard || null} color="#ffffff" roughness={0.5} />
          </mesh>
        </group>

        {/* Open Dump Bed (Rear +Z) */}
        <group position={[0, 0.96, 0.55]}>
          {/* Floor */}
          <mesh position={[0, -0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.14, 2.34]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.48} metalness={0.22} />
          </mesh>
          {/* Left & Right Side Walls */}
          <mesh position={[-0.88, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.84, 2.34]} />
            <meshStandardMaterial color="#FFC928" roughness={0.4} metalness={0.18} />
          </mesh>
          <mesh position={[0.88, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.84, 2.34]} />
            <meshStandardMaterial color="#FFC928" roughness={0.4} metalness={0.18} />
          </mesh>
          {/* Side Orange Trim Stripes */}
          <mesh position={[-0.96, 0.18, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 2.15]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.45} />
          </mesh>
          <mesh position={[0.96, 0.18, 0]} castShadow>
            <boxGeometry args={[0.04, 0.16, 2.15]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.45} />
          </mesh>
          {/* Front & Rear Tailgate Walls */}
          <mesh position={[0, 0.14, -1.1]} castShadow>
            <boxGeometry args={[1.76, 0.84, 0.14]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.08, 1.1]} castShadow>
            <boxGeometry args={[1.76, 0.72, 0.14]} />
            <meshStandardMaterial color="#FF8A00" roughness={0.45} />
          </mesh>

          {/* Growing Voxel Soil Pile Inside Dump Bed */}
          {layersVisible >= 1 && (
            <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.56, 0.22, 1.98]} />
              <meshStandardMaterial map={textures?.soil || null} color="#754326" roughness={0.95} />
            </mesh>
          )}
          {layersVisible >= 2 && (
            <mesh position={[0, 0.06, -0.05]} castShadow receiveShadow>
              <boxGeometry args={[1.4, 0.22, 1.72]} />
              <meshStandardMaterial map={textures?.soil || null} color="#8E542E" roughness={0.95} />
            </mesh>
          )}
          {layersVisible >= 3 && (
            <mesh position={[0, 0.26, 0.05]} castShadow receiveShadow>
              <boxGeometry args={[1.15, 0.22, 1.38]} />
              <meshStandardMaterial map={textures?.soil || null} color="#6D4221" roughness={0.95} />
            </mesh>
          )}
          {layersVisible >= 4 && (
            <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.82, 0.2, 0.96]} />
              <meshStandardMaterial map={textures?.soil || null} color="#A16339" roughness={0.95} />
            </mesh>
          )}
        </group>
      </group>

      {/* 6 Heavy Off-Road Wheels */}
      {[-0.94, 0.94].map((x) =>
        [-1.25, 0.35, 1.25].map((z, idx) => (
          <group key={`${x}-${idx}`} position={[x, 0.38, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.38, 0.38, 0.3, 14]} />
              <meshStandardMaterial color="#241A16" roughness={0.88} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.19, 0.19, 0.32, 10]} />
              <meshStandardMaterial color="#FFC928" roughness={0.4} />
            </mesh>
          </group>
        ))
      )}

      {/* Overhead Loading Target Ring & Floating Pixel Arrow */}
      <mesh position={[0, 1.56, 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.82, 1.08, 28]} />
        <meshBasicMaterial
          color={highlighted ? '#64B947' : hasLoadToDump ? '#39A9F5' : '#FFC928'}
          transparent
          opacity={highlighted ? 0.95 : hasLoadToDump ? 0.85 : 0.38}
        />
      </mesh>
      {hasLoadToDump && (
        <mesh ref={beaconBobRef} position={[0, 2.48, 0.55]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.3, 0.48, 4]} />
          <meshBasicMaterial color={highlighted ? '#64B947' : '#39A9F5'} />
        </mesh>
      )}
    </group>
  );
}

function TowerCrane({ position, height = 11 }) {
  const jibRef = useRef();
  useFrame((state) => {
    if (jibRef.current) {
      jibRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.48 + 0.45;
    }
  });

  return (
    <group position={position} name="BackgroundTowerCrane">
      {/* Mast */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[0.88, height, 0.88]} />
        <meshStandardMaterial color="#FFC928" roughness={0.45} />
      </mesh>
      {/* Operator Pod */}
      <mesh position={[0, height - 0.3, 0]}>
        <boxGeometry args={[1.4, 1.05, 1.4]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.42} />
      </mesh>
      {/* Rotating Jib */}
      <group ref={jibRef} position={[0, height + 0.45, 0]}>
        <mesh position={[2.4, 0, 0]} castShadow>
          <boxGeometry args={[8.8, 0.58, 0.62]} />
          <meshStandardMaterial color="#FFC928" roughness={0.42} />
        </mesh>
        <mesh position={[-2.0, 0.1, 0]}>
          <boxGeometry args={[1.95, 1.05, 1.05]} />
          <meshStandardMaterial color="#50301F" roughness={0.6} />
        </mesh>
        {/* Cable & Hook */}
        <mesh position={[4.8, -1.9, 0]}>
          <boxGeometry args={[0.09, 3.6, 0.09]} />
          <meshStandardMaterial color="#241A16" />
        </mesh>
        <mesh position={[4.8, -3.8, 0]}>
          <boxGeometry args={[0.48, 0.48, 0.48]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      </group>
    </group>
  );
}

function BackgroundBuilding({ position }) {
  const textures = getPixelTextures();
  return (
    <group position={position} name="BackgroundBuilding">
      {/* Floors */}
      {[0.25, 2.2, 4.15, 6.1].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.45, 4.5]} />
          <meshStandardMaterial map={textures?.concrete || null} color="#FFF0C5" roughness={0.78} />
        </mesh>
      ))}
      {/* Columns */}
      {[-3.3, 0, 3.3].map((x) =>
        [-1.85, 1.85].map((z, idx) => (
          <mesh key={`${x}-${idx}`} position={[x, 3.3, z]} castShadow>
            <boxGeometry args={[0.56, 6.6, 0.56]} />
            <meshStandardMaterial color="#D6C4A8" roughness={0.75} />
          </mesh>
        ))
      )}
      {/* Orange Safety Net / Core Shaft */}
      <mesh position={[0, 3.2, 0]} castShadow>
        <boxGeometry args={[2.3, 6.2, 2.1]} />
        <meshStandardMaterial color="#754326" roughness={0.85} />
      </mesh>
      <mesh position={[0, 6.45, 1.9]} castShadow>
        <boxGeometry args={[6.8, 0.35, 0.16]} />
        <meshStandardMaterial map={textures?.hazard || null} color="#ffffff" />
      </mesh>
    </group>
  );
}

function SiteOfficeHut({ position }) {
  const textures = getPixelTextures();
  return (
    <group position={position} rotation={[0, 0.32, 0]} name="SiteOfficeHut">
      {/* Cabin Body */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 2.1, 2.3]} />
        <meshStandardMaterial map={textures?.woodCrate || null} color="#FFF0C5" roughness={0.75} />
      </mesh>
      {/* Yellow Roof */}
      <mesh position={[0, 2.28, 0]} castShadow>
        <boxGeometry args={[3.45, 0.28, 2.65]} />
        <meshStandardMaterial color="#FFC928" roughness={0.45} />
      </mesh>
      {/* Window */}
      <mesh position={[0, 1.2, 1.17]}>
        <boxGeometry args={[1.15, 0.72, 0.05]} />
        <meshStandardMaterial color="#39A9F5" roughness={0.2} />
      </mesh>
      {/* Door */}
      <mesh position={[1.0, 0.85, 1.17]}>
        <boxGeometry args={[0.62, 1.4, 0.05]} />
        <meshStandardMaterial color="#50301F" roughness={0.7} />
      </mesh>
    </group>
  );
}

function SupplyProps({ position }) {
  const textures = getPixelTextures();
  return (
    <group position={position} rotation={[0, -0.25, 0]} name="SupplyProps">
      {/* Stacked Wooden Crates */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial map={textures?.woodCrate || null} color="#ffffff" roughness={0.8} />
      </mesh>
      <mesh position={[0.98, 0.45, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial map={textures?.woodCrate || null} color="#ffffff" roughness={0.8} />
      </mesh>
      <mesh position={[0.45, 1.32, 0.05]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.84, 0.84, 0.84]} />
        <meshStandardMaterial map={textures?.woodCrate || null} color="#ffffff" roughness={0.8} />
      </mesh>
      {/* Orange Construction Pipes */}
      {[0.2, 0.56].map((y, idx) => (
        <mesh key={idx} position={[-1.4, y, 0.2]} rotation={[Math.PI / 2, 0, 0.15]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 2.2, 10]} />
          <meshStandardMaterial color="#FF8A00" roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function TerracedHill({ position, scale = [1, 1, 1] }) {
  const textures = getPixelTextures();
  return (
    <group position={position} scale={scale}>
      {/* Earth Base */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 1.8, 5.4]} />
        <meshStandardMaterial map={textures?.soil || null} color="#754326" roughness={0.95} />
      </mesh>
      {/* Lower Grass Top */}
      <mesh position={[0, 1.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.35, 5.6]} />
        <meshStandardMaterial color="#64B947" roughness={0.88} />
      </mesh>
      {/* Upper Stepped Earth & Grass */}
      <mesh position={[-0.6, 2.7, -0.4]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 1.2, 3.2]} />
        <meshStandardMaterial map={textures?.soil || null} color="#754326" roughness={0.95} />
      </mesh>
      <mesh position={[-0.6, 3.4, -0.4]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 0.32, 3.4]} />
        <meshStandardMaterial color="#73CA54" roughness={0.88} />
      </mesh>
    </group>
  );
}

function VoxelTree({ position, scale = 1, phase = 0 }) {
  const canopyRef = useRef();

  useFrame((state) => {
    if (canopyRef.current) {
      canopyRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.3 + phase) * 0.045;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.58, 2.2, 0.58]} />
        <meshStandardMaterial color="#754326" roughness={0.92} />
      </mesh>
      <group ref={canopyRef}>
        <mesh position={[0, 2.75, 0]} castShadow>
          <boxGeometry args={[2.15, 1.65, 2.15]} />
          <meshStandardMaterial color="#64B947" roughness={0.86} />
        </mesh>
        <mesh position={[0, 3.82, 0]} castShadow>
          <boxGeometry args={[1.4, 0.88, 1.4]} />
          <meshStandardMaterial color="#82D962" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}

function VoxelCloud({ position, speed = 0.35, scale = 1 }) {
  const cloudRef = useRef();
  useFrame((state) => {
    if (cloudRef.current) {
      cloudRef.current.position.x =
        position[0] + Math.sin(state.clock.elapsedTime * speed * 0.25) * 4.8;
    }
  });
  return (
    <group ref={cloudRef} position={position} scale={scale}>
      <mesh>
        <boxGeometry args={[3.5, 0.88, 1.65]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0.4, 0.56, 0]}>
        <boxGeometry args={[1.9, 0.68, 1.25]} />
        <meshBasicMaterial color="#FFFDF5" />
      </mesh>
      <mesh position={[-0.9, 0.36, 0]}>
        <boxGeometry args={[1.2, 0.45, 1.1]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}

function SafetyBarrier({ position, rotationY = 0 }) {
  const textures = getPixelTextures();
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.62, 0.32]} />
        <meshStandardMaterial map={textures?.redWhite || null} color="#ffffff" roughness={0.55} />
      </mesh>
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]} castShadow>
          <boxGeometry args={[0.16, 0.44, 0.46]} />
          <meshStandardMaterial color="#241A16" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function SafetyCone({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <coneGeometry args={[0.19, 0.6, 8]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.11, 0.14, 0.15, 8]} />
        <meshStandardMaterial color="#FFF0C5" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[0.44, 0.06, 0.44]} />
        <meshStandardMaterial color="#241A16" roughness={0.8} />
      </mesh>
    </group>
  );
}

function MissionObstacles({ obstacles = [] }) {
  const textures = getPixelTextures();
  return (
    <group name="MissionObstacles">
      {obstacles.map((obs) => (
        <group key={obs.id} position={obs.position}>
          {obs.type === 'pillar' ? (
            <>
              <mesh castShadow receiveShadow>
                <boxGeometry args={obs.size} />
                <meshStandardMaterial
                  map={textures?.concrete || null}
                  color="#EF4444"
                  roughness={0.6}
                />
              </mesh>
              <mesh position={[0, obs.size[1] * 0.38, 0]}>
                <boxGeometry args={[obs.size[0] + 0.06, 0.28, obs.size[2] + 0.06]} />
                <meshStandardMaterial map={textures?.hazard || null} color="#ffffff" />
              </mesh>
            </>
          ) : (
            <mesh castShadow receiveShadow>
              <boxGeometry args={obs.size} />
              <meshStandardMaterial map={textures?.hazard || null} color="#ffffff" roughness={0.55} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function ConstructionSite({ previewMode = false }) {
  const inDigZone = useGameStore((s) => s.inDigZone);
  const inUnloadZone = useGameStore((s) => s.inUnloadZone);
  const dumperFill = useGameStore((s) => s.dumperFill);
  const bucketFill = useGameStore((s) => s.bucketFill);
  const mission = useGameStore((s) => s.mission);

  const textures = getPixelTextures();
  const fillRatio = Math.min(1, dumperFill / Math.max(1, mission.targetSoilUnits));

  return (
    <group name="ConstructionSite">
      {/* Lush Sunny Grass Outer Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial map={textures?.grass || null} color="#ffffff" roughness={0.92} />
      </mesh>

      {/* Warm Sandy Construction Work Pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.4]} receiveShadow>
        <circleGeometry args={[7.9, 36]} />
        <meshStandardMaterial map={textures?.dirtPad || null} color="#ffffff" roughness={0.92} />
      </mesh>

      {/* Voxel Soil Excavation Pit (Left) */}
      <group
        position={previewMode ? [0.65, -0.05, 0.4] : [0, 0, 0]}
        scale={previewMode ? [0.82, 0.52, 0.82] : [1, 1, 1]}
      >
        <VoxelSoilPit
          radius={mission.digRadius || SITE_ZONES.DIG_ZONE.radius}
          highlighted={!previewMode && inDigZone}
        />
      </group>

      {/* Yellow & Orange Dump Truck (Right) */}
      <DumpTruck
        position={previewMode ? [3.45, 0, 1.7] : SITE_ZONES.DUMP_TRUCK.position}
        rotationY={previewMode ? -1.18 : SITE_ZONES.DUMP_TRUCK.rotationY}
        fillRatio={previewMode ? 0.85 : fillRatio}
        highlighted={!previewMode && inUnloadZone}
        hasLoadToDump={!previewMode && bucketFill > 0}
      />

      {/* Mission Obstacles (Mission 2 & 3) */}
      {!previewMode && <MissionObstacles obstacles={mission.obstacles} />}

      {/* Site Rocks */}
      {[
        { p: [-6.4, 0.3, 1.2], s: [0.9, 0.65, 0.8] },
        { p: [-5.8, 0.25, 4.4], s: [0.7, 0.55, 0.7] },
        { p: [6.4, 0.32, 0.6], s: [0.85, 0.6, 0.9] },
      ].map((r, i) => (
        <mesh key={i} position={r.p} scale={r.s} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.6, 0]} />
          <meshStandardMaterial color="#A89B8C" roughness={0.88} />
        </mesh>
      ))}

      {/* Terraced Voxel Grassy Hills Framing Left & Right Sides */}
      <TerracedHill position={[-12.5, 0, -9.5]} scale={[1.1, 1.0, 1.1]} />
      <TerracedHill position={[15.2, 0, -9.5]} scale={[1.0, 0.9, 1.0]} />

      {/* Site Supervisor Cabin & Supply Props */}
      <SiteOfficeHut position={[-9.5, 0, -3.5]} />
      <SupplyProps position={[9.2, 0, -3.2]} />

      {/* Perimeter Construction Barriers & Cones */}
      <SafetyBarrier position={[-5.6, 0, -2.5]} rotationY={0.42} />
      <SafetyBarrier position={[0, 0, -4.4]} rotationY={0} />
      <SafetyBarrier position={[5.6, 0, -2.5]} rotationY={-0.42} />
      <SafetyBarrier position={[6.1, 0, 4.5]} rotationY={-0.38} />
      {previewMode && (
        <>
          <SafetyBarrier position={[1.95, 0, 4.65]} rotationY={0.22} />
          <SafetyBarrier position={[4.1, 0, 4.5]} rotationY={-0.24} />
        </>
      )}

      <SafetyCone position={[-5.2, 0, 4.8]} />
      <SafetyCone position={[-1.9, 0, 5.5]} />
      <SafetyCone position={[2.1, 0, 5.5]} />
      <SafetyCone position={[7.4, 0, 3.2]} />

      {/* Background Retro Construction Skyline */}
      <BackgroundBuilding position={previewMode ? [4.8, 0, -12.5] : [6.5, 0, -12.5]} />
      <TowerCrane
        position={previewMode ? [7.6, 0, -11.5] : [11.2, 0, -11.5]}
        height={previewMode ? 8.2 : 11}
      />

      {/* Swaying Voxel Trees */}
      <VoxelTree position={[-11.2, 0, -8]} scale={1.15} phase={0.2} />
      <VoxelTree position={[-8.2, 0, -12]} scale={0.95} phase={1.4} />
      <VoxelTree position={[-13.5, 0, -2.5]} scale={1.08} phase={2.1} />
      <VoxelTree position={[14.5, 0, -5.5]} scale={1.12} phase={0.8} />
      <VoxelTree position={[-2.5, 0, -14.5]} scale={1.0} phase={1.9} />

      {/* Blocky Floating Clouds Across Bright Blue Sky */}
      <VoxelCloud position={[-10, 12.2, -18]} speed={0.35} scale={1.05} />
      <VoxelCloud position={[4.5, 13.6, -20]} speed={0.25} scale={1.15} />
      <VoxelCloud position={[14, 11.6, -16]} speed={0.42} scale={0.95} />
      <VoxelCloud position={[-3, 14.5, -24]} speed={0.28} scale={1.2} />
    </group>
  );
}
