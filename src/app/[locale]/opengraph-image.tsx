import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { renderBrandedOgImage } from "@/lib/og";
import { OG_IMAGE_SIZE } from "@/lib/seo";

export const runtime = "nodejs";
export const alt = "Yumn Investment — Real Estate Developments in Riyadh";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function OpenGraphImage() {
  return renderBrandedOgImage({
    imagePublicPath: ASSETS.home_hero.src,
    eyebrow: "RIYADH · REAL ESTATE INVESTMENT",
    title: "Yumn Investment",
    subtitle:
      "Architectural residential, commercial, hospitality & mixed-use developments",
    badge: "YUMN PORTFOLIO",
    badgeTone: "emerald",
  });
}
