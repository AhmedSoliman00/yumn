"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { cn } from "@/lib/utils";
import {
  createNewsletterSchema,
  type NewsletterFormValues,
} from "@/lib/schemas/newsletter";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

interface FooterLinkItem {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  iconSrc?: string;
  dir?: "ltr" | "rtl";
}

function FooterColumn({
  heading,
  items,
}: {
  heading: string;
  items: FooterLinkItem[];
}) {
  const itemClass =
    "inline-flex items-center gap-4 text-[11px] font-normal leading-[16.5px] text-[#bababa] transition-colors hover:text-white text-start";

  return (
    <div className="flex flex-col gap-[15px]">
      <h3 className="pb-2 text-[12px] font-normal leading-[21px] text-white">
        {heading}
      </h3>
      {items.map((item) => {
        const content = (
          <>
            {item.iconSrc && (
              <Image
                src={item.iconSrc}
                alt=""
                width={15}
                height={15}
                aria-hidden="true"
                className="shrink-0"
              />
            )}
            <span dir={item.dir}>{item.label}</span>
          </>
        );

        if (item.href) {
          if (item.href.startsWith("tel:") || item.href.startsWith("mailto:")) {
            return (
              <a key={item.id} href={item.href} className={itemClass}>
                {content}
              </a>
            );
          }
          return (
            <Link key={item.id} href={item.href} className={itemClass}>
              {content}
            </Link>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className={cn(itemClass, "cursor-pointer")}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

export interface SiteFooterProps {
  className?: string;
}

/**
 * Reusable dark global footer matching the Yumn investment Figma footer layout.
 */
export function SiteFooter({ className }: SiteFooterProps) {
  const tFooter = useTranslations("Footer");
  const tNewsletter = useTranslations("Newsletter");
  const tVal = useTranslations("Validation");
  const tCommon = useTranslations("Common");
  const tHeader = useTranslations("Header");
  const { openRegister, openCallback, saleelTheme } = useAppState();

  const [subscribed, setSubscribed] = React.useState(false);

  const schema = React.useMemo(
    () => createNewsletterSchema((key) => tVal(key)),
    [tVal],
  );

  const form = useForm<NewsletterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = () => {
    setSubscribed(true);
    form.reset();
  };

  const handleComingSoon = () => {
    toast(tCommon("toasts.nextStageSoon"));
  };

  const discoverItems: FooterLinkItem[] = [
    { id: "about", label: tFooter("aboutYumn"), href: "/about" },
    { id: "projects", label: tFooter("projects"), href: "/projects" },
    { id: "units", label: tFooter("units"), href: "/units" },
    { id: "news", label: tFooter("news"), href: "/news" },
  ];

  const buildItems: FooterLinkItem[] = [
    { id: "partner", label: tFooter("partnerWithUs"), href: "/partnership" },
    { id: "contact", label: tFooter("contact"), href: "/contact" },
    {
      id: "register",
      label: tFooter("registerInterest"),
      onClick: () => openRegister(),
    },
    {
      id: "visit",
      label: tFooter("requestVisit"),
      onClick: () => openCallback(),
    },
  ];

  const stayInTouchItems: FooterLinkItem[] = [
    {
      id: "phone",
      label: tFooter("officePhone"),
      href: "tel:+966112000000",
      iconSrc: "/icons/footer-phone.svg",
      dir: "ltr",
    },
    {
      id: "email",
      label: tFooter("email"),
      href: "mailto:info@yumn.sa",
      iconSrc: "/icons/footer-mail.svg",
      dir: "ltr",
    },
    {
      id: "follow",
      label: tFooter("followYumn"),
      onClick: handleComingSoon,
      iconSrc: "/icons/footer-news.svg",
    },
  ];

  const legalItems: readonly { id: string; label: string; href?: string }[] = [
    { id: "privacy", label: tFooter("legal.privacy"), href: "/privacy" },
    { id: "terms", label: tFooter("legal.terms") },
    { id: "cookies", label: tFooter("legal.cookies") },
    { id: "licenses", label: tFooter("legal.licenses") },
  ];

  return (
    <footer
      className={cn(
        "bg-[#090c0b] pt-16 pb-[29px] text-[#bababa]",
        saleelTheme && "max-md:pb-24",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1252px] px-6">
        {/* Top 4-column grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-[55px]">
          <div className="flex flex-col items-start gap-[22px]">
            <Link href="/" aria-label={tHeader("brandAlt")} className="inline-flex w-fit">
              <Image
                src={ASSETS.logo_yumn_white.src}
                alt={tHeader("brandAlt")}
                width={ASSETS.logo_yumn_white.width}
                height={ASSETS.logo_yumn_white.height}
                className="h-[58px] w-auto object-contain object-left rtl:object-right"
              />
            </Link>
            <p className="m-0 max-w-[430px] text-[13px] font-light leading-[20px] text-[#bababa]">
              {tFooter("tagline")}
            </p>
          </div>

          <FooterColumn
            heading={tFooter("exploreHeading")}
            items={discoverItems}
          />
          <FooterColumn
            heading={tFooter("companyHeading")}
            items={buildItems}
          />
          <FooterColumn
            heading={tFooter("contactHeading")}
            items={stayInTouchItems}
          />
        </div>

        {/* Middle Newsletter & Social Row */}
        <div className="mt-12 flex flex-col justify-between gap-8 border-t border-[#30302c] pt-8 pb-9 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-9">
            <div>
              <h3 className="text-[15px] font-medium leading-[27px] text-white">
                {tNewsletter("heading")}
              </h3>
              <p className="mt-1 max-w-[590px] text-[13px] font-normal leading-[24.7px] text-[#bababa]">
                {tNewsletter("description")}
              </p>
            </div>

            <SocialLinks />
          </div>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
              className="flex w-full flex-col gap-2 sm:flex-row sm:items-start lg:max-w-[590px]"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="flex-1 min-w-0">
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        dir="ltr"
                        autoComplete="email"
                        placeholder={tNewsletter("emailPlaceholder")}
                        aria-label={tNewsletter("emailAria")}
                        onChange={(e) => {
                          if (subscribed) setSubscribed(false);
                          field.onChange(e);
                        }}
                        className="h-auto min-h-[42px] rounded-none border-[0.8px] border-[#484842] bg-transparent px-[17px] py-2 text-[13px] leading-[2] text-white placeholder:leading-[2] placeholder:text-[#999] hover:border-white/60 focus-visible:border-white focus-visible:ring-0 rtl:text-right ltr:text-left"
                      />
                    </FormControl>
                    <div aria-live="polite" className="min-h-[18px]">
                      <FormMessage className="text-[#ffb4a9]" />
                      {subscribed && !form.formState.errors.email && (
                        <p className="text-[13px] text-[#b9e4c4]">
                          {tNewsletter("success")}
                        </p>
                      )}
                    </div>
                  </FormItem>
                )}
              />

              <button
                type="submit"
                className="inline-flex h-[41px] min-h-[41px] min-w-[98px] shrink-0 items-center justify-center border-[0.8px] border-white bg-white px-[26px] text-[13px] font-normal leading-[22.1px] text-black transition-colors hover:bg-neutral-200 cursor-pointer"
              >
                {tNewsletter("subscribe")}
              </button>
            </form>
          </Form>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-[#30302c]/70 pt-6 sm:flex-row sm:items-center">
          <span className="text-[13px] font-light leading-[20px] text-white">
            {tFooter("copyright")}
          </span>

          <div className="flex flex-wrap items-center gap-[23px]">
            {legalItems.map((item) =>
              item.href ? (
                <Link
                  key={item.id}
                  href={item.href}
                  className="inline-flex min-h-[28px] items-center py-1 text-[11px] font-normal leading-[16px] text-[#bababa] transition-colors hover:text-white hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={handleComingSoon}
                  className="text-[10px] font-normal leading-[13.5px] text-[#bababa] transition-colors hover:text-white cursor-pointer"
                >
                  {item.label}
                </button>
              ),
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
