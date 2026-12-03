import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ASSETS } from "@/lib/data/assets";
import { DISTRICTS, PROJECTS } from "@/lib/data/projects";
import { getProjectBySlug } from "@/lib/data/repository";
import { renderBrandedOgImage } from "@/lib/og";
import { OG_IMAGE_SIZE } from "@/lib/seo";
import { formatNumber } from "@/lib/utils";

export const runtime = "nodejs";
export const alt = "Yumn Investment Project";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

const STATUS_BADGE: Record<
  string,
  { label: string; tone: "emerald" | "amber" | "neutral" }
> = {
  selling: { label: "NOW SELLING", tone: "emerald" },
  soon: { label: "COMING SOON", tone: "amber" },
  soldout: { label: "SOLD OUT", tone: "neutral" },
  delivered: { label: "DELIVERED", tone: "neutral" },
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROJECTS.map((project) => ({
      locale,
      slug: project.slug,
    })),
  );
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const district = DISTRICTS[project.d].en;
  const asset = ASSETS[project.img];
  const statusInfo = STATUS_BADGE[project.st] ?? {
    label: "YUMN PROJECT",
    tone: "neutral" as const,
  };
  const badgeLabel =
    project.purpose === "rent" ? `${statusInfo.label} · FOR RENT` : statusInfo.label;

  const pricePart =
    project.from !== null && project.st !== "delivered" && project.st !== "soldout"
      ? `From ${formatNumber(project.from)} SAR`
      : `Delivery ${project.year}`;

  return renderBrandedOgImage({
    imagePublicPath: asset.src,
    eyebrow: `${district.toUpperCase()}, RIYADH · ${project.ken.toUpperCase()}`,
    title: project.en,
    subtitle: `${pricePart}${project.avail > 0 ? ` · ${project.avail} units available` : ""}`,
    badge: badgeLabel,
    badgeTone: statusInfo.tone,
  });
}
