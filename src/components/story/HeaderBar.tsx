"use client";

import Link from "next/link";
import { BRAND } from "@/content/brand";
import { useAppStore } from "@/lib/store";

export function HeaderBar() {
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const toggleSound = useAppStore((s) => s.toggleSound);
  const openBooking = useAppStore((s) => s.openBooking);
  const loyalty = useAppStore((s) => s.loyalty);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 md:px-8 md:py-4 pointer-events-none">
      <a
        href="#booking-section"
        className="sr-only focus:not-sr-only focus:pointer-events-auto focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#1A1F26] focus:px-4 focus:py-2 focus:text-sm focus:text-[#F4F1EA] focus:ring-2 focus:ring-[#6FD3C1]"
      >
        Skip the story
      </a>

      <div className="pointer-events-auto flex items-center gap-3">
        <Link
          href="/"
          className="glass-panel flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium tracking-tight text-[#F4F1EA] transition-colors hover:border-[#6FD3C1]/50"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-[#FF5A1F]" />
          <span className="font-display text-xs uppercase tracking-wider">
            {BRAND.name}
          </span>
          <span className="hidden sm:inline text-xs text-[#C9D1D9]/70 font-mono-tech">
            HFX
          </span>
        </Link>
      </div>

      <div className="pointer-events-auto flex items-center gap-2.5">
        {loyalty.isMemberLoaded && (
          <a
            href="#loyalty-section"
            className="hidden sm:flex items-center gap-2 rounded-full border border-[#2A313B] bg-[#1A1F26]/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-mono-tech text-[#6FD3C1] hover:border-[#6FD3C1]/60 transition-colors"
          >
            <span>{loyalty.points.toLocaleString()} PTS</span>
          </a>
        )}

        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Mute studio audio" : "Enable studio audio"}
          className="glass-panel flex items-center gap-2 px-3 py-2 text-xs font-mono-tech text-[#C9D1D9] hover:text-[#F4F1EA] hover:border-[#6FD3C1]/50 transition-colors cursor-pointer"
        >
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              soundEnabled ? "bg-[#4ADE80]" : "bg-[#C9D1D9]/40"
            }`}
          />
          <span className="hidden sm:inline">
            {soundEnabled ? "AUDIO ON" : "AUDIO OFF"}
          </span>
          <span className="sm:hidden">{soundEnabled ? "SFX" : "MUTE"}</span>
        </button>

        <button
          type="button"
          onClick={() => openBooking({ step: 1 })}
          className="rounded-full bg-[#FF5A1F] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0F14] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-[0_0_24px_rgba(255,90,31,0.35)]"
        >
          Book
        </button>
      </div>
    </header>
  );
}
