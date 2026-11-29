"use client";

import * as React from "react";
import type { PartnershipTrack } from "@/lib/schemas/partnership";
import { PartnershipFormSection } from "./PartnershipFormSection";
import { PartnershipHero } from "./PartnershipHero";
import { PartnershipPillarsSection } from "./PartnershipPillarsSection";
import { PartnershipTracksSection } from "./PartnershipTracksSection";

/**
 * Composes the interactive Partnership page sections and connects track cards to the enquiry form.
 */
export function PartnershipPageView() {
  const [selectedTrack, setSelectedTrack] = React.useState<
    PartnershipTrack | undefined
  >(undefined);

  const handleSelectTrack = React.useCallback((track: PartnershipTrack) => {
    setSelectedTrack(track);
    const formEl = document.getElementById("partnership-form");
    formEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <main className="flex flex-col bg-white">
      <PartnershipHero />
      <PartnershipTracksSection onSelectTrack={handleSelectTrack} />
      <PartnershipFormSection selectedTrack={selectedTrack} />
      <PartnershipPillarsSection />
    </main>
  );
}
