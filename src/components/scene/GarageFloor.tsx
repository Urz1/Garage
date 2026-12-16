"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { sceneState } from "@/lib/timeline";

export function GarageFloor() {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const [diffMap, roughMap] = useTexture([
    "/assets/textures/garage_floor_diff_1k.jpg",
    "/assets/textures/garage_floor_rough_1k.jpg",
  ]);

  useEffect(() => {
    diffMap.wrapS = diffMap.wrapT = THREE.RepeatWrapping;
    diffMap.repeat.set(4, 4);
    diffMap.colorSpace = THREE.SRGBColorSpace;
    roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
    roughMap.repeat.set(4, 4);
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
