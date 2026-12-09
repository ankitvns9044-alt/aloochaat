import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { liveEffectsBuffer } from '../../store/gameStore';

export function GameCamera({ previewMode = false }) {
  const { camera } = useThree();
  const basePosRef = useRef([0, 6.4, 10.2]);

  useEffect(() => {
    if (!previewMode) {
      camera.position.set(0, 5.2, 9.6);
      camera.lookAt(0, 1.2, 1.3);
      basePosRef.current = [0, 5.2, 9.6];
    } else {
      camera.position.set(0, 4.1, 9.8);
      camera.lookAt(0, 1.65, 0.8);
    }
  }, [camera, previewMode]);

  useFrame((state, delta) => {
    if (previewMode) {
      // Scenic front-facing diorama sway keeping excavator (left), dumper (right), crane & sky framed
      const t = state.clock.elapsedTime;
      camera.position.set(
        Math.sin(t * 0.34) * 1.9,
        3.95 + Math.sin(t * 0.24) * 0.35,
        9.6 + Math.cos(t * 0.28) * 0.55
      );
      camera.lookAt(0, 1.65, 0.7);
      return;
    }

    // Subtle impact shake on digging scoop / obstacle hit
    if (liveEffectsBuffer.cameraShake > 0.002) {
      const s = liveEffectsBuffer.cameraShake;
      camera.position.x += (Math.random() - 0.5) * s * 0.35;
      camera.position.y += (Math.random() - 0.5) * s * 0.25;
      liveEffectsBuffer.cameraShake = Math.max(0, s - delta * 1.6);
    }
  });

  if (previewMode) return null;

  return (
    <OrbitControls
      enablePan={false}
      enableZoom={true}
      minDistance={6.5}
      maxDistance={15}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.44}
      target={[0, 1.0, 1.4]}
    />
  );
}
