import Image from "next/image";
import { cn } from "@/lib/utils";

export interface NewsAuthorBylineProps {
  authorName: string;
  authorRole?: string;
  avatarSrc?: string;
  size?: "sm" | "md";
  centered?: boolean;
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/[—–\-|]/g, " ").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "Y";
  if (words.length === 1) return words[0].slice(0, 1);
  return `${words[0].slice(0, 1)}${words[1].slice(0, 1)}`;
}

/**
 * Circular author avatar + author name and editorial role byline for News cards and detail view.
 */
export function NewsAuthorByline({
  authorName,
  authorRole,
  avatarSrc,
  size = "sm",
  centered = false,
  className,
}: NewsAuthorBylineProps) {
  const isMd = size === "md";
  const initials = getInitials(authorName);

  return (
    <div
      className={cn(
        "flex items-center gap-2.5",
        centered && "justify-center",
        className,
      )}
    >
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-[#1f3b34] font-medium text-white",
          isMd ? "size-10 text-[13px]" : "size-8 text-[11px]",
        )}
      >
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={authorName}
            fill
            sizes={isMd ? "40px" : "32px"}
            className="object-cover"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-1.5 text-start leading-snug">
        <span
          className={cn(
            "truncate font-medium text-ink",
            isMd ? "text-[13px]" : "text-[12px]",
          )}
        >
          {authorName}
        </span>
        {authorRole && (
          <span
            className={cn(
              "truncate text-[#777777]",
              isMd ? "text-[11.5px]" : "text-[10.5px]",
            )}
          >
            {authorRole}
          </span>
        )}
      </div>
    </div>
  );
}
