"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useAppState } from "@/features/app-state/AppStateProvider";
import { getProjectBySlug, getUnitById } from "@/lib/data/repository";
import type { Project, Unit } from "@/lib/data/types";
import {
  createBookingContactSchema,
  createBookingTermsSchema,
  createOtpSchema,
  createVisitSchema,
  type BookingContactFormValues,
  type BookingTermsFormValues,
  type OtpFormValues,
  type VisitFormValues,
} from "@/lib/schemas/booking";
import { cn } from "@/lib/utils";
import { BookingContactForm } from "./BookingContactForm";
import { BookingUnitSummary } from "./BookingUnitSummary";

type BookingStep = 1 | 2 | 3 | 4;

/**
 * Multi-step unit reservation & visit request modal dialog.
 */
export function BookingModal() {
  const tBooking = useTranslations("Booking");
  const tCommon = useTranslations("Common");
  const { bookingModal, unitStatusOverrides, closeAllModals } = useAppState();

  const unit = React.useMemo(
    () =>
      bookingModal
        ? getUnitById(bookingModal.unitId, unitStatusOverrides)
        : undefined,
    [bookingModal, unitStatusOverrides],
  );

  const project = React.useMemo(
    () => (unit ? getProjectBySlug(unit.p) : undefined),
    [unit],
  );

  const isVisit = Boolean(bookingModal?.isVisit);

  return (
    <Dialog
      open={Boolean(bookingModal && unit)}
      onOpenChange={(open) => {
        if (!open) closeAllModals();
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>
            {isVisit
              ? tBooking("visitTitle")
              : `${tBooking("bookUnitTitle")} ${unit?.id ?? ""}`}
          </DialogTitle>
        </DialogHeader>

        {bookingModal && unit && (
          <BookingModalBody
            key={`${bookingModal.unitId}:${bookingModal.isVisit}`}
            unit={unit}
            project={project}
            isVisit={isVisit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BookingModalBody({
  unit,
  project,
  isVisit,
}: {
  unit: Unit;
  project: Project | undefined;
  isVisit: boolean;
}) {
  const tBooking = useTranslations("Booking");
  const tVal = useTranslations("Validation");
  const { user, signIn, bookUnit, closeAllModals } = useAppState();

  const [step, setStep] = React.useState<BookingStep>(
    isVisit ? 1 : user ? 3 : 1,
  );
  const [visitSubmitted, setVisitSubmitted] = React.useState(false);
  const [pendingMobile, setPendingMobile] = React.useState("");
  const [bookingRef, setBookingRef] = React.useState("");

  const visitSchema = React.useMemo(
    () => createVisitSchema((key) => tVal(key)),
    [tVal],
  );
  const contactSchema = React.useMemo(
    () => createBookingContactSchema((key) => tVal(key)),
    [tVal],
  );
  const otpSchema = React.useMemo(
    () => createOtpSchema((key) => tVal(key)),
    [tVal],
  );
  const termsSchema = React.useMemo(
    () => createBookingTermsSchema((key) => tVal(key)),
    [tVal],
  );

  const visitForm = useForm<VisitFormValues>({
    resolver: zodResolver(visitSchema),
    defaultValues: { fullName: "", mobile: "" },
  });

  const contactForm = useForm<BookingContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { fullName: "", mobile: "" },
  });

  const otpForm = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const termsForm = useForm<BookingTermsFormValues>({
    resolver: zodResolver(termsSchema),
    defaultValues: { accepted: false as unknown as true },
  });

  const handleContactSubmit = (values: BookingContactFormValues) => {
    setPendingMobile(values.mobile.trim());
    otpForm.reset({ otp: "" });
    setStep(2);
  };

  const handleOtpSubmit = () => {
    if (pendingMobile) signIn(pendingMobile);
    setStep(3);
  };

  const handleTermsSubmit = () => {
    setBookingRef(bookUnit(unit.id));
    setStep(4);
  };

  return (
    <div className="flex flex-col gap-3.5 p-5.5">
      {isVisit ? (
        visitSubmitted ? (
          <div className="flex flex-col gap-4" aria-live="polite">
            <div className="rounded-none bg-okbg p-4 text-sm text-ok animate-pop">
              {tBooking("visitSuccess")}
            </div>
            <Button type="button" onClick={closeAllModals}>
              {tBooking("close")}
            </Button>
          </div>
        ) : (
          <BookingContactForm
            form={visitForm}
            onSubmit={() => setVisitSubmitted(true)}
            submitLabel={tBooking("sendRequest")}
            unit={unit}
            project={project}
          />
        )
      ) : (
        <>
          <div className="flex gap-1.5" aria-hidden="true">
            {([1, 2, 3, 4] as const).map((i) => (
              <span
                key={i}
                className={cn(
                  "h-[3px] flex-1 rounded-none transition-colors duration-300",
                  i <= step ? "bg-accent" : "bg-stone",
                )}
              />
            ))}
          </div>

          {step === 1 && (
            <BookingContactForm
              form={contactForm}
              onSubmit={handleContactSubmit}
              submitLabel={tBooking("continue")}
              unit={unit}
              project={project}
            />
          )}

          {step === 2 && (
            <Form {...otpForm}>
              <form
                noValidate
                onSubmit={otpForm.handleSubmit(handleOtpSubmit)}
                className="flex flex-col gap-3.5"
              >
                <p className="text-sm text-ink2">{tBooking("otpInstruction")}</p>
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
                  {tBooking("verify")}
                </Button>
              </form>
            </Form>
          )}

          {step === 3 && (
            <Form {...termsForm}>
              <form
                noValidate
                onSubmit={termsForm.handleSubmit(handleTermsSubmit)}
                className="flex flex-col gap-3.5"
              >
                <BookingUnitSummary unit={unit} project={project} />
                <div className="flex flex-col gap-1.5 rounded-none border border-line bg-white px-4 py-3.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink2">{tBooking("bookingFeeLabel")}</span>
                    <b className="font-semibold text-ink">
                      {tBooking("bookingFeePlaceholder")}
                    </b>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-ink2">{tBooking("holdPeriodLabel")}</span>
                    <b className="font-semibold text-ink">
                      {tBooking("holdPeriodPlaceholder")}
                    </b>
                  </div>
                </div>

                <FormField
                  control={termsForm.control}
                  name="accepted"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-start gap-2.5 pt-1">
                        <FormControl>
                          <Checkbox
                            checked={Boolean(field.value)}
                            onCheckedChange={(checked) =>
                              field.onChange(checked === true)
                            }
                            className="mt-0.5"
                          />
                        </FormControl>
                        <FormLabel className="cursor-pointer text-[13px] font-normal leading-relaxed text-ink2">
                          {tBooking("acceptTerms")}
                        </FormLabel>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full">
                  {tBooking("payDemo")}
                </Button>

                <small className="text-xs text-mute">
                  {tBooking("noRealPayment")}
                </small>
              </form>
            </Form>
          )}

          {step === 4 && (
            <div className="flex flex-col gap-4" aria-live="polite">
              <div className="flex flex-col gap-1 rounded-none bg-okbg p-4 text-sm text-ok animate-pop">
                <b className="font-semibold">{tBooking("successHeading")}</b>
                <div>
                  {tBooking("bookingRefLabel")}:{" "}
                  <span dir="ltr" className="font-semibold">
                    {bookingRef}
                  </span>
                </div>
                <p className="m-0">{tBooking("advisorFollowup")}</p>
              </div>
              <BookingUnitSummary unit={unit} project={project} />
              <Button type="button" onClick={closeAllModals}>
                {tBooking("close")}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
