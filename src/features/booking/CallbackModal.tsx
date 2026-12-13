"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppState } from "@/features/app-state/AppStateProvider";
import { Link } from "@/i18n/navigation";
import { getProjects } from "@/lib/data/repository";
import {
  CALLBACK_TIME_SLOTS,
  createCallbackSchema,
  type CallbackFormValues,
  type CallbackTimeSlot,
} from "@/lib/schemas/callback";
import { localized } from "@/lib/utils";

const ANY_PROJECT_VALUE = "__any__";

export function CallbackModal() {
  const tCallback = useTranslations("Callback");
  const tCommon = useTranslations("Common");
  const { callbackOpen, closeAllModals } = useAppState();

  return (
    <Dialog
      open={callbackOpen}
      onOpenChange={(open) => {
        if (!open) closeAllModals();
      }}
    >
      <DialogContent closeLabel={tCommon("aria.close")}>
        <DialogHeader>
          <DialogTitle>{tCallback("title")}</DialogTitle>
          <DialogDescription>{tCallback("subtitle")}</DialogDescription>
        </DialogHeader>

        {callbackOpen && <CallbackModalBody />}
      </DialogContent>
    </Dialog>
  );
}

function CallbackModalBody() {
  const locale = useLocale();
  const tCallback = useTranslations("Callback");
  const tReg = useTranslations("Registration");
  const tVal = useTranslations("Validation");
  const { closeAllModals } = useAppState();

  const [submitted, setSubmitted] = React.useState<{
    name: string;
    date: string;
    timeSlot: CallbackTimeSlot;
  } | null>(null);

  const schema = React.useMemo(
    () => createCallbackSchema((key) => tVal(key)),
    [tVal],
  );

  const todayIso = React.useMemo(
    () => new Date().toISOString().split("T")[0],
    [],
  );

  const activeProjects = React.useMemo(
    () => getProjects().filter((p) => p.st === "selling" || p.st === "soon"),
    [],
  );

  const form = useForm<CallbackFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      mobile: "",
      preferredDate: todayIso,
      preferredTime: "morning",
      projectId: "",
      notes: "",
      consent: false as unknown as true,
    },
  });

  const handleSubmit = (values: CallbackFormValues) => {
    setSubmitted({
      name: values.fullName.trim(),
      date: values.preferredDate,
      timeSlot: values.preferredTime,
    });
  };

  return (
    <div className="flex flex-col gap-4 p-5.5">
          {submitted ? (
            <div className="flex flex-col gap-4" aria-live="polite">
              <div className="border border-ok/30 bg-okbg p-4 text-sm text-ok animate-pop">
                {tCallback("success", {
                  name: submitted.name,
                  date: submitted.date,
                  time: tCallback(`timeSlots.${submitted.timeSlot}`),
                })}
              </div>
              <Button type="button" onClick={closeAllModals}>
                {tCallback("close")}
              </Button>
            </div>
          ) : (
            <Form {...form}>
              <form
                noValidate
                onSubmit={form.handleSubmit(handleSubmit)}
                className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
              >
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tReg("fullNameLabel")}</FormLabel>
                      <FormControl>
                        <Input {...field} autoComplete="name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tReg("mobileLabel")}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          dir="ltr"
                          autoComplete="tel"
                          placeholder={tReg("mobilePlaceholder")}
                          className="text-start"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="inline-flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-accent" aria-hidden="true" />
                        <span>{tCallback("preferredDateLabel")}</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="date"
                          min={todayIso}
                          dir="ltr"
                          className="text-start"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 text-accent" aria-hidden="true" />
                        <span>{tCallback("preferredTimeLabel")}</span>
                      </FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CALLBACK_TIME_SLOTS.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {tCallback(`timeSlots.${slot}`)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="projectId"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>{tReg("projectLabel")}</FormLabel>
                      <Select
                        value={field.value ? field.value : ANY_PROJECT_VALUE}
                        onValueChange={(value) =>
                          field.onChange(value === ANY_PROJECT_VALUE ? "" : value)
                        }
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={ANY_PROJECT_VALUE}>
                            {tReg("anyProject")}
                          </SelectItem>
                          {activeProjects.map((project) => (
                            <SelectItem key={project.id} value={project.id}>
                              {localized(project, locale)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>{tCallback("notesLabel")}</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder={tCallback("notesPlaceholder")}
                          className="min-h-[76px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="consent"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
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
                        <div className="text-[13px] font-normal leading-relaxed text-ink2">
                          <FormLabel className="inline cursor-pointer font-normal text-inherit">
                            {tReg("consentPrefix")}
                          </FormLabel>
                          <Link
                            href="/privacy"
                            className="inline text-ink underline underline-offset-2 transition-colors hover:text-accent"
                          >
                            {tReg("privacyLink")}
                          </Link>
                          <FormLabel className="inline cursor-pointer font-normal text-inherit">
                            {tReg("consentSuffix")}
                          </FormLabel>
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="sm:col-span-2">
                  <Button type="submit" className="w-full">
                    {tCallback("submitCta")}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </div>
  );
}
