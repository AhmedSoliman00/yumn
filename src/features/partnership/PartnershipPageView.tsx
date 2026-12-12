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
      <RevealOnScroll>
        <PartnershipTracksSection />
      </RevealOnScroll>
      <RevealOnScroll>
        <PartnershipFormSection />
      </RevealOnScroll>
      <RevealOnScroll>
        <PartnershipPillarsSection />
      </RevealOnScroll>
    </main>
  );
}
