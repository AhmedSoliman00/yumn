import { z } from "zod";
import {
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

export const PARTNERSHIP_TRACKS = [
  "investment",
  "landowner",
  "developer",
  "referrals",
] as const;

export type PartnershipTrack = (typeof PARTNERSHIP_TRACKS)[number];

/**
 * Factory for localized Partnership enquiry validation schema.
 */
export function createPartnershipSchema(t: TranslationFn) {
  return z.object({
    fullName: z.string().trim().min(3, t("fullNameRequired")),
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
    email: z.string().trim().email(t("emailInvalid")),
    track: z.enum(PARTNERSHIP_TRACKS, {
      errorMap: () => ({ message: t("trackRequired") }),
    }),
    message: z.string().trim().min(10, t("messageRequired")),
    consent: z.literal(true, {
      errorMap: () => ({ message: t("consentRequired") }),
    }),
  });
}

export type PartnershipFormValues = z.infer<
  ReturnType<typeof createPartnershipSchema>
>;
