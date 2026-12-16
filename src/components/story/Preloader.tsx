"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/content/brand";
import { useAppStore } from "@/lib/store";

export function Preloader() {
  const loadProgress = useAppStore((s) => s.loadProgress);
  const isLoaded = useAppStore((s) => s.isLoaded);
  const reducedMotion = useAppStore((s) => s.reducedMotion);
  const [dismissed, setDismissed] = useState(false);

  // Safety fallback in case assets finish or reduced motion is active
  useEffect(() => {
    if (reducedMotion) {
      setDismissed(true);
      return;
    }
    const maxTimer = setTimeout(() => setDismissed(true), 3200);
    return () => clearTimeout(maxTimer);
  }, [reducedMotion]);

  useEffect(() => {
    if (isLoaded) {
      const t = setTimeout(() => setDismissed(true), 350);
      return () => clearTimeout(t);
    }
  }, [isLoaded]);

  if (dismissed) return null;

  const pct = Math.min(100, Math.round(loadProgress));
  // Needle sweeps from -120deg to +120deg
  const needleAngle = -120 + (pct / 100) * 240;

  return (
    <div
      role="status"
      aria-label="Loading Saltline Garage 3D studio"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0F14] transition-opacity duration-500 ${
        isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center">
        <svg width="160" height="110" viewBox="0 0 160 110" className="mb-4">
          {/* Gauge arc */}
          <path
            d="M 24 92 A 64 64 0 1 1 136 92"
            fill="none"
            stroke="#2A313B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 24 92 A 64 64 0 1 1 136 92"
            fill="none"
            stroke="#FF5A1F"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="268"
            strokeDashoffset={268 - (268 * pct) / 100}
            className="transition-all duration-200"
          />
          {/* Needle */}
          <g transform={`translate(80, 74) rotate(${needleAngle})`}>
            <line
              x1="0"
              y1="6"
              x2="0"
              y2="-48"
              stroke="#6FD3C1"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="5" fill="#F4F1EA" />
          </g>
        </svg>

        <div className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
          TORQUE CALIBRATION · {pct}%
        </div>
        <p className="font-display text-lg md:text-xl text-[#F4F1EA] tracking-tight">
          {BRAND.hero.preLine}
        </p>
      </div>
    </div>
  );
}
