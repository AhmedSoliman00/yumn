"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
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
import { getProjects } from "@/lib/data/repository";
import { Link } from "@/i18n/navigation";
import {
  createRegistrationSchema,
  REGISTRATION_INTERESTS,
  type RegistrationFormValues,
  type RegistrationInterest,
} from "@/lib/schemas/registration";
import { cn, localized } from "@/lib/utils";

const ANY_PROJECT_VALUE = "__any__";

function resolveInterest(value?: string): RegistrationInterest {
  if (
    value &&
    REGISTRATION_INTERESTS.includes(value as RegistrationInterest)
  ) {
    return value as RegistrationInterest;
  }
  return "interest";
}

export interface RegistrationFormProps {
  defaultProjectId?: string;
  defaultInterest?: string;
  variant?: "light" | "dark";
}

export function RegistrationForm({
  defaultProjectId = "",
  defaultInterest = "interest",
  variant = "light",
}: RegistrationFormProps) {
  const locale = useLocale();
  const tReg = useTranslations("Registration");
  const tVal = useTranslations("Validation");
  const isDark = variant === "dark";

  const propKey = `${defaultProjectId}:${defaultInterest}`;

  const [submitted, setSubmitted] = React.useState<{
    key: string;
    name: string;
    interest: RegistrationInterest;
  } | null>(null);

  const schema = React.useMemo(
    () => createRegistrationSchema((key) => tVal(key)),
    [tVal],
  );

  const initialInterest = resolveInterest(defaultInterest);

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      mobile: "",
      projectId: defaultProjectId,
      interest: initialInterest,
      consent: false as unknown as true,
    },
  });

  React.useEffect(() => {
    form.setValue("projectId", defaultProjectId);
    form.setValue("interest", resolveInterest(defaultInterest));
  }, [defaultProjectId, defaultInterest, form]);

  const activeSubmitted = submitted?.key === propKey ? submitted : null;

  const activeProjects = React.useMemo(
    () => getProjects().filter((p) => p.st === "selling" || p.st === "soon"),
    [],
  );

  const handleSubmit = (values: RegistrationFormValues) => {
    setSubmitted({
      key: propKey,
      name: values.fullName.trim(),
      interest: values.interest,
    });
  };

  return (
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
              <FormLabel className={cn(isDark && "text-[#b9ae9c]")}>
                {tReg("fullNameLabel")}
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoComplete="name"
                  className={cn(
                    isDark &&
                      "border-[#4a4238] bg-[#221d17] text-white placeholder:text-white/45",
                  )}
                />
              </FormControl>
              <FormMessage className={cn(isDark && "text-[#ffb4a9]")} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="mobile"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={cn(isDark && "text-[#b9ae9c]")}>
                {tReg("mobileLabel")}
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder={tReg("mobilePlaceholder")}
                  className={cn(
                    "text-start",
                    isDark &&
                      "border-[#4a4238] bg-[#221d17] text-white placeholder:text-white/45",
                  )}
                />
              </FormControl>
              <FormMessage className={cn(isDark && "text-[#ffb4a9]")} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="projectId"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={cn(isDark && "text-[#b9ae9c]")}>
                {tReg("projectLabel")}
              </FormLabel>
              <Select
                value={field.value ? field.value : ANY_PROJECT_VALUE}
                onValueChange={(value) =>
                  field.onChange(value === ANY_PROJECT_VALUE ? "" : value)
                }
              >
                <FormControl>
                  <SelectTrigger
                    className={cn(
                      isDark &&
                        "border-[#4a4238] bg-[#221d17] text-white [&_svg]:text-[#b9ae9c]",
                    )}
                  >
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
              <FormMessage className={cn(isDark && "text-[#ffb4a9]")} />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="interest"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={cn(isDark && "text-[#b9ae9c]")}>
                {tReg("interestLabel")}
              </FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger
                    className={cn(
                      isDark &&
                        "border-[#4a4238] bg-[#221d17] text-white [&_svg]:text-[#b9ae9c]",
                    )}
                  >
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {REGISTRATION_INTERESTS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {tReg(`interests.${key}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage className={cn(isDark && "text-[#ffb4a9]")} />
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
                <div
                  className={cn(
                    "text-[13px] font-normal leading-relaxed",
                    isDark ? "text-stone" : "text-ink2",
                  )}
                >
                  <FormLabel className="inline cursor-pointer font-normal text-inherit">
                    {tReg("consentPrefix")}
                  </FormLabel>
                  <Link
                    href="/privacy"
                    className={cn(
                      "inline underline underline-offset-2 transition-colors",
                      isDark
                        ? "text-white hover:text-hl"
                        : "text-ink hover:text-accent",
                    )}
                  >
                    {tReg("privacyLink")}
                  </Link>
                  <FormLabel className="inline cursor-pointer font-normal text-inherit">
                    {tReg("consentSuffix")}
                  </FormLabel>
                </div>
              </div>
              <FormMessage className={cn(isDark && "text-[#ffb4a9]")} />
            </FormItem>
          )}
        />

        <div className="sm:col-span-2">
          <Button
            type="submit"
            variant={isDark ? "light" : "default"}
            className="w-full"
          >
            {tReg("sendRequest")}
          </Button>
        </div>

        <div aria-live="polite" className="sm:col-span-2">
          {activeSubmitted && (
            <div className="rounded-none bg-okbg p-4 text-sm text-ok animate-pop">
              {activeSubmitted.interest === "brochure"
                ? tReg("successBrochure", { name: activeSubmitted.name })
                : tReg("successDefault", { name: activeSubmitted.name })}
            </div>
          )}
        </div>
      </form>
    </Form>
  );
}
