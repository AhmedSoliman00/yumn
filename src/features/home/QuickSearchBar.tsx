"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { DISTRICTS } from "@/lib/data/projects";
import type {
  DistrictId,
  ProjectCategory,
  ProjectCategoryStrict,
} from "@/lib/data/types";
import type { BedFilter } from "@/lib/schemas/filters";
import { localized } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";

const STRICT_CATEGORIES: ProjectCategoryStrict[] = [
  "residential",
  "commercial",
  "hospitality",
  "mixed",
];

const BEDROOM_OPTIONS: { value: BedFilter; labelKey?: string; label?: string }[] = [
  { value: "any", labelKey: "anyBedrooms" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4+" },
];

export function QuickSearchBar() {
  const t = useTranslations("Home.quickSearch");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();

  const [category, setCategory] = React.useState<ProjectCategory>("all");
  const [district, setDistrict] = React.useState<"all" | DistrictId>("all");
  const [bedrooms, setBedrooms] = React.useState<BedFilter>("any");

  const districts = React.useMemo(() => Object.values(DISTRICTS), []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category !== "all") params.set("cat", category);
    if (district !== "all") params.set("dist", district);
    if (bedrooms !== "any") params.set("beds", bedrooms);
    params.set("view", "grid");
    router.push(`/units?${params.toString()}`);
  };

  return (
    <div className="-mt-14 relative z-10 max-w-[1240px] mx-auto px-6">
      <RevealOnScroll>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-end gap-3.5 rounded-[var(--r)] bg-white p-5 shadow-[0_20px_60px_rgba(20,17,13,0.14)] md:grid-cols-[repeat(3,1fr)_auto]"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="qs-cat" className="text-xs font-medium text-mute">
              {t("category")}
            </label>
            <Select
              value={category}
              onValueChange={(val) => setCategory(val as ProjectCategory)}
            >
              <SelectTrigger id="qs-cat" aria-label={t("category")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allCategories")}</SelectItem>
                {STRICT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {tCommon(`categories.${cat}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="qs-dist" className="text-xs font-medium text-mute">
              {t("district")}
            </label>
            <Select
              value={district}
              onValueChange={(val) => setDistrict(val as "all" | DistrictId)}
            >
              <SelectTrigger id="qs-dist" aria-label={t("district")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allDistricts")}</SelectItem>
                {districts.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {localized(item, locale)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="qs-beds" className="text-xs font-medium text-mute">
              {t("bedrooms")}
            </label>
            <Select
              value={bedrooms}
              onValueChange={(val) => setBedrooms(val as BedFilter)}
            >
              <SelectTrigger id="qs-beds" aria-label={t("bedrooms")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BEDROOM_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.labelKey ? t(opt.labelKey) : opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full md:w-auto">
            <Search className="size-[18px]" />
            <span>{t("showUnits")}</span>
          </Button>
        </form>
      </RevealOnScroll>
    </div>
  );
}
