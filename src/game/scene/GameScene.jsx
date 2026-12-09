import { Canvas } from '@react-three/fiber';
import { Excavator } from '../excavator/Excavator';
import { ConstructionSite } from './ConstructionSite';
import { GameCamera } from './GameCamera';
import { Lighting } from './Lighting';
import { ParticleEffects } from './ParticleEffects';

export function GameScene({ previewMode = false }) {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 5.2, 9.6], fov: 45, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <color attach="background" args={['#39A9F5']} />
        <fog attach="fog" args={['#7DD3FC', 28, 72]} />
        <Lighting />
        <GameCamera previewMode={previewMode} />
        <ConstructionSite previewMode={previewMode} />
        <Excavator previewMode={previewMode} />
        {!previewMode && <ParticleEffects />}
      </Canvas>
    </div>
  );
}
