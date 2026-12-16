import { StoryClientShell } from "@/components/story/StoryClientShell";

export default function HomePage() {
  return (
    <StoryClientShell
      sceneSlot={
        <div className="h-full w-full bg-[radial-gradient(circle_at_60%_45%,rgba(111,211,193,0.08),transparent_55%),#0B0F14]" />
      }
      bookingSlot={
        <div className="glass-panel p-6 md:p-8">
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
            07 / BOOKING
          </p>
          <h2 className="font-display text-3xl font-bold mb-2">
            Book your bay in 30 seconds
          </h2>
          <p className="text-sm text-[#C9D1D9]">
            Booking flow initializes in Milestone 6.
          </p>
        </div>
      }
      loyaltySlot={
        <div className="glass-panel p-6 md:p-8">
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
            08 / SALTLINE CARD
          </p>
          <h2 className="font-display text-3xl font-bold mb-2">
            Every visit earns toward winter storage &amp; priority bays
          </h2>
          <p className="text-sm text-[#C9D1D9]">
            Saltline Card initializes in Milestone 7.
          </p>
        </div>
      }
      footerSlot={
        <div className="max-w-6xl mx-auto px-5 md:px-14 py-10 text-sm text-[#C9D1D9]">
          Saltline Garage — Halifax, Nova Scotia
        </div>
      }
    />
  );
}
