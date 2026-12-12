"use client";

import * as React from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { cn } from "@/lib/utils";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { ScrollProgressBar } from "./ScrollProgressBar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PROJECT_CATEGORIES = [
  { key: "allProjects", href: "/projects" },
  { key: "residential", href: "/projects?cat=residential" },
  { key: "commercial", href: "/projects?cat=commercial" },
  { key: "hospitality", href: "/projects?cat=hospitality" },
  { key: "mixed", href: "/projects?cat=mixed" },
] as const;

export interface HeaderNavItem {
  id: string;
  labelKey:
    | "home"
    | "projects"
    | "units"
    | "aboutYumn"
    | "news"
    | "partnerWithUs"
    | "contact";
  href?: string;
  hasProjectDropdown?: boolean;
  comingSoon?: boolean;
}

export const DEFAULT_HEADER_NAV_ITEMS: readonly HeaderNavItem[] = [
  { id: "home", labelKey: "home", href: "/" },
  { id: "projects", labelKey: "projects", href: "/projects", hasProjectDropdown: true },
  // { id: "units", labelKey: "units", href: "/units" },
  { id: "aboutYumn", labelKey: "aboutYumn", href: "/about" },
  { id: "news", labelKey: "news", href: "/news" },
  { id: "partnerWithUs", labelKey: "partnerWithUs", href: "/partnership" },
  { id: "contact", labelKey: "contact", href: "/contact" },
] as const;

function LanguageSwitchButton({ className }: { className?: string }) {
  const t = useTranslations("Header");
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const handleSwitch = () => {
    const nextLocale = locale === "ar" ? "en" : "ar";
    const qs = searchParams.toString();
    const target = qs ? `${pathname}?${qs}` : pathname;
    router.replace(target, { locale: nextLocale });
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={t("switchLangAria")}
      className={cn(
        "inline-flex h-[44px] min-h-[44px] items-center justify-center rounded-none border border-[#5a5247] bg-transparent px-[14px] text-[13px] font-normal text-white transition-colors hover:border-white hover:bg-white/10 cursor-pointer",
        className,
      )}
    >
      <span>{t("switchLang")}</span>
    </button>
  );
}

export interface SiteHeaderProps {
  className?: string;
  navItems?: readonly HeaderNavItem[];
}

/**
 * Reusable sticky global navigation bar matching the Yumn Classic navbar design.
 */
export function SiteHeader({
  className,
  navItems = DEFAULT_HEADER_NAV_ITEMS,
}: SiteHeaderProps) {
  const t = useTranslations("Header");
  const tCommon = useTranslations("Common");
  const pathname = usePathname();
  const { user, openAuth, openRegister, saleelTheme } = useAppState();

  const [scrolled, setScrolled] = React.useState(false);
  const [openPath, setOpenPath] = React.useState<string | null>(null);
  const [mobileProjectsOpen, setMobileProjectsOpen] = React.useState(false);
  const mobileOpen = openPath === pathname;

  React.useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMobile = () => setOpenPath(null);

  const handleComingSoon = () => {
    closeMobile();
    toast(tCommon("toasts.nextStageSoon"));
  };

  const handleOpenRegister = () => {
    closeMobile();
    openRegister();
  };

  const isRouteActive = (item: HeaderNavItem) => {
    if (!item.href) return false;
    if (item.href === "/") return pathname === "/";
    return pathname.startsWith(item.href);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "group relative inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap px-[10px] py-[12px] text-[13.5px] font-normal text-[#e9e3d8] transition-colors hover:text-white cursor-pointer",
      active && "text-white",
    );

  const navUnderlineClass = (active: boolean) =>
    cn(
      "pointer-events-none absolute inset-x-[14px] bottom-[8px] h-px bg-[var(--accent)] transition-transform duration-300",
      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-[var(--hdr)] text-white transition-[background-color,box-shadow] duration-300",
        saleelTheme && "bg-[var(--hdr)]",
        scrolled && "shadow-[0_6px_24px_rgba(0,0,0,0.18)]",
        className,
      )}
    >
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1252px] items-center justify-between gap-[18px] px-6">
        {/* Brand Logo (Start) */}
        <Link
          href="/"
          aria-label={t("brandAlt")}
          className="flex shrink-0 items-center transition-opacity hover:opacity-80"
        >
          <Image
            src={ASSETS.logo_yumn_white.src}
            alt={t("brandAlt")}
            width={ASSETS.logo_yumn_white.width}
            height={ASSETS.logo_yumn_white.height}
            priority
            className="h-[34px] w-auto object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label={t("navLabel")}
          className="hidden min-[1024px]:flex flex-1 items-center gap-1"
        >
          {navItems.map((item) => {
            const active = isRouteActive(item);

            if (item.hasProjectDropdown) {
              return (
                <DropdownMenu key={item.id}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className={navLinkClass(active)}>
                      <span>{t(item.labelKey)}</span>
                      <ChevronDown className="size-3.5 opacity-80 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                      <span aria-hidden="true" className={navUnderlineClass(active)} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-[220px]">
                    {PROJECT_CATEGORIES.map((cat) => (
                      <DropdownMenuItem key={cat.key} asChild>
                        <Link href={cat.href} className="w-full">
                          {t(cat.key)}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }

            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={navLinkClass(active)}
                >
                  <span>{t(item.labelKey)}</span>
                  <span aria-hidden="true" className={navUnderlineClass(active)} />
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={handleComingSoon}
                className={navLinkClass(false)}
              >
                <span>{t(item.labelKey)}</span>
                <span aria-hidden="true" className={navUnderlineClass(false)} />
              </button>
            );
          })}
        </nav>

        {/* Action Tools (End) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleOpenRegister}
            className="hidden min-[1024px]:inline-flex h-[44px] min-h-[44px] min-w-[132px] items-center justify-center whitespace-nowrap rounded-none bg-white px-4 text-[13px] font-medium text-[var(--ink)] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-accent hover:text-white active:scale-[0.98] cursor-pointer"
          >
            {t("registerInterest")}
          </button>

          <button
            type="button"
            onClick={openAuth}
            aria-label={user ? t("myAccount") : t("signIn")}
            className="hidden sm:inline-flex h-[44px] min-h-[44px] min-[1024px]:min-w-[132px] items-center justify-center gap-1.5 whitespace-nowrap rounded-none border border-[#5a5247] bg-transparent px-4 text-[13px] font-normal text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-white hover:bg-white/15 active:scale-[0.98] cursor-pointer"
          >
            <Image
              src="/icons/user.svg"
              alt=""
              width={18}
              height={18}
              aria-hidden="true"
              className="shrink-0"
            />
            <span className="hidden min-[1000px]:inline">
              {user ? t("myAccount") : t("signIn")}
            </span>
          </button>

          <React.Suspense
            fallback={
              <span
                aria-hidden="true"
                className="inline-flex h-[44px] min-h-[44px] min-w-[54px] rounded-none border border-[#5a5247]"
              />
            }
          >
            <LanguageSwitchButton />
          </React.Suspense>

          <button
            type="button"
            onClick={() =>
              setOpenPath((prev) => (prev === pathname ? null : pathname))
            }
            aria-label={t("menuAria")}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-white transition-colors hover:bg-white/10 min-[1024px]:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="size-6" aria-hidden="true" />
            ) : (
              <Menu className="size-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label={t("navLabel")}
          className="absolute inset-x-0 top-full z-40 flex flex-col gap-1 border-t border-white/15 bg-[var(--ink)] px-4 pb-4 pt-2 shadow-xl min-[1024px]:hidden animate-fade"
        >
          {navItems.map((item) => {
            const active = isRouteActive(item);

            if (item.hasProjectDropdown) {
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setMobileProjectsOpen((prev) => !prev)}
                    aria-expanded={mobileProjectsOpen}
                    className="flex min-h-[44px] w-full items-center justify-between py-2 text-start text-[15px] font-normal text-white cursor-pointer"
                  >
                    <span>{t(item.labelKey)}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-200",
                        mobileProjectsOpen && "rotate-180",
                      )}
                    />
                  </button>
                  {mobileProjectsOpen && (
                    <div className="flex flex-col ps-3 pb-1">
                      {PROJECT_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.key}
                          href={cat.href}
                          onClick={closeMobile}
                          className="flex min-h-[44px] items-center px-3 py-2 text-sm text-[#bababa] transition-colors hover:text-white"
                        >
                          {t(cat.key)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            if (item.href) {
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={closeMobile}
                  className={cn(
                    "flex min-h-[44px] items-center py-2 text-[15px] text-white/85 transition-colors hover:text-white",
                    active && "font-medium text-white underline decoration-[#477d69] decoration-2 underline-offset-8",
                  )}
                >
                  {t(item.labelKey)}
                </Link>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={handleComingSoon}
                className="flex min-h-[44px] w-full items-center py-2 text-start text-[15px] text-white/85 transition-colors hover:text-white cursor-pointer"
              >
                {t(item.labelKey)}
              </button>
            );
          })}

          <div className="mt-3 flex flex-col gap-2.5 border-t border-white/15 pt-4">
            <button
              type="button"
              onClick={() => {
                closeMobile();
                openAuth();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-white/80 bg-transparent px-4 text-sm text-white transition-colors hover:bg-white/10 sm:hidden cursor-pointer"
            >
              <span>{user ? t("myAccount") : t("signIn")}</span>
              <Image
                src="/icons/user.svg"
                alt=""
                width={24}
                height={24}
                aria-hidden="true"
                className="shrink-0"
              />
            </button>

            <button
              type="button"
              onClick={handleOpenRegister}
              className="flex min-h-[44px] w-full items-center justify-center border border-white bg-white px-4 text-sm font-normal text-black transition-colors hover:bg-neutral-200 cursor-pointer"
            >
              {t("registerInterest")}
            </button>
          </div>
        </nav>
      )}
      <ScrollProgressBar />
    </header>
  );
}
