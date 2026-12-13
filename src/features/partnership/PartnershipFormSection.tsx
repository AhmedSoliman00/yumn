"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  createPartnershipSchema,
  PARTNERSHIP_TRACKS,
  type PartnershipFormValues,
  type PartnershipTrack,
} from "@/lib/schemas/partnership";

/**
 * Partnership enquiry section with intro statement and Zod-validated shadcn form.
 */
export function PartnershipFormSection({
  selectedTrack,
}: {
  selectedTrack?: PartnershipTrack;
}) {
  const t = useTranslations("PartnershipPage");
  const tVal = useTranslations("Validation");
  const [submittedName, setSubmittedName] = React.useState<string | null>(null);

  const schema = React.useMemo(
    () => createPartnershipSchema((key) => tVal(key)),
    [tVal],
  );

  const form = useForm<PartnershipFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      track: selectedTrack,
      message: "",
      consent: false as unknown as true,
    },
  });

  React.useEffect(() => {
    if (selectedTrack) {
      form.setValue("track", selectedTrack, { shouldValidate: true });
    }
  }, [selectedTrack, form]);

  React.useEffect(() => {
    const onSelectTrack = (event: Event) => {
      const track = (event as CustomEvent<PartnershipTrack>).detail;
      if (track) {
        form.setValue("track", track, { shouldValidate: true });
      }
    };
    window.addEventListener("yumn:select-partnership-track", onSelectTrack);
    return () => {
      window.removeEventListener("yumn:select-partnership-track", onSelectTrack);
    };
  }, [form]);

  const handleSubmit = (values: PartnershipFormValues) => {
    const cleanName = values.fullName.trim();
    setSubmittedName(cleanName);
    toast.success(t("submitSuccess", { name: cleanName }));
    form.reset({
      fullName: "",
      mobile: "",
      email: "",
      track: values.track,
      message: "",
      consent: false as unknown as true,
    });
  };

  const labelClass = "text-[13px] font-normal leading-[19.5px] text-black";
  const inputClass =
    "h-[47px] min-h-[47px] rounded-none border-[0.8px] border-[#d9d9d3] bg-white px-[13px] py-3 text-[12px] font-light text-black placeholder:text-[#777777] hover:border-black/50 focus-visible:border-black focus-visible:ring-0";

  return (
    <section
      id="partnership-form"
      className="mt-16 scroll-mt-24 bg-[#fff9f3] py-14 lg:mt-[112px] lg:py-[85px]"
    >
      <div className="mx-auto flex w-full max-w-[1252px] flex-col gap-12 px-6 lg:flex-row lg:items-start lg:justify-between lg:gap-[79px]">
        {/* Intro Column */}
        <div className="w-full shrink-0 lg:w-[366px]">
          <span className="text-[12px] font-normal leading-[21.6px] text-black">
            {t("formEyebrow")}
          </span>

          <h2 className="mt-5 text-[30px] font-normal leading-[1.39] text-black sm:text-[36px] lg:leading-[50px]">
            {t("formTitleLine1")}
            <br />
            {t("formTitleLine2")}
          </h2>

          <p className="mt-5 max-w-[388px] text-[14px] font-normal leading-[28.7px] text-[#60605d]">
            {t("formSubtitle")}
          </p>
        </div>

        {/* Form Column */}
        <div className="w-full flex-1 lg:max-w-[761px]">
          <p className="text-[12px] font-normal leading-[24.6px] text-[#60605d]">
            {t("formIntro")}
          </p>

          <Form {...form}>
            <form
              noValidate
              onSubmit={form.handleSubmit(handleSubmit)}
              className="mt-7 flex flex-col"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem className="gap-2.5">
                      <FormLabel className={labelClass}>
                        {t("fullNameLabel")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          autoComplete="name"
                          placeholder={t("fullNamePlaceholder")}
                          onChange={(e) => {
                            if (submittedName) setSubmittedName(null);
                            field.onChange(e);
                          }}
                          className={inputClass}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mobile"
                  render={({ field }) => (
                    <FormItem className="gap-2.5">
                      <FormLabel className={labelClass}>
                        {t("mobileLabel")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          dir="ltr"
                          autoComplete="tel"
                          placeholder={t("mobilePlaceholder")}
                          onChange={(e) => {
                            if (submittedName) setSubmittedName(null);
                            field.onChange(e);
                          }}
                          className={`${inputClass} rtl:text-right ltr:text-left`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="gap-2.5 sm:col-span-2">
                      <FormLabel className={labelClass}>
                        {t("emailLabel")}
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          placeholder={t("emailPlaceholder")}
                          onChange={(e) => {
                            if (submittedName) setSubmittedName(null);
                            field.onChange(e);
                          }}
                          className={`${inputClass} rtl:text-right ltr:text-left`}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="track"
                  render={({ field }) => (
                    <FormItem className="gap-2 sm:col-span-2">
                      <FormLabel className={labelClass}>
                        {t("trackLabel")}
                      </FormLabel>
                      <Select
                        value={field.value ?? ""}
                        onValueChange={(val) => {
                          if (submittedName) setSubmittedName(null);
                          field.onChange(val as PartnershipTrack);
                        }}
                      >
                        <FormControl>
                          <SelectTrigger className="h-[48px] min-h-[48px] rounded-none border-[0.8px] border-[#d9d9d3] bg-white px-4 text-[15px] font-light text-black hover:border-black/50 focus-visible:border-black focus-visible:ring-0 data-[placeholder]:text-black">
                            <SelectValue placeholder={t("trackPlaceholder")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PARTNERSHIP_TRACKS.map((track) => (
                            <SelectItem key={track} value={track}>
                              {t(`tracks.${track}.title`)}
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
                  name="message"
                  render={({ field }) => (
                    <FormItem className="gap-2.5 sm:col-span-2">
                      <FormLabel className={labelClass}>
                        {t("messageLabel")}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder={t("messagePlaceholder")}
                          onChange={(e) => {
                            if (submittedName) setSubmittedName(null);
                            field.onChange(e);
                          }}
                          className="min-h-[141px] rounded-none border-[0.8px] border-[#d9d9d3] bg-white px-[13px] py-3 text-[12px] font-light leading-[18px] text-black placeholder:text-[#777777] hover:border-black/50 focus-visible:border-black focus-visible:ring-0"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="consent"
                render={({ field }) => (
                  <FormItem className="mt-5">
                    <div className="flex items-center gap-2.5">
                      <FormControl>
                        <Checkbox
                          checked={Boolean(field.value)}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true)
                          }
                          className="size-[15px] rounded-none border-[#767676] bg-white data-[state=checked]:border-black data-[state=checked]:bg-black"
                        />
                      </FormControl>
                      <div className="text-[11px] font-normal leading-[20px] text-[#60605d]">
                        <FormLabel className="inline cursor-pointer text-[11px] font-normal leading-[20px] text-[#60605d]">
                          {t("privacyPrefix")}
                        </FormLabel>
                        <Link
                          href="/privacy"
                          className="inline text-black underline underline-offset-2 hover:text-accent"
                        >
                          {t("privacyLink")}
                        </Link>
                        <FormLabel className="inline cursor-pointer text-[11px] font-normal leading-[20px] text-[#60605d]">
                          {t("privacySuffix")}
                        </FormLabel>
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <button
                type="submit"
                className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center border border-[#242725] bg-black px-4 py-4 text-[14px] font-normal leading-[22px] text-white transition-all duration-300 ease-[var(--ease)] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:shadow-[0_10px_24px_rgba(0,0,0,0.16)] active:scale-[0.98] cursor-pointer"
              >
                <span>{t("submitCta")}</span>
              </button>

              <div aria-live="polite" className="mt-4">
                {submittedName && (
                  <div className="border border-ok/30 bg-okbg p-4 text-sm text-ok animate-pop">
                    {t("submitSuccess", { name: submittedName })}
                  </div>
                )}
              </div>
            </form>
          </Form>
        </div>
      </div>
    </section>
  );
}
