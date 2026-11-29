"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface SocialNetworkItem {
  id: "linkedin" | "instagram" | "x" | "youtube";
  label: string;
  iconSrc: string;
  width: number;
  height: number;
}

export const SOCIAL_NETWORKS: readonly SocialNetworkItem[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    iconSrc: "/icons/social-linkedin.svg",
    width: 20,
    height: 20,
  },
  {
    id: "instagram",
    label: "Instagram",
    iconSrc: "/icons/social-instagram.svg",
    width: 17,
    height: 17,
  },
  {
    id: "x",
    label: "X",
    iconSrc: "/icons/social-x.svg",
    width: 20,
    height: 20,
  },
  {
    id: "youtube",
    label: "YouTube",
    iconSrc: "/icons/social-youtube.svg",
    width: 20,
    height: 20,
  },
] as const;

export interface SocialLinksProps {
  className?: string;
  buttonClassName?: string;
}

/**
 * Reusable circular social media action buttons backed by downloaded Figma SVG icons.
 */
export function SocialLinks({ className, buttonClassName }: SocialLinksProps) {
  const tCommon = useTranslations("Common");

  const handleClick = () => {
    toast(tCommon("toasts.accountSoon"));
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-[19px]", className)}>
      {SOCIAL_NETWORKS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={handleClick}
          aria-label={item.label}
          title={item.label}
          className={cn(
            "inline-flex size-[45px] items-center justify-center rounded-full border border-[#faf1e6]/40 bg-transparent text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white/10 cursor-pointer",
            buttonClassName,
          )}
        >
          <Image
            src={item.iconSrc}
            alt=""
            width={item.width}
            height={item.height}
            aria-hidden="true"
            className="shrink-0"
          />
        </button>
      ))}
    </div>
  );
}
