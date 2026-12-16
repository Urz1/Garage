"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { BookingFlow } from "./BookingFlow";

export function BookingSheet() {
  const bookingOpen = useAppStore((s) => s.bookingOpen);
  const closeBooking = useAppStore((s) => s.closeBooking);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && bookingOpen) {
        closeBooking();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bookingOpen, closeBooking]);

  if (!bookingOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book an appointment at Saltline Garage"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#0B0F14]/80 backdrop-blur-md p-0 md:p-6"
    >
      <div className="glass-panel w-full h-full md:h-auto md:max-h-[90vh] md:max-w-2xl overflow-y-auto p-5 md:p-8 rounded-none md:rounded-[14px]">
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
            SALTLINE BAY BOOKING
          </span>
          <button
            type="button"
            onClick={closeBooking}
            aria-label="Close booking sheet"
            className="rounded-full border border-[#2A313B] px-3 py-1 text-xs font-mono-tech text-[#C9D1D9] hover:text-[#F4F1EA] hover:border-[#6FD3C1] cursor-pointer"
          >
            ESC
          </button>
        </div>
        <BookingFlow onDone={closeBooking} />
      </div>
    </div>
  );
}
