import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { ProjectStatus, UnitStatus } from "@/lib/data/types";

const UNIT_SOFT_VARIANT: Record<UnitStatus, "ok" | "warn" | "off"> = {
  available: "ok",
  reserved: "warn",
  sold: "off",
};

const UNIT_SOLID_VARIANT: Record<
  UnitStatus,
  "solidOk" | "solidWarn" | "solidOff"
> = {
  available: "solidOk",
  reserved: "solidWarn",
  sold: "solidOff",
};

const PROJECT_VARIANT: Record<
  ProjectStatus,
  "ok" | "warn" | "off" | "secondary"
> = {
  selling: "ok",
  soon: "warn",
  soldout: "off",
  delivered: "secondary",
};

const PROJECT_SOLID_VARIANT: Record<
  ProjectStatus,
  "solidOk" | "solidWarn" | "solidOff" | "solidNeutral"
> = {
  selling: "solidOk",
  soon: "solidWarn",
  soldout: "solidOff",
  delivered: "solidNeutral",
};

export interface StatusBadgeProps {
  status: UnitStatus | ProjectStatus;
  kind?: "unit" | "project";
  appearance?: "soft" | "solid";
  labelOverride?: string;
  className?: string;
}

/**
 * Reusable localized status badge wrapping shadcn/ui Badge for unit and project states.
 */
export function StatusBadge({
  status,
  kind = "unit",
  appearance = "solid",
  labelOverride,
  className,
}: StatusBadgeProps) {
  const tCommon = useTranslations("Common");

  if (kind === "project") {
    const projectStatus = status as ProjectStatus;
    const variant =
      appearance === "solid"
        ? PROJECT_SOLID_VARIANT[projectStatus]
        : PROJECT_VARIANT[projectStatus];
    return (
      <Badge variant={variant} className={className}>
        {labelOverride ?? tCommon(`projectStatuses.${projectStatus}`)}
      </Badge>
    );
  }

  const unitStatus = status as UnitStatus;
  const variant =
    appearance === "solid"
      ? UNIT_SOLID_VARIANT[unitStatus]
      : UNIT_SOFT_VARIANT[unitStatus];

  return (
    <Badge variant={variant} className={className}>
      {labelOverride ?? tCommon(`unitStatuses.${unitStatus}`)}
    </Badge>
  );
}
