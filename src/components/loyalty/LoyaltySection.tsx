"use client";

import { useEffect, useState } from "react";
import { LOYALTY_REWARDS, LoyaltyReward } from "@/content/brand";
import { getTierForPoints, useAppStore } from "@/lib/store";
import { SaltlineCard3D } from "./SaltlineCard3D";

export function LoyaltySection() {
  const loyalty = useAppStore((s) => s.loyalty);
  const loadMockMember = useAppStore((s) => s.loadMockMember);
  const redeemReward = useAppStore((s) => s.redeemReward);

  const [displayPoints, setDisplayPoints] = useState(loyalty.points);
  const [confirmReward, setConfirmReward] = useState<LoyaltyReward | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);

  // Smooth count-up when points change
  useEffect(() => {
    const start = displayPoints;
    const end = loyalty.points;
    if (start === end) return;

    const duration = 650;
    const startTime = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPoints(Math.round(start + (end - start) * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [loyalty.points, displayPoints]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleCopyReferral = async () => {
    const url = `https://saltlinegarage.ca/?ref=${loyalty.memberId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback ignored
    }
    showToast("Referral link copied (+250 pts both sides)");
  };

  const handleConfirmRedeem = () => {
    if (!confirmReward) return;
    const ok = redeemReward(confirmReward.id);
    if (ok) {
      showToast(`Redeemed: ${confirmReward.name}`);
    }
    setConfirmReward(null);
  };

  const { current: tier, next: nextTier } = getTierForPoints(loyalty.points);
  const pointsToNext = nextTier
    ? Math.max(0, nextTier.minPoints - loyalty.points)
    : 0;
  const ringProgress = nextTier
    ? Math.min(
        1,
        (loyalty.points - tier.minPoints) /
          Math.max(1, nextTier.minPoints - tier.minPoints)
      )
    : 1;

  const circumference = 2 * Math.PI * 34;

  return (
    <div className="glass-panel p-6 md:p-10 space-y-8 relative">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full border border-[#4ADE80]/60 bg-[#1A1F26] px-5 py-2.5 text-xs font-mono-tech text-[#4ADE80] shadow-xl"
        >
          {toast}
        </div>
      )}

      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2A313B] pb-6">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
            08 / THE SALTLINE CARD
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#F4F1EA]">
            Every service builds winter credit.
          </h2>
          <p className="text-sm text-[#C9D1D9] mt-1">
            Earn 10 pts per $1 on every visit, plus 250 pts for each Halifax
            driver you refer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadMockMember}
            className="rounded-full border border-[#6FD3C1]/60 bg-[#6FD3C1]/10 px-4 py-2 text-xs font-mono-tech text-[#6FD3C1] hover:bg-[#6FD3C1]/20 transition-colors cursor-pointer"
          >
            Try as a member
          </button>
          <button
            type="button"
            onClick={handleCopyReferral}
            className="rounded-full border border-[#2A313B] bg-[#0B0F14]/60 px-4 py-2 text-xs font-mono-tech text-[#F4F1EA] hover:border-[#FF5A1F] transition-colors cursor-pointer"
          >
            Copy referral (+250 pts)
          </button>
        </div>
      </div>

      {/* Main grid: 3D Card + Progress & Perks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <SaltlineCard3D
            memberName={loyalty.memberName}
            memberId={loyalty.memberId}
            tierName={tier.name}
            tierAccent={tier.accent}
            points={displayPoints}
          />

          {/* Progress ring + plain line */}
          <div className="flex items-center gap-4 rounded-[14px] border border-[#2A313B] bg-[#0B0F14]/50 p-4">
            <svg width="84" height="84" className="shrink-0 -rotate-90">
              <circle
                cx="42"
                cy="42"
                r="34"
                fill="none"
                stroke="#2A313B"
                strokeWidth="6"
              />
              <circle
                cx="42"
                cy="42"
                r="34"
                fill="none"
                stroke={tier.accent}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - ringProgress)}
                className="transition-all duration-500"
              />
            </svg>
            <div>
              <div className="font-mono-tech text-xs uppercase text-[#6FD3C1]">
                {tier.name} Tier
              </div>
              <div className="text-base font-semibold text-[#F4F1EA]">
                {nextTier
                  ? `${pointsToNext.toLocaleString()} points to ${nextTier.name}`
                  : "Top Captain tier unlocked"}
              </div>
              <ul className="mt-1.5 space-y-0.5 text-xs text-[#C9D1D9]">
                {tier.perks.map((perk) => (
                  <li key={perk}>· {perk}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right column: Rewards + Visit History */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <h3 className="font-mono-tech text-xs uppercase tracking-widest text-[#C9D1D9] mb-3">
              Redeem Rewards
            </h3>
            <div className="space-y-2.5">
              {LOYALTY_REWARDS.map((reward) => {
                const canAfford = loyalty.points >= reward.pointsCost;
                const alreadyRedeemed = loyalty.redeemedRewardIds.includes(
                  reward.id
                );
                return (
                  <div
                    key={reward.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border border-[#2A313B] bg-[#0B0F14]/50 p-3.5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#F4F1EA]">
                        {reward.name}
                      </div>
                      <div className="text-xs text-[#C9D1D9]">
                        {reward.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford || alreadyRedeemed}
                      onClick={() => setConfirmReward(reward)}
                      className="shrink-0 rounded-full bg-[#FF5A1F] px-3.5 py-1.5 text-xs font-mono-tech font-semibold text-[#0B0F14] disabled:bg-[#2A313B] disabled:text-[#C9D1D9]/50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {alreadyRedeemed
                        ? "Claimed"
                        : `${reward.pointsCost} pts`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-mono-tech text-xs uppercase tracking-widest text-[#C9D1D9] mb-3">
              Visit History
            </h3>
            {loyalty.visits.length === 0 ? (
              <p className="text-xs text-[#C9D1D9]/70 rounded-[14px] border border-dashed border-[#2A313B] p-4">
                No visits logged yet. Click &ldquo;Try as a member&rdquo; or
                complete a booking above to see your timeline.
              </p>
            ) : (
              <ol className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {loyalty.visits.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-3 rounded-[12px] border border-[#2A313B] bg-[#0B0F14]/40 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[#F4F1EA]">
                        {v.services.join(" + ")}
                      </div>
                      <div className="text-[#C9D1D9]/70 font-mono-tech text-[11px]">
                        {v.date} · {v.vehicle}
                      </div>
                    </div>
                    <span className="font-mono-tech text-[#4ADE80] shrink-0">
                      +{v.pointsEarned} pts
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Redeem Sheet */}
      {confirmReward && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm reward redemption"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0F14]/80 backdrop-blur-sm p-4"
        >
          <div className="glass-panel max-w-sm w-full p-6 space-y-4">
            <div className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1]">
              CONFIRM REDEMPTION
            </div>
            <h4 className="font-display text-xl font-bold text-[#F4F1EA]">
              {confirmReward.name}
            </h4>
            <p className="text-sm text-[#C9D1D9]">
              Deduct{" "}
              <span className="font-mono-tech text-[#FF5A1F]">
                {confirmReward.pointsCost} pts
              </span>{" "}
              from your Saltline Card? Your voucher will be ready at the desk.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReward(null)}
                className="rounded-full border border-[#2A313B] px-4 py-2 text-xs font-mono-tech text-[#C9D1D9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRedeem}
                className="rounded-full bg-[#FF5A1F] px-5 py-2 text-xs font-semibold uppercase text-[#0B0F14] cursor-pointer"
              >
                Redeem
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
