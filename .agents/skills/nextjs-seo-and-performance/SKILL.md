---
name: nextjs-seo-and-performance
description: Localized Next.js Metadata API, hreflang alternates, JSON-LD structured data, sitemap/robots, next/image, next/font, and dynamic import rules.
---

# Next.js SEO & Performance Conventions

## 1. Metadata & Multilingual Alternates
- Set `metadataBase: new URL('https://yumn.sa')` in `src/app/[locale]/layout.tsx`.
- Every `page.tsx` exports `generateMetadata` returning:
  - Localized `title` and `description` via `getTranslations({ locale, namespace: 'Metadata' })` (or item-specific names for `/projects/[slug]` and `/units/[id]`).
  - `openGraph` (`title`, `description`, `locale`, `alternateLocale`, `type`, `images`).
  - `twitter` (`card: 'summary_large_image'`, `title`, `description`).
  - `alternates: { canonical: `/${locale}${path}`, languages: { ar: `/ar${path}`, en: `/en${path}`, 'x-default': `/ar${path}` } }`.
- `src/app/sitemap.ts` outputs all static and dynamic routes (`/`, `/projects`, `/units`, `/projects/[slug]`, `/units/[id]`) for both `ar` and `en` with `alternates.languages`.
- `src/app/robots.ts` allows all crawlers and references `https://yumn.sa/sitemap.xml`.

## 2. JSON-LD Structured Data
- Use `<JsonLd data={...} />` (`<script type="application/ld+json">`) in Server Components:
  - Home (`/[locale]`): `Organization` schema for Yumn Investment.
  - Saleel / Project (`/[locale]/projects/[slug]`): `Residence` / `RealEstateListing` + `BreadcrumbList`.
  - Unit Detail (`/[locale]/units/[id]`): `RealEstateListing` (with `Offer`, price in `SAR`, numberOfRooms, floorSize) + `BreadcrumbList`.

## 3. Core Web Vitals & Asset Optimization
- Font: `Alexandria` via `next/font/google` (`weights: ['300', '400', '500', '600', '700']`, `subsets: ['arabic', 'latin']`, `display: 'swap'`, `variable: '--font-alexandria'`).
- Images: Always use `next/image` with explicit `width`/`height` (or `fill` inside sized containers), accurate `sizes` prop, and `priority` on the above-the-fold hero image on each page.
- Zero `data:image/` base64 URLs in runtime JS/TS bundles.
- Dynamic imports (`next/dynamic`):
  - `RiyadhVectorMap` with `{ ssr: false }` (loads `/data/riyadh-map.json` only when map view or location section mounts).
  - `ChatAssistant` lazy-loaded on client.

