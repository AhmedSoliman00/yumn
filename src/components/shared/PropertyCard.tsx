"use client";

import * as React from "react";
import Image from "next/image";
import { Building2, Heart, MapPin, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { getProjectStats } from "@/lib/data/repository";
import type { ProjectComputed } from "@/lib/data/types";
import { cn, localized } from "@/lib/utils";

export interface PropertyCardProps {
  project: ProjectComputed;
  variant?: "grid" | "list";
  index?: number;
}

export function PropertyCard({
  project,
  variant = "grid",
  index = 0,
}: PropertyCardProps) {
  const locale = useLocale();
  const tCommon = useTranslations("Common");
  const tListings = useTranslations("Listings");
  const {
    unitStatusOverrides,
    savedProjectIds,
    toggleSaveProject,
    openShareProject,
    openRegister,
  } = useAppState();
  const canRegister = project.st === "selling" || project.st === "soon";
  const isSaved = Boolean(savedProjectIds[project.id]);

  const isList = variant === "list";
  const asset = ASSETS[project.img];
  const stats = getProjectStats(project.id, unitStatusOverrides);
  const projectName = localized(project, locale);
  const districtName = tCommon(`districts.${project.d}`);
  const cityName = tCommon(`cities.${project.city}`);
  const locationText =
    locale === "ar"
      ? `${districtName}، ${cityName}`
      : `${districtName}, ${cityName}`;
  const kindLabel = locale === "ar" ? project.kar : project.ken;
  const deliveryLabel = tCommon(`deliveryStatuses.${project.deliv}`);
  const categoryLabel = tCommon(`categories.${project.cat}`);
  const badgeLabel =
    project.st === "selling" ? tCommon("projectStatuses.selling") : undefined;
  const showStartingPrice =
    project.from !== null &&
    project.st !== "delivered" &&
    project.st !== "soldout";

  const availabilitySection =
    stats.total > 0 ? (
      <div className="flex flex-col gap-1">
        <div className="text-[13px] text-ink2">
          {stats.avail} {tListings("card.availableOf")} {stats.total}{" "}
          {tListings("card.unitsWord")}
        </div>
        <div className="h-[5px] overflow-hidden rounded-none bg-stone">
          <div
            className="h-full rounded-none bg-accent transition-[width] duration-700"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
      </div>
    ) : null;

  const priceSection = showStartingPrice ? (
    <div className="mt-1 flex flex-wrap items-baseline gap-1.5 text-lg font-semibold text-ink">
      <small className="text-[11px] font-normal text-mute">
        {tListings("card.from")}
      </small>
      <CurrencyDisplay amount={project.from!} />
      <small className="text-[11px] font-normal text-mute">
        {tListings("card.sample")}
      </small>
    </div>
  ) : (
    <div className="mt-1 text-sm font-normal text-mute">
      {project.code || "\u00a0"}
    </div>
  );

  const actionSection = (
    <div
      className={cn(
        "flex flex-wrap gap-2",
        isList ? "w-full" : "mt-auto pt-2.5",
      )}
    >
      {project.hasDetailPage ? (
        <Button
          asChild
          size="sm"
          className="min-w-0 flex-1 px-3 text-[12.5px] sm:px-4 sm:text-[13px]"
        >
          <Link href={`/projects/${project.id}`}>
            <span>{tListings("card.discoverProject")}</span>
          </Link>
        </Button>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="min-w-0 flex-1 px-3 text-[12.5px] sm:px-4 sm:text-[13px]"
          onClick={() => toast(tCommon("toasts.nextStageSoon"))}
        >
          {tListings("card.discoverProject")}
        </Button>
      )}
      {canRegister && (
        <Button
          type="button"
          variant={project.hasDetailPage ? "outline" : "default"}
          size="sm"
          className="min-w-0 flex-1 px-3 text-[12.5px] sm:px-4 sm:text-[13px]"
          onClick={() => openRegister("interest", project.id)}
        >
          {tListings("card.registerInterest")}
        </Button>
      )}
    </div>
  );

  const imageContent = (
    <>
      <Image
        src={asset.src}
        alt={projectName}
        fill
        sizes={
          isList
            ? "(max-width: 768px) 100vw, 300px"
            : "(max-width: 768px) 100vw, 380px"
        }
        className="object-cover transition-transform duration-700 group-hover:scale-[1.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    </>
  );

  return (
    <article
      style={{ animationDelay: `${index * 60}ms` }}
      className={cn(
        "group flex h-full w-full overflow-hidden rounded-none border border-line bg-white transition-all duration-300 animate-card-in hover:-translate-y-1.5 hover:border-transparent hover:shadow-[0_22px_50px_rgba(20,17,13,0.14)]",
        isList ? "flex-col md:flex-row" : "flex-col",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-stone",
          isList
            ? "aspect-[16/10] md:aspect-auto md:w-[300px] md:min-h-[210px] md:shrink-0"
            : "aspect-[4/3]",
        )}
      >
        <StatusBadge
          status={project.st}
          kind="project"
          appearance="solid"
          labelOverride={badgeLabel}
          className="pointer-events-none absolute start-[14px] top-[12px] z-10 min-w-[100px] justify-center"
        />
        <span className="pointer-events-none absolute end-[14px] top-[12px] z-10 inline-flex h-[31px] min-w-[100px] items-center justify-center rounded-none bg-white/95 px-[14px] text-[13.5px] font-light leading-none text-ink">
          {categoryLabel}
        </span>

        {/* Like & Share Icon Actions */}
        <div
          className={cn(
            "absolute bottom-3 end-3 z-20 flex gap-1.5 transition-all duration-300",
            isSaved
              ? "opacity-100 translate-y-0"
              : "opacity-100 md:translate-y-1.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-within:translate-y-0 md:focus-within:opacity-100",
          )}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSaveProject(project.id);
            }}
            aria-label={tListings("card.save")}
            aria-pressed={isSaved}
            className={cn(
              "inline-flex size-10 items-center justify-center rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer",
              isSaved
                ? "bg-accent text-white"
                : "bg-white/95 text-ink hover:bg-ink hover:text-white",
            )}
          >
            <Heart
              className={cn("size-[17px]", isSaved && "fill-current")}
              strokeWidth={1.7}
            />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openShareProject(project.id);
            }}
            aria-label={tListings("card.share")}
            className="inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition-all duration-200 hover:scale-110 hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
          >
            <Share2 className="size-[17px]" strokeWidth={1.7} />
          </button>
        </div>

        {project.hasDetailPage ? (
          <Link
            href={`/projects/${project.id}`}
            aria-label={projectName}
            className="relative block size-full"
          >
            {imageContent}
          </Link>
        ) : (
          <Link
            href={`/projects/${project.id}`}
            aria-label={projectName}
            className="relative block size-full"
          >
            {imageContent}
          </Link>
        )}
      </div>

      {isList ? (
        <div className="flex flex-1 flex-col flex-wrap justify-between gap-4 p-5.5 md:flex-row md:items-center md:gap-7 md:px-6.5 md:py-5.5">
          <div className="flex min-w-[240px] flex-1 flex-col gap-2 text-start">
            <h3 className="text-[19px] font-medium leading-snug text-ink">
              {project.hasDetailPage ? (
                <Link
                  href={`/projects/${project.id}`}
                  className="transition-colors hover:text-accent"
                >
                  {projectName}
                </Link>
              ) : (
                projectName
              )}
            </h3>
            <div className="flex items-center gap-1.5 text-[13px] text-mute">
              <MapPin className="size-3.5 shrink-0" />
              <span>{locationText}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink2">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-4 shrink-0" />
                <span>{kindLabel}</span>
              </span>
              <span>{deliveryLabel}</span>
            </div>
            {availabilitySection}
          </div>
          <div className="flex w-full shrink-0 flex-col items-start gap-2.5 md:w-[220px]">
            {priceSection}
            {actionSection}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-2 p-4.5 text-start">
          <h3 className="text-[19px] font-medium leading-snug text-ink">
            {project.hasDetailPage ? (
              <Link
                href={`/projects/${project.id}`}
                className="transition-colors hover:text-accent"
              >
                {projectName}
              </Link>
            ) : (
              projectName
            )}
          </h3>
          <div className="flex items-center gap-1.5 text-[13px] text-mute">
            <MapPin className="size-3.5 shrink-0" />
            <span>{locationText}</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink2">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4 shrink-0" />
              <span>{kindLabel}</span>
            </span>
            <span>{deliveryLabel}</span>
          </div>
          {availabilitySection}
          {priceSection}
          {actionSection}
        </div>
      )}
    </article>
  );
}
