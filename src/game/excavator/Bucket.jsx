import { forwardRef } from 'react';
import { getPixelTextures } from '../textures/PixelTextures';

/**
 * Articulated Voxel-Style Excavator Bucket with cutting teeth and progressive
 * multi-level soil load visualization (0% / 25% / 50% / 75% / 100%).
 */
export const Bucket = forwardRef(function Bucket({ bucketTipRef, bucketFill = 0 }, ref) {
  const textures = getPixelTextures();

  return (
    <group ref={ref} name="ExcavatorBucket" position={[0, -1.85, 0]}>
      {/* Back Plate */}
      <mesh position={[0, -0.2, -0.18]} rotation={[0.32, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 0.48, 0.08]} />
        <meshStandardMaterial color="#50301F" roughness={0.5} metalness={0.45} />
      </mesh>

      {/* Bottom Scoop Plate */}
      <mesh position={[0, -0.43, 0.08]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.72, 0.08, 0.56]} />
        <meshStandardMaterial color="#50301F" roughness={0.5} metalness={0.45} />
      </mesh>

      {/* Side Cheek Plates */}
      <mesh position={[-0.34, -0.24, 0.02]} castShadow>
        <boxGeometry args={[0.07, 0.44, 0.52]} />
        <meshStandardMaterial color="#241A16" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0.34, -0.24, 0.02]} castShadow>
        <boxGeometry args={[0.07, 0.44, 0.52]} />
        <meshStandardMaterial color="#241A16" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Yellow Cutting Teeth */}
      {[-0.24, -0.08, 0.08, 0.24].map((x, i) => (
        <mesh key={i} position={[x, -0.47, 0.39]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.075, 0.065, 0.16]} />
          <meshStandardMaterial color="#FFC928" roughness={0.35} metalness={0.5} />
        </mesh>
      ))}

      {/* Progressive Voxel Soil Inside Bucket (25% / 50% / 75% / 100%) */}
      {bucketFill >= 25 && (
        <mesh position={[-0.1, -0.32, 0.02]} castShadow>
          <boxGeometry args={[0.34, 0.18, 0.34]} />
          <meshStandardMaterial
            map={textures?.soil || null}
            color="#8b5a2b"
            roughness={0.95}
          />
        </mesh>
      )}
      {bucketFill >= 50 && (
        <mesh position={[0.11, -0.29, 0.07]} castShadow>
          <boxGeometry args={[0.34, 0.22, 0.34]} />
          <meshStandardMaterial
            map={textures?.soil || null}
            color="#7a4c22"
            roughness={0.95}
          />
        </mesh>
      )}
      {bucketFill >= 75 && (
        <mesh position={[0, -0.21, 0.03]} castShadow>
          <boxGeometry args={[0.46, 0.22, 0.36]} />
          <meshStandardMaterial
            map={textures?.soil || null}
            color="#936032"
            roughness={0.95}
          />
        </mesh>
      )}
      {bucketFill >= 100 && (
        <mesh position={[0, -0.1, 0.05]} castShadow>
          <boxGeometry args={[0.34, 0.16, 0.28]} />
          <meshStandardMaterial
            map={textures?.soil || null}
            color="#a26b38"
            roughness={0.95}
          />
        </mesh>
      )}

      {/* World-space tracking anchor at bucket scoop tip */}
      <group ref={bucketTipRef} position={[0, -0.4, 0.2]} />
    </group>
  );
});
