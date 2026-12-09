import { forwardRef } from 'react';

/**
 * Primary Boom arm attached to the upper body pivot.
 * Reaches forward (+Z) and slightly upward (+Y) to [0, 0.85, 2.70] for clear ground clearance.
 */
export const Boom = forwardRef(function Boom({ children }, ref) {
  return (
    <group ref={ref} name="ExcavatorBoom" position={[0.15, 0.58, 0.62]}>
      {/* Main Boom Beam angled upward toward tip [0, 0.85, 2.70] */}
      <mesh position={[0, 0.43, 1.35]} rotation={[-0.3, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.36, 2.86]} />
        <meshStandardMaterial color="#FFC928" roughness={0.38} metalness={0.18} />
      </mesh>

      {/* Boom Reinforcement Stripe */}
      <mesh position={[0, 0.62, 1.35]} rotation={[-0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.24, 0.06, 2.2]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.45} />
      </mesh>

      {/* Hydraulic Cylinder (Boom Lift) */}
      <mesh position={[0, -0.05, 0.82]} rotation={[0.42, 0, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 1.32, 10]} />
        <meshStandardMaterial color="#50301F" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 1.24]} rotation={[0.42, 0, 0]}>
        <cylinderGeometry args={[0.048, 0.048, 0.95, 10]} />
        <meshStandardMaterial color="#FFF0C5" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Boom Tip Pivot Pin */}
      <mesh position={[0, 0.85, 2.7]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.4, 12]} />
        <meshStandardMaterial color="#241A16" roughness={0.4} metalness={0.65} />
      </mesh>

      {children}
    </group>
  );
});
