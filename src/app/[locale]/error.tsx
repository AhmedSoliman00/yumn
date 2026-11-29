"use client";

import * as React from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const tCommon = useTranslations("Common");

  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-[70vh] bg-sand py-20">
      <div className="wrap">
        <div className="mx-auto max-w-xl rounded-[var(--r)] border border-line bg-white p-8 text-center shadow-xs md:p-12">
          <div className="kicker">{tCommon("errors.errorKicker")}</div>
          <h1 className="mt-3 text-[clamp(26px,3vw,36px)] font-medium text-ink">
            {tCommon("errors.errorTitle")}
          </h1>
          <p className="mt-3 text-sm text-ink2">
            {tCommon("errors.errorDescription")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={reset}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>{tCommon("errors.retry")}</span>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">
                <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
                <span>{tCommon("errors.backHome")}</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
