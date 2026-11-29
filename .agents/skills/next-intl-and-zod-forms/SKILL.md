---
name: next-intl-and-zod-forms
description: next-intl routing/navigation/formatting conventions and localized Zod + react-hook-form + shadcn Form validation standards for Yumn.
---

# next-intl & Localized Zod Forms Conventions

## 1. next-intl Configuration
- Supported locales: `['ar', 'en']`, `defaultLocale: 'ar'`, `localePrefix: 'always'`.
- `src/i18n/routing.ts` exports `routing = defineRouting({ locales: ['ar', 'en'], defaultLocale: 'ar', localePrefix: 'always' })`.
- `src/i18n/navigation.ts` exports `{ Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)`. Always use these instead of `next/link` or `next/navigation`'s `useRouter` for locale-aware navigation.
- `src/i18n/request.ts` loads `../../messages/${locale}.json` safely using `hasLocale`.
- Middleware (`src/middleware.ts` — or `src/proxy.ts` if Next 16) runs `createMiddleware(routing)` with matcher `'/((?!api|_next|_vercel|.*\\..*).*)'`.
- Language switcher toggles between `ar` and `en` via `usePathname()` + `useSearchParams()` + `router.replace(...)`, preserving the current route and active filter query params.

## 2. Currency & Digit Formatting
- Always render SAR amounts with the official SAR SVG glyph inside a `dir="ltr"` container (`CurrencyDisplay`) using standard Western numerals (`1,180,000`) and non-breaking space (`\u00a0`).
- Numeric inputs for price range filters must normalize Arabic-Indic digits (`٠-٩`) to Western digits (`0-9`) before parsing.

## 3. Zod + react-hook-form + shadcn/ui Form Pattern
- Pin Zod v3 (`zod@^3.24.2`) and `@hookform/resolvers@^3.10.0`.
- Define schema factories in `src/lib/schemas/` that accept a translation callback `(key: string) => string`, e.g. `createRegistrationSchema(t)`.
- Required validation rules from prototype:
  - **Saudi Mobile**: strip whitespace, match `/^(05\d{8}|\+?9665\d{8})$/`.
  - **Full Name**: trimmed string, min 3 characters.
  - **OTP**: exact 4 digits `/^\d{4}$/` (demo accepts any 4 digits).
  - **Consent / Terms**: `z.literal(true)` with localized error message.
  - **Newsletter Email**: `z.string().trim().email(...)`.
  - **URL Search Params Filter Schema**: `filters.ts` parses and sanitizes `searchParams` safely with `.catch(...)` defaults so invalid query strings never crash Server Components.
- Every form must use `react-hook-form` + `zodResolver`, shadcn `<Form>` components, `aria-invalid`, and `aria-live="polite"` on confirmation/error banners.

