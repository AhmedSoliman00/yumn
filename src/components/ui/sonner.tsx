"use client";

import * as React from "react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

export function Toaster({ position = "bottom-center", ...props }: ToasterProps) {
  return (
    <SonnerToaster
      position={position}
      toastOptions={{
        classNames: {
          toast:
            "bg-ink text-white border border-dl rounded-[var(--r)] shadow-lg font-sans text-sm px-4 py-3",
          description: "text-stone text-xs",
          actionButton: "bg-accent text-white",
          cancelButton: "bg-sand text-ink",
        },
      }}
      {...props}
    />
  );
}

