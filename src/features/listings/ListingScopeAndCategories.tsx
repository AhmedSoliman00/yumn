"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type {
  ListingPurpose,
  ListingScope,
  ProjectCategory,
} from "@/lib/data/types";
import { cn } from "@/lib/utils";

const CATEGORIES: readonly ProjectCategory[] = [
  "all",
  "residential",
  "commercial",
  "hospitality",
  "mixed",
];

const PURPOSES: readonly ListingPurpose[] = ["all", "sale", "rent"];

export interface ListingScopeAndCategoriesProps {
  scope: ListingScope;
  activeCategory: ProjectCategory;
  activePurpose: ListingPurpose;
  projectsHref: string;
  unitsHref: string;
  onSelectCategory: (category: ProjectCategory) => void;
  onSelectPurpose: (purpose: ListingPurpose) => void;
  variant?: "pill" | "classic";
  className?: string;
}

/**
 * Reusable scope switcher (Projects / Units), category filter bar, and global offer-type filter.
 */
export function ListingScopeAndCategories({
  scope,
  activeCategory,
  activePurpose,
  projectsHref,
  unitsHref,
  onSelectCategory,
  onSelectPurpose,
  variant = "pill",
  className,
}: ListingScopeAndCategoriesProps) {
  const t = useTranslations("Listings");
  const tCommon = useTranslations("Common");
  const isUnits = scope === "units";

  if (variant === "classic") {
    return (
      <div
        className={cn(
          "flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between",
          className,
        )}
      >
        {/* Sector / Category Pills + Global Purpose Filter (Start) */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={t("categoriesAria")}
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCategory(category)}
                  className={cn(
                    "min-h-[48px] border-[0.8px] px-[23px] text-[13px] font-normal leading-[22.1px] transition-colors cursor-pointer",
                    active
                      ? "border-black bg-black text-white"
                      : "border-[#e0e2df] bg-white text-black hover:border-black",
                  )}
                >
                  {tCommon(`categories.${category}`)}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={t("purpose.ariaLabel")}
            className="flex flex-wrap gap-1.5 border-s border-[#e0e2df] ps-3"
          >
            {PURPOSES.map((purpose) => {
              const active = activePurpose === purpose;
              return (
                <button
                  key={purpose}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onSelectPurpose(
                      active && purpose !== "all" ? "all" : purpose,
                    )
                  }
                  className={cn(
                    "min-h-[48px] border-[0.8px] px-[18px] text-[13px] font-normal leading-[22.1px] transition-colors cursor-pointer",
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-[#e0e2df] bg-white text-black hover:border-black",
                  )}
                >
                  {t(`purpose.${purpose}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scope Toggle (End) */}
        <div
          role="group"
          aria-label={t("scope.ariaLabel")}
          className="flex w-full gap-3 sm:w-[324px] shrink-0"
        >
          <Link
            href={projectsHref}
            aria-current={!isUnits ? "page" : undefined}
            className={cn(
              "inline-flex h-[54px] flex-1 items-center justify-center border px-[22px] text-[14px] font-normal leading-[22px] transition-colors",
              !isUnits
                ? "border-black bg-black text-white"
                : "rounded-[4px] border-[#242725] bg-white text-[#242725] hover:bg-neutral-50",
            )}
          >
            {t("scope.projects")}
          </Link>
          <Link
            href={unitsHref}
            aria-current={isUnits ? "page" : undefined}
            className={cn(
              "inline-flex h-[54px] flex-1 items-center justify-center border px-[22px] text-[14px] font-normal leading-[22px] transition-colors",
              isUnits
                ? "border-black bg-black text-white"
                : "rounded-[4px] border-[#242725] bg-white text-[#242725] hover:bg-neutral-50",
            )}
          >
            {t("scope.units")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3.5",
        className,
      )}
    >
      <div
        role="group"
        aria-label={t("scope.ariaLabel")}
        className="inline-flex overflow-hidden rounded-[var(--r)] border border-ink"
      >
        <Link
          href={projectsHref}
          aria-current={!isUnits ? "page" : undefined}
          className={cn(
            "inline-flex min-h-[46px] items-center justify-center px-6 text-sm font-medium transition-colors",
            !isUnits ? "bg-ink text-white" : "bg-white text-ink hover:bg-sand",
          )}
        >
          {t("scope.projects")}
        </Link>
        <Link
          href={unitsHref}
          aria-current={isUnits ? "page" : undefined}
          className={cn(
            "inline-flex min-h-[46px] items-center justify-center border-s border-ink px-6 text-sm font-medium transition-colors",
            isUnits ? "bg-ink text-white" : "bg-white text-ink hover:bg-sand",
          )}
        >
          {t("scope.units")}
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label={t("categoriesAria")}
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectCategory(category)}
                className={cn(
                  "min-h-[44px] rounded-[24px] border px-[18px] text-sm transition-all duration-200 cursor-pointer",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink hover:-translate-y-px hover:border-accent hover:text-accent-d",
                )}
              >
                {tCommon(`categories.${category}`)}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label={t("purpose.ariaLabel")}
          className="flex flex-wrap gap-1.5 border-s border-line ps-3"
        >
          {PURPOSES.map((purpose) => {
            const active = activePurpose === purpose;
            return (
              <button
                key={purpose}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onSelectPurpose(
                    active && purpose !== "all" ? "all" : purpose,
                  )
                }
                className={cn(
                  "min-h-[44px] rounded-[24px] border px-[16px] text-sm transition-all duration-200 cursor-pointer",
                  active
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-white text-ink hover:-translate-y-px hover:border-accent hover:text-accent-d",
                )}
              >
                {t(`purpose.${purpose}`)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
