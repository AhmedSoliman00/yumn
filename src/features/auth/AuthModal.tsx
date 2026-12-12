"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { ASSETS } from "@/lib/data/assets";
import { getProjectBySlug, getUnitById } from "@/lib/data/repository";
import {
  createAuthMobileSchema,
  createOtpSchema,
  type AuthMobileFormValues,
  type OtpFormValues,
} from "@/lib/schemas/auth";
import { cn, localized } from "@/lib/utils";

type AuthStep = 1 | 2 | 3;

export function AuthModal() {
  const locale = useLocale();
  const tAuth = useTranslations("Auth");
  const tVal = useTranslations("Validation");
  const tCommon = useTranslations("Common");

  const {
    authOpen,
    user,
    signIn,
    signOut,
    bookings,
    savedUnitIds,
    savedProjectIds,
    unitStatusOverrides,
    closeAllModals,
  } = useAppState();

  const [step, setStep] = React.useState<AuthStep>(user ? 3 : 1);
  const [pendingMobile, setPendingMobile] = React.useState("");

  const mobileSchema = React.useMemo(
    () => createAuthMobileSchema((key) => tVal(key)),
    [tVal],
  );
  const otpSchema = React.useMemo(
    () => createOtpSchema((key) => tVal(key)),
    [tVal],
  );

  const mobileForm = useForm<AuthMobileFormValues>({
    resolver: zodResolver(mobileSchema),
    defaultValues: { mobile: "" },
  });

  const otpForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const resetAuthFlow = React.useCallback(() => {
    setStep(1);
    setPendingMobile("");
    mobileForm.reset({ mobile: "" });
    otpForm.reset({ otp: "" });
  }, [mobileForm, otpForm]);

  const activeStep: AuthStep = user ? 3 : step;

  const handleMobileSubmit = (values: AuthMobileFormValues) => {
    setPendingMobile(values.mobile.trim());
    otpForm.reset({ otp: "" });
    setStep(2);
  };

  const handleOtpSubmit = () => {
    signIn(pendingMobile);
    toast(tCommon("toasts.signedIn"));
    setStep(3);
  };

  const handleSignOut = () => {
    signOut();
    resetAuthFlow();
    closeAllModals();
  };

  const savedIds = React.useMemo(
    () => Object.keys(savedUnitIds).filter((id) => savedUnitIds[id]),
    [savedUnitIds],
  );

  const savedProjIds = React.useMemo(
    () => Object.keys(savedProjectIds).filter((id) => savedProjectIds[id]),
    [savedProjectIds],
  );

  const title =
    activeStep === 1
      ? tAuth("signInTitle")
      : activeStep === 2
        ? tAuth("otpTitle")
        : tAuth("accountTitle");

  return (
    <Dialog
      open={authOpen}
      onOpenChange={(open) => {
        if (!open) {
          resetAuthFlow();
          closeAllModals();
        }
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3.5 p-5.5">
          {activeStep === 1 && (
            <Form {...mobileForm}>
              <form
                noValidate
                onSubmit={mobileForm.handleSubmit(handleMobileSubmit)}
                className="flex flex-col gap-3.5"
              >
                <p className="text-sm text-ink2">{tAuth("signInSubtitle")}</p>

                <FormField
                  control={mobileForm.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tAuth("mobileLabel")}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          dir="ltr"
                          autoComplete="tel"
                          placeholder={tAuth("mobilePlaceholder")}
                          className="text-start"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full">
                  {tAuth("sendCode")}
                </Button>

                <small className="text-xs text-mute">
                  {tAuth("nafathNote")}
                </small>
              </form>
            </Form>
          )}

          {activeStep === 2 && (
            <Form {...otpForm}>
              <form
                noValidate
                onSubmit={otpForm.handleSubmit(handleOtpSubmit)}
                className="flex flex-col gap-3.5"
              >
                <p className="text-sm text-ink2">{tAuth("otpSubtitle")}</p>

                <FormField
                  control={otpForm.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          inputMode="numeric"
                          maxLength={4}
                          dir="ltr"
                          autoComplete="one-time-code"
                          className="text-center text-xl tracking-[0.6em]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full">
                  {tAuth("verify")}
                </Button>
              </form>
            </Form>
          )}

          {activeStep === 3 && user && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 rounded-[var(--r)] bg-sand px-4 py-3.5 text-sm">
                <span className="text-ink2">{tAuth("mobileDisplayLabel")}</span>
                <b dir="ltr" className="font-semibold text-ink">
                  {user.mobile}
                </b>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  {tAuth("myBookings")}
                </h4>
                {bookings.length === 0 ? (
                  <small className="text-xs text-mute">
                    {tAuth("noBookings")}
                  </small>
                ) : (
                  <div className="flex flex-col gap-2">
                    {bookings.map((booking) => {
                      const unit = getUnitById(booking.id, unitStatusOverrides);
                      if (!unit) return null;
                      const asset = ASSETS[unit.img];
                      const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
                      return (
                        <Link
                          key={booking.ref}
                          href={`/units/${unit.id}`}
                          onClick={closeAllModals}
                          className="flex items-center gap-3.5 rounded-none border border-line bg-white p-2.5 transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)]"
                        >
                          <div className="relative h-[64px] w-[84px] shrink-0 overflow-hidden rounded-none bg-white">
                            <Image
                              src={asset.src}
                              alt={unitName}
                              fill
                              sizes="84px"
                              className={cn(
                                unit.img === "plan"
                                  ? "object-contain p-1"
                                  : "object-cover",
                              )}
                            />
                          </div>
                          <span className="min-w-0 flex-1 text-start">
                            <b className="block truncate text-sm font-semibold text-ink">
                              {unitName}
                            </b>
                            <small dir="ltr" className="text-xs text-mute">
                              {booking.ref}
                            </small>
                          </span>
                          <Badge variant="warn">{tAuth("reservedTag")}</Badge>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  {tAuth("savedUnits")}
                </h4>
                {savedIds.length === 0 ? (
                  <small className="text-xs text-mute">
                    {tAuth("noSavedUnits")}
                  </small>
                ) : (
                  <div className="flex flex-col gap-2">
                    {savedIds.map((id) => {
                      const unit = getUnitById(id, unitStatusOverrides);
                      if (!unit) return null;
                      const asset = ASSETS[unit.img];
                      const unitName = `${tCommon(`unitTypes.${unit.type}`)} ${unit.id}`;
                      return (
                        <Link
                          key={unit.id}
                          href={`/units/${unit.id}`}
                          onClick={closeAllModals}
                          className="flex items-center gap-3.5 rounded-none border border-line bg-white p-2.5 transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)]"
                        >
                          <div className="relative h-[64px] w-[84px] shrink-0 overflow-hidden rounded-none bg-white">
                            <Image
                              src={asset.src}
                              alt={unitName}
                              fill
                              sizes="84px"
                              className={cn(
                                unit.img === "plan"
                                  ? "object-contain p-1"
                                  : "object-cover",
                              )}
                            />
                          </div>
                          <span className="min-w-0 flex-1 text-start">
                            <b className="block truncate text-sm font-semibold text-ink">
                              {unitName}
                            </b>
                            <small className="text-xs text-mute">
                              <CurrencyDisplay amount={unit.price} />
                            </small>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <h4 className="text-sm font-semibold text-ink">
                  {tAuth("savedProjects")}
                </h4>
                {savedProjIds.length === 0 ? (
                  <small className="text-xs text-mute">
                    {tAuth("noSavedProjects")}
                  </small>
                ) : (
                  <div className="flex flex-col gap-2">
                    {savedProjIds.map((id) => {
                      const project = getProjectBySlug(id, unitStatusOverrides);
                      if (!project) return null;
                      const asset = ASSETS[project.img];
                      const projectName = localized(project, locale);
                      return (
                        <Link
                          key={project.id}
                          href={`/projects/${project.slug}`}
                          onClick={closeAllModals}
                          className="flex items-center gap-3.5 rounded-none border border-line bg-white p-2.5 transition-all hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_14px_30px_rgba(0,0,0,0.1)]"
                        >
                          <div className="relative h-[64px] w-[84px] shrink-0 overflow-hidden rounded-none bg-white">
                            <Image
                              src={asset.src}
                              alt={projectName}
                              fill
                              sizes="84px"
                              className="object-cover"
                            />
                          </div>
                          <span className="min-w-0 flex-1 text-start">
                            <b className="block truncate text-sm font-semibold text-ink">
                              {projectName}
                            </b>
                            <small className="text-xs text-mute">
                              {tCommon(`districts.${project.d}`)}
                            </small>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={handleSignOut}
              >
                {tAuth("signOut")}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
