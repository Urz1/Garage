"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { sceneState } from "@/lib/timeline";

export function StudioEnvironment() {
  const [useWorkshop, setUseWorkshop] = useState(false);
  const lastWorkshop = useRef(false);

  useFrame(() => {
    const shouldWorkshop = sceneState.reassemble > 0.35;
    if (shouldWorkshop !== lastWorkshop.current) {
      lastWorkshop.current = shouldWorkshop;
      setUseWorkshop(shouldWorkshop);
    }
  });

  return (
    <Environment
      files={
        useWorkshop
          ? "/assets/hdr/workshop_1k.hdr"
          : "/assets/hdr/blocky_photo_studio_1k.hdr"
      }
      environmentIntensity={useWorkshop ? 0.65 : 0.42}
      background={false}
    />
  );
}
