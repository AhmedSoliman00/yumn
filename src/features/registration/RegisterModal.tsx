"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { RegistrationForm } from "./RegistrationForm";

export function RegisterModal() {
  const tReg = useTranslations("Registration");
  const tCommon = useTranslations("Common");
  const { registerModal, closeAllModals } = useAppState();

  return (
    <Dialog
      open={Boolean(registerModal)}
      onOpenChange={(open) => {
        if (!open) closeAllModals();
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>{tReg("title")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3.5 p-5.5">
          {registerModal?.unitId && (
            <p className="rounded-[var(--r)] border border-line bg-sand px-3 py-2 text-xs font-medium text-ink">
              {registerModal.unitId}
            </p>
          )}
          {registerModal?.interest === "brochure" && (
            <p className="text-sm text-ink2">{tReg("brochureIntro")}</p>
          )}
          <RegistrationForm
            defaultProjectId={registerModal?.projectId ?? ""}
            defaultInterest={registerModal?.interest || "interest"}
            variant="light"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
