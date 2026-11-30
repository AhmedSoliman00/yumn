import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { AssetMeta } from "@/lib/data/assets";
import { cn } from "@/lib/utils";

export interface AboutEditorialSplitProps {
  eyebrow: string;
  title: React.ReactNode;
  paragraphs: readonly string[];
  ctaLabel: string;
  ctaHref: string;
  ctaVariant?: "primary" | "outline";
  image: AssetMeta;
  imageAlt: string;
  imagePosition?: "start" | "end";
  imageClassName?: string;
}

/**
 * Reusable alternating editorial split section with framed #f7e3ce image and CTA.
 */
export function AboutEditorialSplit({
  eyebrow,
  title,
  paragraphs,
  ctaLabel,
  ctaHref,
  ctaVariant = "primary",
  image,
  imageAlt,
  imagePosition = "end",
  imageClassName,
}: AboutEditorialSplitProps) {
  const isPrimary = ctaVariant === "primary";
  const imageFirstOnDesktop = imagePosition === "start";

  return (
    <section className="bg-white py-10 lg:py-[30px]">
      <div className="mx-auto grid w-full max-w-[1252px] grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-14">
        <div
          className={cn(
            "flex flex-col items-start lg:col-span-5",
            imageFirstOnDesktop ? "lg:order-2" : "lg:order-1",
          )}
        >
          <span className="text-[12px] font-normal leading-[21.6px] text-black">
            {eyebrow}
          </span>

          <h2 className="mt-5 text-[28px] font-medium leading-[1.55] tracking-[-0.02em] text-black sm:text-[36px] lg:leading-[63px]">
            {title}
          </h2>

          <div className="mt-6 flex max-w-[420px] flex-col gap-3 text-[15px] font-normal leading-[1.8] text-[#60605d] sm:text-[16px]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx} className="m-0">
                {paragraph}
              </p>
            ))}
          </div>

          <Link
            href={ctaHref}
            className={cn(
              "group mt-6 inline-flex min-h-[52px] items-center justify-center gap-3 border px-5 text-[14px] font-normal leading-[22px] transition-colors",
              isPrimary
                ? "border-[#242725] bg-black text-white hover:bg-neutral-900"
                : "min-w-[226px] border-[#242725] bg-white text-[#242725] hover:bg-[#242725] hover:text-white",
            )}
          >
            <span>{ctaLabel}</span>
            <Image
              src={
                isPrimary
                  ? "/icons/arrow-left-white.svg"
                  : "/icons/arrow-left-outline.svg"
              }
              alt=""
              width={18}
              height={18}
              aria-hidden="true"
              className={cn(
                "shrink-0 ltr:rotate-180",
                !isPrimary && "transition-[filter] group-hover:invert",
              )}
            />
          </Link>
        </div>

        <div
          className={cn(
            "lg:col-span-7",
            imageFirstOnDesktop ? "lg:order-1" : "lg:order-2",
          )}
        >
          <div className="relative h-[300px] w-full overflow-hidden border-[14px] border-[#f7e3ce] bg-stone sm:h-[400px] sm:border-[23px] lg:h-[480px]">
            <Image
              src={image.src}
              alt={imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 600px"
              className={cn("object-cover", imageClassName)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
