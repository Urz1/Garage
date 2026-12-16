import { StoryClientShell } from "@/components/story/StoryClientShell";
import { SceneViewport } from "@/components/scene/SceneViewport";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { LoyaltySection } from "@/components/loyalty/LoyaltySection";
import { SiteFooter } from "@/components/story/SiteFooter";

export default function HomePage() {
  return (
    <StoryClientShell
      sceneSlot={<SceneViewport />}
      bookingSlot={
        <div className="glass-panel p-6 md:p-8">
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[#6FD3C1] mb-2">
            07 / BOOKING
          </p>
          <BookingFlow />
        </div>
      }
      loyaltySlot={<LoyaltySection />}
      footerSlot={<SiteFooter />}
    />
  );
}
