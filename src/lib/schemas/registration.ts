import { z } from "zod";
import {
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

export const REGISTRATION_INTERESTS = [
  "interest",
  "visit",
  "call",
  "brochure",
  "tour",
] as const;

export type RegistrationInterest = (typeof REGISTRATION_INTERESTS)[number];

export function createRegistrationSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().trim().min(3, t("fullNameRequired")),
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
    projectId: z.string().optional().default(""),
    interest: z.enum(REGISTRATION_INTERESTS),
    consent: z.literal(true, {
      errorMap: () => ({ message: t("consentRequired") }),
    }),
  });
}

export type RegistrationFormValues = z.infer<
  ReturnType<typeof createRegistrationSchema>
>;

