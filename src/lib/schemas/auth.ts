import { z } from "zod";
import {
  normalizeSaudiMobile,
  SAUDI_MOBILE_REGEX,
  type TranslationFn,
} from "./common";

export { createOtpSchema, type OtpFormValues } from "./booking";

export function createAuthMobileSchema(t: TranslationFn) {
  return z.object({
    mobile: z
      .string()
      .refine(
        (value) => SAUDI_MOBILE_REGEX.test(normalizeSaudiMobile(value)),
        t("mobileInvalid"),
      ),
  });
}

export type AuthMobileFormValues = z.infer<
  ReturnType<typeof createAuthMobileSchema>
>;

