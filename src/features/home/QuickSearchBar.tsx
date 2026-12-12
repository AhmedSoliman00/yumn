"use client";

import * as React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { getProjects } from "@/lib/data/repository";
import type { ProjectStatus, UnitType } from "@/lib/data/types";
import { localized } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const UNIT_TYPES: readonly UnitType[] = ["apartment", "serviced", "office"];
const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "selling",
  "soon",
  "delivered",
  "soldout",
];

/**
 * Floating Home search bar matching the Figma desktop & mobile search panel.
 */
export function QuickSearchBar() {
  const t = useTranslations("Home.quickSearch");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();

  const [project, setProject] = React.useState<string>("all");
  const [status, setStatus] = React.useState<"all" | ProjectStatus>("all");
  const [unitType, setUnitType] = React.useState<"all" | UnitType>("all");
  const [city, setCity] = React.useState<"all" | "riyadh">("all");

  const projects = React.useMemo(() => getProjects(), []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (project !== "all") params.set("proj", project);
    if (unitType !== "all") params.set("type", unitType);
    if (city !== "all") params.set("city", city);
    if (status !== "all") params.set("status", status);
    params.set("view", "grid");

    const goToProjects = unitType === "all" && status !== "all";
    const targetPath = goToProjects ? "/projects" : "/units";
    router.push(`${targetPath}?${params.toString()}`);
  };

  return (
    <div className="relative z-20 mx-auto -mt-10 w-full max-w-[1252px] px-5 sm:-mt-16 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 items-end gap-4 bg-white p-5 shadow-[0px_5px_14.3px_0px_rgba(0,0,0,0.07)] sm:p-7 lg:grid-cols-[repeat(4,1fr)_auto] lg:gap-6 lg:px-9 lg:py-7"
      >
        <div className="flex min-w-0 flex-col gap-[7px]">
          <label
            htmlFor="qs-project"
            className="text-[14px] font-normal leading-[22px] text-[#858582]"
          >
            {t("project")}
          </label>
          <Select value={project} onValueChange={setProject}>
            <SelectTrigger
              id="qs-project"
              aria-label={t("project")}
              className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] focus-visible:border-black focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allProjects")}</SelectItem>
              {projects.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {localized(item, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-[7px]">
          <label
            htmlFor="qs-status"
            className="text-[14px] font-normal leading-[22px] text-[#858582]"
          >
            {t("projectStatus")}
          </label>
          <Select
            value={status}
            onValueChange={(val) => setStatus(val as "all" | ProjectStatus)}
          >
            <SelectTrigger
              id="qs-status"
              aria-label={t("projectStatus")}
              className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] focus-visible:border-black focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allStatuses")}</SelectItem>
              {PROJECT_STATUSES.map((st) => (
                <SelectItem key={st} value={st}>
                  {tCommon(`projectStatuses.${st}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-[7px]">
          <label
            htmlFor="qs-type"
            className="text-[14px] font-normal leading-[22px] text-[#858582]"
          >
            {t("unitType")}
          </label>
          <Select
            value={unitType}
            onValueChange={(val) => setUnitType(val as "all" | UnitType)}
          >
            <SelectTrigger
              id="qs-type"
              aria-label={t("unitType")}
              className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] focus-visible:border-black focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allUnitTypes")}</SelectItem>
              {UNIT_TYPES.map((ut) => (
                <SelectItem key={ut} value={ut}>
                  {tCommon(`unitTypes.${ut}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-[7px]">
          <label
            htmlFor="qs-city"
            className="text-[14px] font-normal leading-[22px] text-[#858582]"
          >
            {t("city")}
          </label>
          <Select
            value={city}
            onValueChange={(val) => setCity(val as "all" | "riyadh")}
          >
            <SelectTrigger
              id="qs-city"
              aria-label={t("city")}
              className="h-[48px] min-h-[48px] rounded-none border-[#e4e5e2] bg-white px-4 text-[13px] font-light text-[#242725] focus-visible:border-black focus-visible:ring-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allCities")}</SelectItem>
              <SelectItem value="riyadh">{tCommon("cities.riyadh")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <button
          type="submit"
          className="col-span-2 inline-flex h-[48px] items-center justify-center gap-3 bg-black px-6 text-[13px] font-light text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.16)] active:scale-[0.98] lg:col-span-1 lg:h-[48px] lg:min-w-[168px] cursor-pointer"
        >
          <Image
            src="/icons/search.svg"
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className="shrink-0 brightness-0 invert"
          />
          <span>{t("searchCta")}</span>
        </button>
      </form>
    </div>
  );
}
