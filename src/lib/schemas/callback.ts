import { z } from "zod";
import {
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

export const CALLBACK_TIME_SLOTS = [
  "morning",
  "afternoon",
  "evening",
] as const;

export type CallbackTimeSlot = (typeof CALLBACK_TIME_SLOTS)[number];

/**
 * Factory for localized Callback-Scheduling modal validation schema.
 */
export function createCallbackSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().trim().min(3, t("fullNameRequired")),
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
    preferredDate: z.string().trim().min(1, t("dateRequired")),
    preferredTime: z.enum(CALLBACK_TIME_SLOTS, {
      errorMap: () => ({ message: t("timeRequired") }),
    }),
    projectId: z.string().optional().default(""),
    notes: z.string().optional().default(""),
    consent: z.literal(true, {
      errorMap: () => ({ message: t("consentRequired") }),
    }),
  });
}

export type CallbackFormValues = z.infer<
  ReturnType<typeof createCallbackSchema>
>;
