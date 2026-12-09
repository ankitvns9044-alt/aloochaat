import { forwardRef } from 'react';

/**
 * Secondary Dipper (stick) arm attached to the Boom tip [0, 0.85, 2.70].
 * Extends 1.85m down along -Y to the Bucket pivot.
 */
export const Dipper = forwardRef(function Dipper({ children }, ref) {
  return (
    <group ref={ref} name="ExcavatorDipper" position={[0, 0.85, 2.7]}>
      {/* Dipper Arm */}
      <mesh position={[0, -0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 1.92, 0.28]} />
        <meshStandardMaterial color="#FF8A00" roughness={0.38} metalness={0.18} />
      </mesh>

      {/* Dipper Hydraulic Cylinder */}
      <mesh position={[0, -0.45, -0.22]} rotation={[0.12, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 1.05, 10]} />
        <meshStandardMaterial color="#50301F" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, -1.05, -0.18]} rotation={[0.12, 0, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.72, 10]} />
        <meshStandardMaterial color="#FFF0C5" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Bucket Pivot Pin */}
      <mesh position={[0, -1.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.34, 12]} />
        <meshStandardMaterial color="#241A16" roughness={0.4} metalness={0.65} />
      </mesh>

      {children}
    </group>
  );
});
