import { z } from "zod";
import type { TranslationFn } from "./common";

export function createNewsletterSchema(t: TranslationFn) {
  return z.object({
    email: z.string().trim().email(t("emailInvalid")),
  });
}

export type NewsletterFormValues = z.infer<
  ReturnType<typeof createNewsletterSchema>
>;

