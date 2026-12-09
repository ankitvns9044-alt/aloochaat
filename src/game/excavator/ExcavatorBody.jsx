import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { getPixelTextures } from '../textures/PixelTextures';

/**
 * Undercarriage (tracks + rollers + slew ring) and rotating upper cab/engine housing.
 */
export function ExcavatorTracks() {
  return (
    <group name="ExcavatorTracks">
      {/* Left & Right Tracks */}
      {[-0.95, 0.95].map((x) => (
        <group key={x} position={[x, 0.28, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.52, 2.72]} />
            <meshStandardMaterial color="#241A16" roughness={0.85} metalness={0.2} />
          </mesh>
          {/* Track Treads */}
          {[-1.05, -0.52, 0, 0.52, 1.05].map((z, i) => (
            <mesh key={i} position={[0, 0.27, z]} castShadow>
              <boxGeometry args={[0.53, 0.05, 0.16]} />
              <meshStandardMaterial color="#18120F" roughness={0.9} />
            </mesh>
          ))}
          {/* Drive Sprockets / Idlers */}
          {[-1.12, 0, 1.12].map((z, idx) => (
            <mesh
              key={idx}
              position={[0, 0, z]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.25, 0.25, 0.54, 12]} />
              <meshStandardMaterial
                color={idx === 1 ? '#50301F' : '#FFC928'}
                roughness={0.5}
                metalness={0.45}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Center Cross Frame & Slew Ring */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.32, 1.65]} />
        <meshStandardMaterial color="#3E2B23" roughness={0.7} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.68, 0.72, 0.18, 16]} />
        <meshStandardMaterial color="#241A16" roughness={0.5} metalness={0.6} />
      </mesh>
    </group>
  );
}

export function ExcavatorBody({ children, active = false }) {
  const beaconRef = useRef();
  const textures = getPixelTextures();

  useFrame((state) => {
    if (beaconRef.current) {
      const pulse = active ? 0.65 + Math.sin(state.clock.elapsedTime * 7) * 0.55 : 0.25;
      beaconRef.current.intensity = Math.max(0, pulse);
    }
  });

  return (
    <group name="ExcavatorUpperBody" position={[0, 0.72, 0]}>
      {/* Main Yellow Chassis Deck */}
      <mesh position={[0, 0.25, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[1.86, 0.46, 2.38]} />
        <meshStandardMaterial color="#FFC928" roughness={0.38} metalness={0.16} />
      </mesh>

      {/* Rear Counterweight */}
      <mesh position={[0, 0.58, -1.16]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.66, 0.68]} />
        <meshStandardMaterial color="#50301F" roughness={0.55} metalness={0.3} />
      </mesh>
      {/* Rear Hazard Bumper */}
      <mesh position={[0, 0.56, -1.51]} castShadow>
        <boxGeometry args={[1.66, 0.24, 0.05]} />
        <meshStandardMaterial
          map={textures?.hazard || null}
          color="#ffffff"
          roughness={0.45}
        />
      </mesh>

      {/* Engine Hood & Side Grill */}
      <mesh position={[0.38, 0.72, -0.42]} castShadow receiveShadow>
        <boxGeometry args={[1.02, 0.58, 1.26]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.4} metalness={0.18} />
      </mesh>
      <mesh position={[0.9, 0.72, -0.45]}>
        <boxGeometry args={[0.04, 0.32, 0.72]} />
        <meshStandardMaterial color="#241A16" roughness={0.7} />
      </mesh>

      {/* Exhaust Pipe */}
      <mesh position={[0.64, 1.22, -0.78]} castShadow>
        <cylinderGeometry args={[0.06, 0.075, 0.54, 10]} />
        <meshStandardMaterial color="#3E2B23" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* Operator Cab (Left Side) */}
      <group position={[-0.45, 0.96, 0.16]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.94, 1.16, 1.2]} />
          <meshStandardMaterial color="#3E2B23" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Yellow Cab Roof */}
        <mesh position={[0, 0.61, 0]} castShadow>
          <boxGeometry args={[1.02, 0.12, 1.28]} />
          <meshStandardMaterial color="#FFC928" roughness={0.38} />
        </mesh>
        {/* Amber Warning Beacon on Roof */}
        <mesh position={[-0.25, 0.74, -0.25]}>
          <cylinderGeometry args={[0.08, 0.09, 0.14, 8]} />
          <meshStandardMaterial
            color="#FF8A00"
            emissive="#FF8A00"
            emissiveIntensity={active ? 1.35 : 0.4}
          />
        </mesh>
        <pointLight
          ref={beaconRef}
          position={[-0.25, 0.92, -0.25]}
          color="#FFC928"
          distance={3.6}
          intensity={0.45}
        />

        {/* Front & Side Cab Windows */}
        <mesh position={[0, 0.08, 0.61]}>
          <boxGeometry args={[0.78, 0.84, 0.03]} />
          <meshStandardMaterial
            color="#39A9F5"
            roughness={0.12}
            metalness={0.55}
            transparent
            opacity={0.62}
          />
        </mesh>
        <mesh position={[-0.48, 0.1, 0]}>
          <boxGeometry args={[0.03, 0.78, 0.96]} />
          <meshStandardMaterial
            color="#39A9F5"
            roughness={0.12}
            metalness={0.55}
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>

      {/* Front Work Headlights */}
      <mesh position={[0.62, 0.42, 0.96]}>
        <boxGeometry args={[0.18, 0.12, 0.05]} />
        <meshStandardMaterial color="#FFF0C5" emissive="#FFC928" emissiveIntensity={0.95} />
      </mesh>

      {/* Boom Mount Bracket */}
      <mesh position={[0.15, 0.5, 0.52]} castShadow>
        <boxGeometry args={[0.44, 0.48, 0.58]} />
        <meshStandardMaterial color="#50301F" roughness={0.5} metalness={0.5} />
      </mesh>

      {children}
    </group>
  );
}
