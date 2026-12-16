"use client";

export function StudioLights({ lowPerf }: { lowPerf: boolean }) {
  return (
    <>
      <ambientLight intensity={0.22} color="#C9D1D9" />
      {/* Strong warm key light from the left */}
      <directionalLight
        position={[-4.5, 4.2, 3.8]}
        intensity={2.4}
        color="#FFF0DE"
        castShadow
        shadow-mapSize-width={lowPerf ? 512 : 1024}
        shadow-mapSize-height={lowPerf ? 512 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0005}
      />
      {/* Cool rim light #6FD3C1 from behind */}
      <spotLight
        position={[3.2, 2.8, -4.2]}
        intensity={38}
        angle={0.65}
        penumbra={0.8}
        color="#6FD3C1"
      />
      {/* Faint fill from right */}
      <directionalLight position={[4, -1.5, 2.5]} intensity={0.45} color="#8BA3B8" />
    </>
  );
}
