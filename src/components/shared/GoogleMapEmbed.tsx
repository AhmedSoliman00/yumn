import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GoogleMapEmbedProps {
  lat: number;
  lon: number;
  locale: string;
  title: string;
  openInMapsLabel: string;
  zoom?: number;
  frameClassName?: string;
  className?: string;
}

/**
 * Reusable responsive Google Maps iframe embed with a sharp "Open in Google Maps" action
 * (overlaid on `sm:` and placed cleanly below the frame on mobile).
 */
export function GoogleMapEmbed({
  lat,
  lon,
  locale,
  title,
  openInMapsLabel,
  zoom = 15,
  frameClassName = "aspect-square w-full min-h-[320px]",
  className,
}: GoogleMapEmbedProps) {
  const embedUrl = `https://maps.google.com/maps?q=${lat},${lon}&hl=${locale}&z=${zoom}&output=embed`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden border border-line bg-[#eef0ed]",
          frameClassName,
        )}
      >
        <iframe
          src={embedUrl}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0"
          allowFullScreen
        />
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex absolute bottom-4 end-4 z-10 min-h-[44px] items-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black shadow-md transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:bg-black hover:text-white"
        >
          <span>{openInMapsLabel}</span>
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-black bg-white px-4 py-2 text-[13px] font-medium text-black transition-colors hover:bg-black hover:text-white sm:hidden"
      >
        <span>{openInMapsLabel}</span>
        <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}
