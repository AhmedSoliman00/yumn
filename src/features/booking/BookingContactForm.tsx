"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Project, Unit } from "@/lib/data/types";
import { BookingUnitSummary } from "./BookingUnitSummary";

export interface ContactOrVisitFields {
  fullName: string;
  mobile: string;
}

export interface BookingContactFormProps<T extends ContactOrVisitFields> {
  form: UseFormReturn<T>;
  onSubmit: (values: T) => void;
  submitLabel: string;
  unit: Unit;
  project: Project | undefined;
}

/**
 * Shared Full Name + Mobile step form used for both unit visit requests and booking step 1.
 */
export function BookingContactForm<T extends ContactOrVisitFields>({
  form,
  onSubmit,
  submitLabel,
  unit,
  project,
}: BookingContactFormProps<T>) {
  const tBooking = useTranslations("Booking");

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex flex-col gap-3.5"
      >
        <BookingUnitSummary unit={unit} project={project} />
        <FormField
          control={form.control}
          name={"fullName" as never}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{tBooking("fullNameLabel")}</FormLabel>
              <FormControl>
                <Input {...field} autoComplete="name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={"mobile" as never}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{tBooking("mobileLabel")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder={tBooking("mobilePlaceholder")}
                  className="text-start"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          {submitLabel}
        </Button>
      </form>
    </Form>
  );
}
