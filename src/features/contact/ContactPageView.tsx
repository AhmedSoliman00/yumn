import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { ContactEnquiryForm } from "./ContactEnquiryForm";
import { ContactHero } from "./ContactHero";
import { ContactInfoPanel } from "./ContactInfoPanel";

/**
 * Composes the full Contact Us page layout from reusable hero, info panel, and enquiry form sections.
 */
export function ContactPageView() {
  return (
    <main className="flex flex-col bg-white">
      <ContactHero />

      <section className="bg-[#fff9f3] py-12 lg:py-[65px]">
        <RevealOnScroll>
          <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-12 px-6 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <ContactInfoPanel />
            <ContactEnquiryForm />
          </div>
        </RevealOnScroll>
      </section>
    </main>
  );
}
