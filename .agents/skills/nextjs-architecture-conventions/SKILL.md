---
name: nextjs-architecture-conventions
description: App Router [locale] folder structure, Server/Client Component boundaries, mock-data repository pattern, and Next.js 15/16 async API conventions for Yumn.
---

# Next.js Architecture Conventions (Yumn)

## 1. Directory Structure
- `src/app/[locale]/` — Locale-prefixed App Router routes (`ar` default, `en` LTR).
  - **CRITICAL**: Do NOT create a root `src/app/layout.tsx` that renders `<html>` or `<body>`. `src/app/[locale]/layout.tsx` owns `<html lang={locale} dir={dir}>` and `<body>`.
  - Include `loading.tsx`, `error.tsx`, `not-found.tsx` inside `src/app/[locale]/`, plus root `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/not-found.tsx`.
- `src/components/ui/` — shadcn/ui primitives (`button`, `input`, `label`, `select`, `checkbox`, `dialog`, `dropdown-menu`, `badge`, `slider`, `form`, `table`, `sonner`).
- `src/components/shared/` — Reusable domain-agnostic/cross-feature components (`CurrencyDisplay`, `SectionHeader`, `PropertyCard`, `UnitCard`, `Breadcrumbs`, `RevealOnScroll`, `AnimatedCounter`, `EmptyState`, `RiyadhVectorMap`, `JsonLd`).
- `src/features/` — Cohesive feature modules:
  - `app-state/` (`AppStateProvider.tsx`)
  - `layout/` (`PrototypeRibbon.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `FloatingActions.tsx`, `ContactModal.tsx`, `LightboxModal.tsx`)
  - `home/` (`QuickSearchBar.tsx`, `HomeSections.tsx`)
  - `listings/` (`ListingExplorer.tsx`)
  - `project-saleel/` (`SaleelShowcase.tsx`)
  - `unit-detail/` (`UnitDetailView.tsx`, `ShareModal.tsx`)
  - `booking/` (`BookingModal.tsx`)
  - `registration/` (`RegistrationForm.tsx`, `RegisterModal.tsx`)
  - `auth/` (`AuthModal.tsx`)
  - `chat/` (`ChatAssistant.tsx`)
- `src/lib/data/` — Typed mock data and repository boundary (`types.ts`, `assets.ts`, `projects.ts`, `units.ts`, `repository.ts`).
- `src/lib/schemas/` — Zod validation schemas (`registration.ts`, `newsletter.ts`, `booking.ts`, `auth.ts`, `filters.ts`).
- `src/i18n/` — `next-intl` configuration (`routing.ts`, `request.ts`, `navigation.ts`).
- `messages/` — Translation dictionaries (`ar.json`, `en.json`).

## 2. Server vs Client Components
- Every `page.tsx` and `layout.tsx` MUST be a **Server Component** (no `"use client"`).
- Push `"use client"` down to interactive leaf islands (forms, filters, modals, map, chat, counters, scroll reveal).
- Keep shared presentational markup usable from both server and client where appropriate, and never import `src/lib/data` raw arrays directly into pages when `repository.ts` helpers exist.

## 3. Next.js 15/16 Async APIs
- Always `await params` and `await searchParams` in `page.tsx`, `layout.tsx`, and `generateMetadata`.
- Always call `setRequestLocale(locale)` from `next-intl/server` at the top of `[locale]/layout.tsx` and every `[locale]/**/page.tsx` after validating the locale via `hasLocale(routing.locales, locale)`.

## 4. Mock Data Repository Boundary
- All reads for projects, units, stats, and similar units go through `src/lib/data/repository.ts`.
- Keep all data structures strongly typed in `src/lib/data/types.ts` so swapping mock arrays for a real REST/GraphQL/DB client later only requires updating `repository.ts`.
- Never embed `data:image/...` base64 strings or the huge Riyadh vector map paths inside `.ts`/`.tsx` source files. Images live in `public/images/` (manifest in `src/lib/data/assets.ts`), and map geometry lives in `public/data/riyadh-map.json`.

