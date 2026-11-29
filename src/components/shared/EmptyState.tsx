import * as React from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-[var(--r)] border border-dashed border-mute px-6 py-14 text-center animate-pop",
        className,
      )}
    >
      <h3 className="text-lg font-medium text-ink">{title}</h3>
      {description && (
        <p className="max-w-[46ch] text-sm text-mute">{description}</p>
      )}
      {actions && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

