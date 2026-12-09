export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.72} color="#FFF8E7" />
      <hemisphereLight args={['#BAE6FD', '#754326', 0.85]} />
      <directionalLight
        position={[11, 16, 10]}
        intensity={1.9}
        color="#FFF7D6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, 8, -5]} intensity={0.55} color="#FFD97D" />
    </>
  );
}
