import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export interface OutlineActionButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}

/**
 * Reusable sharp outline CTA button/link with unified hover lift & fill animation.
 */
export function OutlineActionButton({
  label,
  href,
  onClick,
  className,
}: OutlineActionButtonProps) {
  const classes = cn(
    "inline-flex h-[54px] items-center justify-center border border-[#777777] bg-white px-[26px] text-[15px] font-normal text-[#242725] transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)] active:scale-[0.98] cursor-pointer",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      <span>{label}</span>
    </button>
  );
}
