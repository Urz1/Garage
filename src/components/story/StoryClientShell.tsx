"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRAND, CHAPTERS } from "@/content/brand";
import { createMasterTimeline } from "@/lib/timeline";
import { useAppStore } from "@/lib/store";
import dynamic from "next/dynamic";
import { HeaderBar } from "./HeaderBar";
import { ChapterProgress } from "./ChapterProgress";
import { ChapterHud } from "./ChapterHud";
import { Preloader } from "./Preloader";

const BookingSheet = dynamic(
  () => import("@/components/booking/BookingSheet").then((m) => m.BookingSheet),
  { ssr: false }
);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function StoryClientShell({
  sceneSlot,
  bookingSlot,
  loyaltySlot,
  footerSlot,
}: {
  sceneSlot?: React.ReactNode;
  bookingSlot?: React.ReactNode;
  loyaltySlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
}) {
  const storyRef = useRef<HTMLDivElement>(null);
  const setActiveChapterIndex = useAppStore((s) => s.setActiveChapterIndex);
  const setScrollProgress = useAppStore((s) => s.setScrollProgress);
  const setReducedMotion = useAppStore((s) => s.setReducedMotion);
  const setLowPerfMode = useAppStore((s) => s.setLowPerfMode);
  const hydrateFromStorage = useAppStore((s) => s.hydrateFromStorage);
  const openBooking = useAppStore((s) => s.openBooking);
  const reducedMotion = useAppStore((s) => s.reducedMotion);

  useEffect(() => {
    hydrateFromStorage();

    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 767px)");

    const updateEnv = () => {
      setReducedMotion(mqMotion.matches);
      setLowPerfMode(mqMobile.matches);
    };
    updateEnv();

    mqMotion.addEventListener("change", updateEnv);
    mqMobile.addEventListener("change", updateEnv);

    return () => {
      mqMotion.removeEventListener("change", updateEnv);
      mqMobile.removeEventListener("change", updateEnv);
    };
  }, [hydrateFromStorage, setLowPerfMode, setReducedMotion]);

  useEffect(() => {
    if (reducedMotion || !storyRef.current) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const tl = createMasterTimeline(storyRef.current, (beat, progress) => {
      setActiveChapterIndex(beat);
      setScrollProgress(progress);
    });

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, [reducedMotion, setActiveChapterIndex, setScrollProgress]);

  const handleNextSlotClick = () => {
    const d = new Date();
    d.setDate(d.getDate() + BRAND.hero.nextSlotDayOffset);
    // If Sunday, move to Monday
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const dateISO = d.toISOString().slice(0, 10);
    openBooking({
      dateISO,
      time: BRAND.hero.nextSlotTime,
      step: 1,
    });
  };

  return (
    <div className="relative min-h-screen bg-[#0B0F14] text-[#F4F1EA]">
      <Preloader />
      <BookingSheet />
      <HeaderBar />
      <ChapterProgress />
      <ChapterHud />

      {/* Fixed 3D viewport behind the scroll story */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
      >
        {sceneSlot}
        <p className="sr-only">
          Interactive 3D wheel corner assembly illustrating Saltline Garage
          services from tire swap and brakes to suspension, diagnostics, and
          calibrated reassembly.
        </p>
      </div>

      {/* Scroll story container (~1100vh desktop, ~800vh mobile) */}
      <main
        ref={storyRef}
        className="relative z-10 pointer-events-none"
      >
        {/* 0. Hero (0-8%) */}
        <section
          id={CHAPTERS[0].id}
          className="relative min-h-[100vh] md:min-h-[115vh] flex items-end pb-16 md:pb-24 px-5 md:px-14"
        >
          <div className="max-w-2xl pointer-events-auto">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
                {CHAPTERS[0].number} · {CHAPTERS[0].eyebrow}
              </span>
              <button
                type="button"
                onClick={handleNextSlotClick}
                className="rounded-full border border-[#6FD3C1]/40 bg-[#1A1F26]/80 backdrop-blur-md px-3.5 py-1 text-xs font-mono-tech text-[#6FD3C1] hover:border-[#6FD3C1] hover:bg-[#1A1F26] transition-colors cursor-pointer"
              >
                {BRAND.hero.nextSlotLabel} →
              </button>
            </div>
            <h1 className="font-display text-[clamp(2.25rem,5.5vw,4.75rem)] leading-[0.98] font-bold text-[#F4F1EA] mb-4">
              {CHAPTERS[0].headline}
            </h1>
            <p className="text-base md:text-lg text-[#C9D1D9] max-w-xl mb-6">
              {CHAPTERS[0].body}
            </p>
            <div className="flex items-center gap-4 text-xs font-mono-tech uppercase tracking-widest text-[#C9D1D9]/70">
              <span>Scroll to disassemble</span>
              <span className="inline-block h-px w-10 bg-[#2A313B]" />
              <span>{BRAND.hero.preLine}</span>
            </div>
          </div>
        </section>

        {/* 1-6. Disassembly through Reassembly */}
        {CHAPTERS.slice(1).map((chapter) => (
          <section
            key={chapter.id}
            id={chapter.id}
            className="relative min-h-[115vh] md:min-h-[155vh] flex items-center px-5 md:px-14"
          >
            <div className="glass-panel max-w-md p-6 md:p-8 pointer-events-auto">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
                  {chapter.number}
                </span>
                <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#C9D1D9]/70">
                  {chapter.eyebrow}
                </span>
              </div>
              <h2 className="font-display text-2xl md:text-4xl font-bold leading-[1.05] text-[#F4F1EA] mb-3">
                {chapter.headline}
              </h2>
              <p className="text-sm md:text-base text-[#C9D1D9] mb-5">
                {chapter.body}
              </p>
              {chapter.serviceId && (
                <button
                  type="button"
                  onClick={() =>
                    openBooking({ serviceId: chapter.serviceId, step: 1 })
                  }
                  className="rounded-full bg-[#FF5A1F] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0F14] transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  {chapter.ctaLabel || "Book this"}
                </button>
              )}
            </div>
          </section>
        ))}

        {/* 7. Booking beat (85-93%) */}
        <section
          id="booking-section"
          className="relative min-h-[95vh] flex items-center px-5 md:px-14 py-16"
        >
          <div className="w-full max-w-xl pointer-events-auto">
            {bookingSlot}
          </div>
        </section>

        {/* 8. Loyalty beat (93-100%) */}
        <section
          id="loyalty-section"
          className="relative min-h-[95vh] flex items-center px-5 md:px-14 py-16"
        >
          <div className="w-full max-w-5xl mx-auto pointer-events-auto">
            {loyaltySlot}
          </div>
        </section>

        {/* 9. Footer */}
        <footer className="relative z-10 pointer-events-auto border-t border-[#2A313B] bg-[#0B0F14]/90 backdrop-blur-md">
          {footerSlot}
        </footer>
      </main>
    </div>
  );
}
