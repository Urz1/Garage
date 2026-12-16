"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "@/lib/store";
import { WheelAssembly } from "./WheelAssembly";
import { StudioLights } from "./StudioLights";
import { StudioEnvironment } from "./StudioEnvironment";
import { SaltParticles } from "./SaltParticles";
import { GarageFloor } from "./GarageFloor";
import { StudioEffects } from "./StudioEffects";
import { PartLabels } from "./PartLabels";

function ProgressBridge() {
  const { progress, active } = useProgress();
  const setLoadProgress = useAppStore((s) => s.setLoadProgress);
  const setIsLoaded = useAppStore((s) => s.setIsLoaded);

  useEffect(() => {
    setLoadProgress(progress);
    if (!active && progress >= 100) {
      const t = setTimeout(() => setIsLoaded(true), 250);
      return () => clearTimeout(t);
    }
  }, [progress, active, setLoadProgress, setIsLoaded]);

  return null;
}

export function StudioCanvas() {
  const lowPerfMode = useAppStore((s) => s.lowPerfMode);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const [dpr, setDpr] = useState<[number, number]>([1, 2]);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglAvailable(false);
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  // Reduced-motion or WebGL unavailable fallback
  if (reducedMotion || !webglAvailable) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[radial-gradient(circle_at_60%_45%,rgba(111,211,193,0.12),transparent_58%),#0B0F14]">
        <div className="relative h-72 w-72 md:h-96 md:w-96 rounded-full border border-[#2A313B] bg-[#1A1F26]/40 flex items-center justify-center">
          <div className="h-44 w-44 md:h-56 md:w-56 rounded-full border-4 border-[#FF5A1F]/40 flex items-center justify-center">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
              SALTLINE STUDIO
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={lowPerfMode ? [1, 1] : dpr}
      camera={{ position: [2.2, 0.45, 3.6], fov: 38, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        outputColorSpace: THREE.SRGBColorSpace,
        powerPreference: "high-performance",
      }}
    >
      <color attach="background" args={["#0B0F14"]} />
      <fog attach="fog" args={["#0B0F14", 6.5, 16]} />

      <PerformanceMonitor
        onDecline={() => {
          setDpr([1, 1]);
          setEffectsEnabled(false);
        }}
        onFallback={() => {
          setDpr([1, 1]);
          setEffectsEnabled(false);
        }}
      >
        <ProgressBridge />
        <StudioLights lowPerf={lowPerfMode} />

        <Suspense fallback={null}>
          <StudioEnvironment />
          <WheelAssembly />
          <GarageFloor />
          <PartLabels />
          <SaltParticles count={lowPerfMode ? 300 : 1500} />
        </Suspense>

        {!lowPerfMode && effectsEnabled && <StudioEffects />}
      </PerformanceMonitor>
    </Canvas>
  );
}
