import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const tCommon = await getTranslations("Common");

  return (
    <main className="min-h-[70vh] bg-sand py-20">
      <div className="wrap">
        <div className="mx-auto max-w-xl rounded-[var(--r)] border border-line bg-white p-8 text-center shadow-xs md:p-12">
          <div className="kicker">{tCommon("errors.notFoundKicker")}</div>
          <h1 className="mt-3 text-[clamp(26px,3vw,38px)] font-medium text-ink">
            {tCommon("errors.notFoundTitle")}
          </h1>
          <p className="mt-3 text-sm text-ink2">
            {tCommon("errors.notFoundDescription")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
                <span>{tCommon("errors.backHome")}</span>
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/projects">{tCommon("errors.browseProjects")}</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
