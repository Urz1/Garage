"use client";

import { useEffect, useRef, useState } from "react";
import { sceneState } from "@/lib/timeline";
import { useAppStore } from "@/lib/store";
import { studioAudio } from "@/lib/audio";

export function ChapterHud() {
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const activeChapter = useAppStore((s) => s.activeChapterIndex);
  const [hud, setHud] = useState({
    treadMm: 9.2,
    padMm: 8.0,
    rotorTempC: 42,
    torqueNm: 0,
    torquedCount: 0,
    xray: 0,
  });

  const lastTorqued = useRef(0);
  const lastWhoosh = useRef(false);

  useEffect(() => {
    studioAudio.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const treadMm = Number((9.2 - sceneState.treadGauge * 5.2).toFixed(1));
      const padMm = Number((8.0 - sceneState.padWear * 5.0).toFixed(1));
      const rotorTempC = Math.round(42 + sceneState.rotorHeat * 340);
      const torquedCount = Math.min(5, Math.floor(sceneState.torqueProgress));
      const torqueNm = Math.round((sceneState.torqueProgress % 1) * 110);

      if (soundEnabled) {
        if (torquedCount > lastTorqued.current && torquedCount <= 5) {
          studioAudio.playTorqueClick();
        }
        const isExploding = sceneState.explode.tire > 0.2 && sceneState.explode.tire < 0.85;
        if (isExploding && !lastWhoosh.current) {
          studioAudio.playWhoosh();
        }
        lastWhoosh.current = isExploding;
      }
      lastTorqued.current = torquedCount;

      setHud({
        treadMm,
        padMm,
        rotorTempC,
        torqueNm: torquedCount === 5 ? 110 : torqueNm,
        torquedCount,
        xray: sceneState.xray,
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [soundEnabled]);

  // Show contextual HUD widget on right/bottom for chapters 2, 3, 5, 6
  if (activeChapter < 2 || activeChapter > 6) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 md:bottom-8 md:right-14 z-20 pointer-events-none"
    >
      {activeChapter === 2 && (
        <div className="glass-panel p-4 w-56">
          <div className="flex justify-between text-[11px] font-mono-tech uppercase text-[#C9D1D9] mb-1.5">
            <span>Tread Depth</span>
            <span className="text-[#6FD3C1]">{hud.treadMm} mm</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#2A313B] overflow-hidden">
            <div
              className="h-full bg-[#6FD3C1] transition-all duration-100"
              style={{ width: `${(hud.treadMm / 10) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] font-mono-tech text-[#C9D1D9]/80">
            WINTER SPEC · MIN 4.0 MM
          </p>
        </div>
      )}

      {activeChapter === 3 && (
        <div className="glass-panel p-4 w-60 space-y-2.5">
          <div>
            <div className="flex justify-between text-[11px] font-mono-tech uppercase text-[#C9D1D9] mb-1">
              <span>Pad Thickness</span>
              <span
                className={
                  hud.padMm <= 3.5 ? "text-[#F87171]" : "text-[#4ADE80]"
                }
              >
                {hud.padMm} mm
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#2A313B] overflow-hidden">
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${(hud.padMm / 10) * 100}%`,
                  backgroundColor: hud.padMm <= 3.5 ? "#F87171" : "#4ADE80",
                }}
              />
            </div>
          </div>
          <div className="flex justify-between text-[11px] font-mono-tech uppercase text-[#C9D1D9]">
            <span>Rotor Surface</span>
            <span className="text-[#FF5A1F]">{hud.rotorTempC}°C</span>
          </div>
        </div>
      )}

      {activeChapter === 5 && (
        <div className="glass-panel p-4 w-64 font-mono-tech text-xs space-y-1.5 border-[#6FD3C1]/40">
          <div className="text-[10px] uppercase tracking-widest text-[#6FD3C1] mb-1">
            OBD-II LIVE TELEMETRY
          </div>
          <div className="flex justify-between text-[#C9D1D9]">
            <span>BATTERY</span>
            <span className="text-[#4ADE80]">12.6 V · OK</span>
          </div>
          <div className="flex justify-between text-[#C9D1D9]">
            <span>OIL LIFE</span>
            <span className="text-[#FF5A1F]">18% · DUE</span>
          </div>
          <div className="flex justify-between text-[#C9D1D9]">
            <span>DTC FAULTS</span>
            <span className="text-[#6FD3C1]">0 CODES</span>
          </div>
        </div>
      )}

      {activeChapter === 6 && (
        <div className="glass-panel p-4 w-60 font-mono-tech">
          <div className="flex justify-between text-[11px] uppercase text-[#C9D1D9] mb-1">
            <span>Star Torque</span>
            <span className="text-[#4ADE80]">{hud.torquedCount}/5 LUGS</span>
          </div>
          <div className="text-2xl font-bold text-[#F4F1EA]">
            {hud.torqueNm} <span className="text-xs text-[#6FD3C1]">Nm</span>
          </div>
        </div>
      )}
    </div>
  );
}
