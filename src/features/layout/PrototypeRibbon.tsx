import { useTranslations } from "next-intl";

export function PrototypeRibbon() {
  const t = useTranslations("Ribbon");

  return (
    <div className="bg-[var(--warnbg)] text-[var(--warn)] text-xs text-center py-1.5 px-4">
      {t("prototypeNotice")}
    </div>
  );
}
