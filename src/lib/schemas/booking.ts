import { z } from "zod";
import {
  normalizeArabicDigits,
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

export function createVisitSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().trim().min(3, t("fullNameRequired")),
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
  });
}

export function createBookingContactSchema(t: TranslationFn) {
  return createVisitSchema(t);
}

export function createOtpSchema(t: TranslationFn) {
  return z.object({
    otp: z
      .string()
      .refine(
        (value) => /^\d{4}$/.test(normalizeArabicDigits(value).trim()),
        t("otpInvalid"),
      ),
  });
}

export function createBookingTermsSchema(t: TranslationFn) {
  return z.object({
    accepted: z.literal(true, {
      errorMap: () => ({ message: t("termsRequired") }),
    }),
  });
}

export type VisitFormValues = z.infer<ReturnType<typeof createVisitSchema>>;
export type BookingContactFormValues = z.infer<
  ReturnType<typeof createBookingContactSchema>
>;
export type OtpFormValues = z.infer<ReturnType<typeof createOtpSchema>>;
export type BookingTermsFormValues = z.infer<
  ReturnType<typeof createBookingTermsSchema>
>;

