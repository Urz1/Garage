"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BRAND, LOYALTY_TIERS, SERVICES } from "@/content/brand";
import { getTierForPoints, useAppStore } from "@/lib/store";

export default function ShopOwnerPage() {
  const bookings = useAppStore((s) => s.bookings);
  const loyalty = useAppStore((s) => s.loyalty);
  const hydrateFromStorage = useAppStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const activeTier = getTierForPoints(loyalty.points).current;

  return (
    <div className="min-h-screen bg-[#0B0F14] text-[#F4F1EA] px-5 md:px-14 py-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A313B] pb-6">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
              {BRAND.name} · SERVICE BAY CONSOLE
            </span>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
              Shop Owner View
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-full border border-[#2A313B] px-4 py-2 text-xs font-mono-tech text-[#C9D1D9] hover:border-[#6FD3C1] hover:text-[#F4F1EA]"
          >
            ← Back to Studio
          </Link>
        </div>

        {/* Bookings timeline */}
        <section className="glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              Booked Bays ({bookings.length})
            </h2>
            <span className="font-mono-tech text-xs text-[#6FD3C1]">
              Synced from localStorage
            </span>
          </div>

          {bookings.length === 0 ? (
            <p className="text-sm text-[#C9D1D9]/70 py-4">
              No custom bookings yet. Book a bay on the main page to see it
              appear here immediately.
            </p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[12px] border border-[#2A313B] bg-[#0B0F14]/60 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tech text-xs font-bold text-[#FF5A1F]">
                        {b.code}
                      </span>
                      <span className="text-sm font-semibold">
                        {b.customer.name}
                      </span>
                      <span className="font-mono-tech text-xs text-[#C9D1D9]/70">
                        {b.customer.plate}
                      </span>
                    </div>
                    <div className="text-xs text-[#C9D1D9] mt-1">
                      {b.customer.year} {b.customer.make} {b.customer.model} ·{" "}
                      {SERVICES.filter((s) => b.serviceIds.includes(s.id))
                        .map((s) => s.shortName)
                        .join(", ")}
                    </div>
                  </div>
                  <div className="text-left sm:text-right font-mono-tech text-xs">
                    <div className="text-[#6FD3C1]">
                      {b.dateISO} @ {b.time}
                    </div>
                    <div className="text-[#C9D1D9]/70">
                      {b.totalDurationMin} min · from ${b.totalPriceFrom}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Members grouped by tier */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold">
            Loyalty Tiers &amp; Active Member
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LOYALTY_TIERS.map((tier) => {
              const isCurrent =
                loyalty.isMemberLoaded && activeTier.id === tier.id;
              return (
                <div
                  key={tier.id}
                  className="glass-panel p-5 space-y-3"
                  style={{
                    borderColor: isCurrent ? tier.accent : undefined,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono-tech text-xs uppercase font-bold"
                      style={{ color: tier.accent }}
                    >
                      {tier.name}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#C9D1D9]/70">
                      {tier.minPoints}+ pts
                    </span>
                  </div>
                  {isCurrent ? (
                    <div className="rounded-[10px] bg-[#0B0F14]/70 p-3 text-xs space-y-1">
                      <div className="font-semibold text-[#F4F1EA]">
                        {loyalty.memberName}
                      </div>
                      <div className="font-mono-tech text-[#6FD3C1]">
                        {loyalty.points.toLocaleString()} pts ·{" "}
                        {loyalty.memberId}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#C9D1D9]/60">
                      No active member in this tier in current browser session.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
