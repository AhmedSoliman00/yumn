"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Copy, Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/shared/Breadcrumbs";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { UnitCard } from "@/components/shared/UnitCard";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ASSETS, type AssetKey } from "@/lib/data/assets";
import { getSaleelRooms, getSimilarUnits } from "@/lib/data/repository";
import type { Project, Unit, UnitStatus } from "@/lib/data/types";
import { SITE_URL } from "@/lib/seo";
import { cn, formatNumber, localized } from "@/lib/utils";

const UNIT_STATUS_BADGE: Record<UnitStatus, "ok" | "warn" | "off"> = {
  available: "ok",
  reserved: "warn",
  sold: "off",
};

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export interface UnitDetailViewProps {
  unit: Unit;
  project: Project;
}

export function UnitDetailView({ unit, project }: UnitDetailViewProps) {
  const locale = useLocale();
  const tUnit = useTranslations("UnitDetail");
  const tCommon = useTranslations("Common");
  const tShare = useTranslations("Share");

  const {
    unitStatusOverrides,
    savedUnitIds,
    toggleSaveUnit,
    openBooking,
    openRegister,
    setSaleelTheme,
  } = useAppState();

  const isSaleel = unit.p === "saleel";

  React.useEffect(() => {
    setSaleelTheme(isSaleel);
    return () => {
      setSaleelTheme(false);
    };
  }, [isSaleel, setSaleelTheme]);

  const galleryKeys = React.useMemo(() => {
    const candidates: AssetKey[] = [
      unit.ph,
      "plan",
      "bed2",
      "bath",
      "dining",
      "living2",
    ];
    return Array.from(new Set(candidates)).slice(0, 5);
  }, [unit.ph]);

  const [selection, setSelection] = React.useState<{
    unitId: string;
    key: AssetKey;
    manual: boolean;
  } | null>(null);
  const [galleryPaused, setGalleryPaused] = React.useState(false);

  const activeImageKey =
    selection &&
    selection.unitId === unit.id &&
    galleryKeys.includes(selection.key)
      ? selection.key
      : galleryKeys[0];

  const activeGalleryIndex = Math.max(0, galleryKeys.indexOf(activeImageKey));

  const rooms = React.useMemo(() => getSaleelRooms(), []);
  const totalAreaSqm = React.useMemo(
    () =>
      rooms.reduce((sum, room) => {
        const parts = room.dimensions.split("×").map((s) => Number.parseFloat(s.trim()));
        if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          return sum + parts[0] * parts[1];
        }
        return sum;
      }, 0),
    [rooms],
  );

  React.useEffect(() => {
    if (galleryPaused || (selection?.unitId === unit.id && selection.manual)) {
      return;
    }
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || galleryKeys.length <= 1) return;

    const timer = window.setInterval(() => {
      setSelection((prev) => {
        const curIdx =
          prev && prev.unitId === unit.id
            ? Math.max(0, galleryKeys.indexOf(prev.key))
            : 0;
        const nextKey = galleryKeys[(curIdx + 1) % galleryKeys.length];
        return { unitId: unit.id, key: nextKey, manual: false };
      });
    }, 5500);

    return () => window.clearInterval(timer);
  }, [galleryPaused, selection, unit.id, galleryKeys]);

  const stepGallery = (delta: number) => {
    const nextIdx =
      (activeGalleryIndex + delta + galleryKeys.length) % galleryKeys.length;
    setSelection({ unitId: unit.id, key: galleryKeys[nextIdx], manual: true });
  };

  const effectiveStatus = unitStatusOverrides[unit.id] ?? unit.status;
  const isSaved = Boolean(savedUnitIds[unit.id]);

  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
  const statusLabel = tCommon(`unitStatuses.${effectiveStatus}`);
  const floorLabel = tCommon(`floors.${unit.floor}Full`);
  const deliveryLabel = tCommon(`deliveryStatuses.${project.deliv}`);

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: tUnit("breadcrumbsProjects"), href: "/projects" },
    project.hasDetailPage
      ? { label: projectName, href: `/projects/${project.slug}` }
      : { label: projectName },
    { label: unitName },
  ];

  const shareUrl = `${SITE_URL}/${locale}/units/${unit.id}`;
  const shareText = `${unitName} · ${projectName} · ${formatNumber(unit.price)} ${tCommon("units.currencyCode")}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedFull = encodeURIComponent(`${shareText} ${shareUrl}`);

  const whatsappInquiryText = encodeURIComponent(
    `${tUnit("whatsappInquiryPrefix")}${unitName} - ${projectName}`,
  );

  const handleCopyShareLink = async () => {
    const copied = await copyToClipboard(shareUrl);
    toast(copied ? tCommon("toasts.linkCopied") : shareUrl);
  };

  const similarUnits = React.useMemo(
    () => getSimilarUnits(unit, 3, unitStatusOverrides),
    [unit, unitStatusOverrides],
  );

  const specRows: { label: string; value: React.ReactNode }[] = [
    { label: tUnit("bedrooms"), value: unit.beds },
    { label: tUnit("bathrooms"), value: unit.baths },
    {
      label: tUnit("area"),
      value: `${unit.area} ${tCommon("units.sqm")}`,
    },
    { label: tUnit("floor"), value: floorLabel },
    ...(isSaleel ? [{ label: tUnit("building"), value: unit.bld }] : []),
    ...(unit.model ? [{ label: tUnit("model"), value: unit.model }] : []),
    { label: tUnit("status"), value: statusLabel },
    { label: tUnit("delivery"), value: deliveryLabel },
  ];

  const shareCircleClass =
    "inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-xs font-bold ltr:tracking-wide rtl:tracking-normal text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white cursor-pointer";

  return (
    <main
      data-theme={isSaleel ? "saleel" : undefined}
      className="min-h-screen bg-white pb-22 text-ink"
    >
      <div className="wrap">
        <Breadcrumbs items={breadcrumbItems} />

        {/* 2-Column Unit Overview */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.25fr_1fr]">
          {/* Left / Start: Gallery */}
          <RevealOnScroll>
            <div
              onMouseEnter={() => setGalleryPaused(true)}
              onMouseLeave={() => setGalleryPaused(false)}
              className="group relative aspect-[4/3] overflow-hidden rounded-none border border-line bg-white"
            >
              <Badge
                variant={UNIT_STATUS_BADGE[effectiveStatus]}
                className="absolute start-3.5 top-3.5 z-10"
              >
                {statusLabel}
              </Badge>
              {galleryKeys.map((key, idx) => {
                const isCurrent = key === activeImageKey;
                const slideAsset = ASSETS[key];
                const isSlidePlan = key === "plan";
                return (
                  <Image
                    key={key}
                    src={slideAsset.src}
                    alt={isCurrent ? unitName : ""}
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 1024px) 100vw, 680px"
                    aria-hidden={!isCurrent}
                    className={cn(
                      "transition-all duration-700",
                      isSlidePlan
                        ? "bg-white object-contain p-5"
                        : "object-cover",
                      isCurrent
                        ? "opacity-100 scale-100"
                        : "pointer-events-none opacity-0 scale-[1.03]",
                    )}
                  />
                );
              })}

              {galleryKeys.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepGallery(-1)}
                    aria-label={tCommon("aria.previous")}
                    className="absolute start-3 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all hover:bg-ink hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="size-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepGallery(1)}
                    aria-label={tCommon("aria.next")}
                    className="absolute end-3 top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all hover:bg-ink hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="size-5 rtl:rotate-180" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {galleryKeys.map((key, idx) => {
                const isSelected = key === activeImageKey;
                const thumbAsset = ASSETS[key];
                const isThumbPlan = key === "plan";
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      setSelection({ unitId: unit.id, key, manual: true })
                    }
                    aria-label={`${unitName} (${idx + 1})`}
                    aria-pressed={isSelected}
                    className={cn(
                      "aspect-[4/3] cursor-pointer overflow-hidden rounded-none border-2 bg-white p-0 transition-all duration-200",
                      isSelected
                        ? "border-accent opacity-100"
                        : "border-transparent opacity-70 hover:-translate-y-0.5 hover:opacity-100",
                    )}
                  >
                    <Image
                      src={thumbAsset.src}
                      alt=""
                      width={240}
                      height={180}
                      sizes="(max-width: 1024px) 20vw, 130px"
                      className={cn(
                        "size-full",
                        isThumbPlan ? "object-contain p-1" : "object-cover",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </RevealOnScroll>

          {/* Right / End: Sticky Panel */}
          <aside className="flex flex-col gap-3.5 lg:sticky lg:top-24">
            <div className="kicker">
              {projectName} · {districtName}
            </div>

            <h1 className="text-[clamp(28px,3vw,38px)] font-medium leading-tight text-ink">
              {unitName}
            </h1>

            <div className="flex flex-wrap items-baseline gap-2 text-[28px] font-semibold text-ink">
              <CurrencyDisplay amount={unit.price} />
              <small className="text-xs font-normal text-mute">
                {tUnit("sample")}
              </small>
            </div>

            <dl className="grid grid-cols-2 gap-x-6">
              {specRows.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm"
                >
                  <dt className="text-mute">{spec.label}</dt>
                  <dd className="m-0 font-semibold text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>

            {/* Primary Actions */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {effectiveStatus === "available" && (
                <Button
                  onClick={() => openBooking(unit.id, false)}
                  className="flex-1"
                >
                  {tUnit("bookUnit")}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => openBooking(unit.id, true)}
                className="flex-1"
              >
                {tUnit("bookVisit")}
              </Button>
            </div>

            {/* Secondary Actions */}
            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleSaveUnit(unit.id)}
                aria-pressed={isSaved}
              >
                <Heart
                  className={cn(
                    "size-4",
                    isSaved && "fill-current text-accent",
                  )}
                  strokeWidth={1.7}
                />
                <span>{isSaved ? tUnit("saved") : tUnit("saveUnit")}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => openRegister("tour", unit.p)}
              >
                {tUnit("book360Tour")}
              </Button>

              <Button asChild variant="ghost" size="sm">
                <a
                  href={`https://wa.me/966506093838?text=${whatsappInquiryText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {tUnit("whatsapp")}
                </a>
              </Button>
            </div>

            {/* Inline Share */}
            <div>
              <div className="mb-2 text-xs text-mute">
                {tUnit("shareUnit")}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodedFull}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tShare("whatsapp")}
                  title={tShare("whatsapp")}
                  className={shareCircleClass}
                >
                  WA
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tShare("x")}
                  title={tShare("x")}
                  className={shareCircleClass}
                >
                  X
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tShare("telegram")}
                  title={tShare("telegram")}
                  className={shareCircleClass}
                >
                  TG
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tShare("linkedin")}
                  title={tShare("linkedin")}
                  className={shareCircleClass}
                >
                  in
                </a>
                <a
                  href={`mailto:?subject=${encodedText}&body=${encodedUrl}`}
                  aria-label={tShare("email")}
                  title={tShare("email")}
                  className={shareCircleClass}
                >
                  @
                </a>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  aria-label={tShare("copyLink")}
                  title={tShare("copyLink")}
                  className={shareCircleClass}
                >
                  <Copy className="size-4" />
                </button>
              </div>
            </div>

            {/* Summary Box */}
            <div className="flex flex-col gap-1.5 rounded-none bg-sand px-4 py-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink2">{tUnit("bookingFee")}</span>
                <b className="font-semibold text-ink">
                  {tUnit("bookingFeeValue")}
                </b>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink2">{tUnit("paymentPlan")}</span>
                <b className="font-semibold text-ink">
                  {tUnit("paymentPlanValue")}
                </b>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-ink2">{tUnit("advertLicence")}</span>
                <b className="font-semibold text-ink">
                  {tUnit("advertLicenceValue")}
                </b>
              </div>
            </div>
          </aside>
        </div>

        {/* Unit Floor Plan Section */}
        <RevealOnScroll className="mt-18">
          <SectionHeader
            kicker={tUnit("unitPlanKicker")}
            title={
              unit.model
                ? tUnit("typeLabel", { model: unit.model })
                : tUnit("floorPlanTitle")
            }
          />

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
            <div className="group overflow-hidden rounded-none border border-line bg-white p-6">
              <Image
                src={ASSETS.plan.src}
                alt={
                  unit.model
                    ? tUnit("typeLabel", { model: unit.model })
                    : tUnit("floorPlanTitle")
                }
                width={ASSETS.plan.width}
                height={ASSETS.plan.height}
                sizes="(max-width: 1024px) 100vw, 500px"
                className="mx-auto h-auto w-full max-w-[440px] object-contain transition-transform duration-700 group-hover:scale-[1.04]"
              />
            </div>

            <div>
              {unit.model === "A/1" ? (
                <div className="overflow-hidden rounded-none border border-line bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-ink">
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>{tUnit("spaceCol")}</TableHead>
                        <TableHead>{tUnit("dimensionsCol")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rooms.map((room) => (
                        <TableRow key={room.index}>
                          <TableCell className="text-mute">
                            {room.index}
                          </TableCell>
                          <TableCell className="font-medium text-ink">
                            {localized(room, locale)}
                          </TableCell>
                          <TableCell className="text-start font-medium tabular-nums">
                            <bdi dir="ltr">{room.dimensions}</bdi>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell colSpan={2} className="font-semibold text-ink">
                          {tUnit("totalAreaLabel")}
                        </TableCell>
                        <TableCell className="text-start font-semibold text-ink tabular-nums">
                          <bdi dir="ltr">
                            {totalAreaSqm.toFixed(1)} {tCommon("units.sqm")}
                          </bdi>
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
              ) : (
                <p className="max-w-[62ch] text-base leading-relaxed text-ink2">
                  {tUnit("examplePlanNote")}
                </p>
              )}
            </div>
          </div>
        </RevealOnScroll>

        {/* Similar Units Section */}
        {similarUnits.length > 0 && (
          <section className="mt-18">
            <SectionHeader
              kicker={tUnit("similarKicker")}
              title={tUnit("similarTitle")}
            />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similarUnits.map((simUnit, idx) => (
                <UnitCard
                  key={simUnit.id}
                  unit={simUnit}
                  variant="grid"
                  index={idx}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
