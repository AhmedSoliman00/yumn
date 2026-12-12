import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { PartnershipFormSection } from "./PartnershipFormSection";
import { PartnershipHero } from "./PartnershipHero";
import { PartnershipPillarsSection } from "./PartnershipPillarsSection";
import { PartnershipTracksSection } from "./PartnershipTracksSection";

/**
 * Composes the Partnership page sections while keeping Hero and Pillars as Server Components.
 */
export function PartnershipPageView() {
  return (
    <main className="flex flex-col bg-white">
      <PartnershipHero />
      <div className="relative z-10 bg-white shadow-[0_-18px_48px_rgba(0,0,0,0.14)]">
        <RevealOnScroll>
          <PartnershipTracksSection />
        </RevealOnScroll>
        <RevealOnScroll>
          <PartnershipFormSection />
        </RevealOnScroll>
        <RevealOnScroll>
          <PartnershipPillarsSection />
        </RevealOnScroll>
      </div>
    </main>
  );
}
