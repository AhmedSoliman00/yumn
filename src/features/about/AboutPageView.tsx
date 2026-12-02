import { useTranslations } from "next-intl";
import { ASSETS } from "@/lib/data/assets";
import { AboutBeliefsSection } from "./AboutBeliefsSection";
import { AboutEditorialSplit } from "./AboutEditorialSplit";
import { AboutHero } from "./AboutHero";
import { AboutPhilosophySection } from "./AboutPhilosophySection";
import { AboutSectorsSection } from "./AboutSectorsSection";
import { AboutStatsStrip } from "./AboutStatsStrip";
import { AboutValuesSection } from "./AboutValuesSection";

/**
 * Composes the complete About Yumn page from reusable editorial, metric, and sector modules.
 */
export function AboutPageView() {
  const t = useTranslations("AboutPage");

  return (
    <main className="flex flex-col bg-white">
      <AboutHero />
      <AboutStatsStrip />

      <div className="flex flex-col gap-6 pt-4">
        <AboutEditorialSplit
          eyebrow={t("methodology.eyebrow")}
          title={
            <>
              {t("methodology.titleLine1")}
              <br />
              {t("methodology.titleLine2")}
            </>
          }
          paragraphs={[t("methodology.p1"), t("methodology.p2")]}
          ctaLabel={t("methodology.cta")}
          ctaHref="/projects"
          ctaVariant="primary"
          image={ASSETS.about_methodology}
          imageAlt={t("methodology.imageAlt")}
          imagePosition="end"
        />

        <AboutEditorialSplit
          eyebrow={t("whoWeAre.eyebrow")}
          title={t("whoWeAre.title")}
          paragraphs={[t("whoWeAre.p1"), t("whoWeAre.p2")]}
          ctaLabel={t("whoWeAre.cta")}
          ctaHref="/partnership"
          ctaVariant="outline"
          image={ASSETS.about_who_we_are}
          imageAlt={t("whoWeAre.imageAlt")}
          imagePosition="start"
          imageClassName="object-contain bg-[#faf1e6]"
        />

        <AboutBeliefsSection />

        <AboutEditorialSplit
          eyebrow={t("leadership.eyebrow")}
          title={t("leadership.title")}
          paragraphs={[t("leadership.p1")]}
          ctaLabel={t("leadership.cta")}
          ctaHref="/partnership"
          ctaVariant="primary"
          image={ASSETS.about_leadership}
          imageAlt={t("leadership.imageAlt")}
          imagePosition="start"
        />
      </div>

      <AboutValuesSection />
      <AboutSectorsSection />
      <AboutPhilosophySection />
    </main>
  );
}
