"use client";

import { CHAPTERS } from "@/content/brand";
import { useAppStore } from "@/lib/store";

export function ChapterProgress() {
  const activeIndex = useAppStore((s) => s.activeChapterIndex);
  const scrollProgress = useAppStore((s) => s.scrollProgress);

  const items = [
    ...CHAPTERS.map((c) => ({ id: c.id, number: c.number, label: c.label })),
    { id: "booking-section", number: "07 / BOOKING", label: "Book" },
    { id: "loyalty-section", number: "08 / LOYALTY", label: "Saltline Card" },
  ];

  const current = items[Math.min(activeIndex, items.length - 1)];

  return (
    <aside
      aria-label="Story progress"
      className="fixed right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-end gap-3 pointer-events-none"
    >
      <div className="font-mono-tech text-[11px] uppercase tracking-widest text-[#C9D1D9]/80 bg-[#1A1F26]/70 backdrop-blur-md border border-[#2A313B] px-2.5 py-1 rounded-full">
        {current.number}
      </div>

      <div className="relative h-44 w-1 rounded-full bg-[#2A313B] overflow-hidden">
        <div
          className="w-full bg-gradient-to-b from-[#6FD3C1] to-[#FF5A1F] rounded-full transition-all duration-150"
          style={{ height: `${Math.max(4, Math.min(100, scrollProgress * 100))}%` }}
        />
      </div>

      <nav className="flex flex-col items-end gap-1.5 pointer-events-auto">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-label={`Jump to ${item.label}`}
              className="group flex items-center gap-2 py-0.5"
            >
              <span
                className={`font-mono-tech text-[10px] uppercase tracking-wider transition-opacity ${
                  isActive
                    ? "opacity-100 text-[#F4F1EA]"
                    : "opacity-0 group-hover:opacity-80 text-[#C9D1D9]"
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isActive
                    ? "h-2 w-2 bg-[#FF5A1F]"
                    : "h-1.5 w-1.5 bg-[#2A313B] group-hover:bg-[#6FD3C1]"
                }`}
              />
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
