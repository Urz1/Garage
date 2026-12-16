"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState } from "@/lib/timeline";

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function SaltParticles({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (deterministicRand(i * 3 + 1) - 0.5) * 10;
      arr[i * 3 + 1] = (deterministicRand(i * 3 + 2) - 0.5) * 6;
      arr[i * 3 + 2] = (deterministicRand(i * 3 + 3) - 0.5) * 6;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    // Fade out after hero beat
    const heroFade = THREE.MathUtils.clamp(1 - sceneState.explode.tire * 2, 0.12, 1);
    mat.opacity = heroFade * 0.45;

    const posAttr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3] += dt * 0.45;
      arr[i * 3 + 1] -= dt * 0.25;
      if (arr[i * 3] > 5) arr[i * 3] = -5;
      if (arr[i * 3 + 1] < -3) arr[i * 3 + 1] = 3;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#C9D1D9"
        size={0.022}
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
