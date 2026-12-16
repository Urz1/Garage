"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { sceneState } from "@/lib/timeline";

const PARTS_META = [
  { id: "lugNuts", label: "5× Chrome Lug Nuts", pos: [2.75, 0.42, 0.2] as [number, number, number] },
  { id: "tire", label: "Winter Tire Tread", pos: [1.55, 0.96, 0.1] as [number, number, number] },
  { id: "rim", label: "5-Spoke Alloy Rim", pos: [0.95, -0.78, 0.15] as [number, number, number] },
  { id: "caliper", label: "Saltline Caliper", pos: [0.35, 0.72, 0.32] as [number, number, number] },
  { id: "pads", label: "Brake Pads (8→3mm)", pos: [0.18, -0.58, 0.25] as [number, number, number] },
  { id: "rotor", label: "Drilled Cast Rotor", pos: [-0.15, 0.62, -0.2] as [number, number, number] },
  { id: "hub", label: "5-Stud Wheel Hub", pos: [-0.65, -0.45, 0.1] as [number, number, number] },
  { id: "spring", label: "Helix Coil Spring", pos: [-1.25, 0.92, 0.1] as [number, number, number] },
  { id: "strut", label: "MacPherson Strut", pos: [-1.75, -0.4, -0.1] as [number, number, number] },
];

export function PartLabels() {
  const [visible, setVisible] = useState(false);
  const lastVis = useRef(false);

  useFrame(() => {
    const show = sceneState.labelsOpacity > 0.25 && sceneState.xray < 0.2;
    if (show !== lastVis.current) {
      lastVis.current = show;
      setVisible(show);
    }
  });

  if (!visible) return null;

  return (
    <group>
      {PARTS_META.map((part) => (
        <Html
          key={part.id}
          position={part.pos}
          center
          distanceFactor={5.5}
          zIndexRange={[10, 0]}
        >
          <div className="pointer-events-none select-none flex flex-col items-center">
            <div className="rounded-full border border-[#6FD3C1]/50 bg-[#1A1F26]/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-mono-tech uppercase tracking-wider text-[#F4F1EA] whitespace-nowrap shadow-lg">
              {part.label}
            </div>
            <svg width="2" height="18" className="overflow-visible">
              <line
                x1="1"
                y1="0"
                x2="1"
                y2="18"
                stroke="#6FD3C1"
                strokeWidth="1"
                strokeOpacity="0.65"
              />
              <circle cx="1" cy="18" r="2" fill="#FF5A1F" />
            </svg>
          </div>
        </Html>
      ))}
    </group>
  );
}
