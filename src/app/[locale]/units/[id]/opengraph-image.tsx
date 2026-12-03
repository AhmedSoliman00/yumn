import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { DISTRICTS } from "@/lib/data/projects";
import { getProjectBySlug, getUnitById, getUnits } from "@/lib/data/repository";
import { renderBrandedOgImage } from "@/lib/og";
import { OG_IMAGE_SIZE } from "@/lib/seo";
import { formatNumber } from "@/lib/utils";

export const runtime = "nodejs";
export const alt = "Yumn Investment Unit";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

const UNIT_TYPE_LABEL: Record<string, string> = {
  apartment: "Apartment",
  serviced: "Serviced Apartment",
  office: "Office",
};

const UNIT_STATUS_BADGE: Record<
  string,
  { label: string; tone: "emerald" | "amber" | "neutral" }
> = {
  available: { label: "AVAILABLE", tone: "emerald" },
  reserved: { label: "RESERVED", tone: "amber" },
  sold: { label: "SOLD", tone: "neutral" },
};

export function generateStaticParams() {
  const units = getUnits();
  return routing.locales.flatMap((locale) =>
    units.map((unit) => ({
      locale,
      id: unit.id,
    })),
  );
}

export default async function UnitOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { id } = await params;
  const unit = getUnitById(id);
  const project = unit ? getProjectBySlug(unit.p) : undefined;
  if (!unit || !project) {
    notFound();
  }

  const district = DISTRICTS[project.d].en;
  const typeLabel = UNIT_TYPE_LABEL[unit.type] ?? "Unit";
  const statusInfo = UNIT_STATUS_BADGE[unit.status] ?? {
    label: "UNIT",
    tone: "neutral" as const,
  };
  const badgeLabel =
    unit.purpose === "rent" ? `${statusInfo.label} · FOR RENT` : statusInfo.label;

  return renderBrandedOgImage({
    imagePublicPath: ASSETS[unit.ph].src,
    eyebrow: `${project.en.toUpperCase()} · ${district.toUpperCase()}, RIYADH`,
    title: `${typeLabel} ${unit.id}`,
    subtitle: `${unit.beds} Bedrooms · ${unit.area} m² · ${formatNumber(unit.price)} SAR`,
    badge: badgeLabel,
    badgeTone: statusInfo.tone,
  });
}
