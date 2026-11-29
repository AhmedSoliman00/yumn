import { z } from "zod";
import {
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

/**
 * Factory for localized Contact Us enquiry validation schema.
 */
export function createContactSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().trim().min(3, t("fullNameRequired")),
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
    email: z.string().trim().email(t("emailInvalid")),
    message: z.string().trim().min(10, t("messageRequired")),
    consent: z.literal(true, {
      errorMap: () => ({ message: t("consentRequired") }),
    }),
  });
}

export type ContactFormValues = z.infer<
  ReturnType<typeof createContactSchema>
>;
