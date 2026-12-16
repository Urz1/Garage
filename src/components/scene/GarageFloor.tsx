"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { sceneState } from "@/lib/timeline";

export function GarageFloor() {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const [rawDiff, rawRough] = useTexture([
    "/assets/textures/garage_floor_diff_1k.jpg",
    "/assets/textures/garage_floor_rough_1k.jpg",
  ]);

  const { diffMap, roughMap } = useMemo(() => {
    const d = rawDiff.clone();
    d.wrapS = d.wrapT = THREE.RepeatWrapping;
    d.repeat.set(4, 4);
    d.colorSpace = THREE.SRGBColorSpace;
    d.needsUpdate = true;

    const r = rawRough.clone();
    r.wrapS = r.wrapT = THREE.RepeatWrapping;
    r.repeat.set(4, 4);
    r.needsUpdate = true;

    return { diffMap: d, roughMap: r };
  }, [rawDiff, rawRough]);

  useEffect(() => {
    return () => {
      diffMap.dispose();
      roughMap.dispose();
    };
  }, [diffMap, roughMap]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const alpha = sceneState.floorReveal;
    if (groupRef.current) {
      groupRef.current.visible = alpha > 0.02;
    }
    if (matRef.current) {
      matRef.current.opacity = THREE.MathUtils.damp(
        matRef.current.opacity,
        alpha * 0.9,
        5,
        dt
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.06, 0]} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6.5, 48]} />
        <meshStandardMaterial
          ref={matRef}
          map={diffMap}
          roughnessMap={roughMap}
          roughness={0.88}
          metalness={0.08}
          transparent
          opacity={0}
        />
      </mesh>
      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.65}
        scale={6}
        blur={2.2}
        far={2.5}
        color="#05070A"
      />
    </group>
  );
}
