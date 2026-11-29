---
name: tailwind-v4-shadcn-rtl
description: Tailwind CSS v4 CSS-first configuration, Yumn & Saleel theme tokens, shadcn/ui integration, Radix DirectionProvider, and strict RTL/LTR logical CSS rules.
---

# Tailwind CSS v4, shadcn/ui & RTL/LTR Conventions

## 1. Tailwind CSS v4 CSS-First Setup
- Do NOT create `tailwind.config.ts` or `tailwind.config.js`.
- Use `@import "tailwindcss";` and `@theme inline { ... }` inside `src/app/globals.css`.
- PostCSS uses `@tailwindcss/postcss` in `postcss.config.mjs`.

## 2. Yumn & Scoped Saleel Theme Tokens
Map all prototype CSS variables cleanly in `src/app/globals.css`:
- Default Yumn theme (`:root`):
  - `--ink: #0d0d0d`
  - `--ink2: #33332f`
  - `--mute: #676762`
  - `--accent: #2f4a3c`
  - `--accent-d: #223a2e`
  - `--sand: #f5f6f4`
  - `--stone: #e3ebe6`
  - `--line: #dfe3df`
  - `--hl: #cfe3d6`
  - `--hdr: rgba(13, 13, 13, 0.97)`
  - `--dl: rgba(255, 255, 255, 0.16)`
  - `--ok: #1d5a36`, `--okbg: #dff0e5`
  - `--warn: #6a4500`, `--warnbg: #fbe8c6`
  - `--off: #4a453e`, `--offbg: #e6e1d9`
- Scoped Saleel theme (`[data-theme="saleel"]`):
  - `--ink: #2b1e10`
  - `--ink2: #4a3a27`
  - `--mute: #75654f`
  - `--accent: #8e6a3c`
  - `--accent-d: #6f5129`
  - `--sand: #f6f1e9`
  - `--stone: #eadfce`
  - `--line: #e2d6c4`
  - `--hl: #ecd9b3`
  - `--hdr: rgba(58, 40, 20, 0.97)`
- Expose semantic tokens via `@theme inline` (`--color-ink`, `--color-accent`, `--color-sand`, `--color-stone`, `--color-line`, `--color-hl`, `--font-sans: var(--font-alexandria), ...`).

## 3. RTL/LTR Direction & Logical Utilities
- In `src/app/[locale]/layout.tsx`, compute `dir = locale === 'ar' ? 'rtl' : 'ltr'`, set `<html lang={locale} dir={dir}>`, and wrap children in `<DirectionProvider dir={dir}>` from `@radix-ui/react-direction`.
- **STRICT RULE**: Use CSS logical Tailwind utilities everywhere:
  - `ps-*`, `pe-*`, `ms-*`, `me-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s-*`, `rounded-e-*`, `inset-inline-*`.
  - NEVER use physical `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right` (the only valid exceptions are explicit `dir="ltr"` blocks such as phone numbers, email addresses, SAR currency amounts, and internal SVG/map coordinate layers).
- For directional icons (arrows, chevrons), use `rtl:rotate-180` or `rtl:-scale-x-100` so forward/back semantics match reading direction.

## 4. Motion & Accessibility
- Support `@media (prefers-reduced-motion: reduce)` globally in `globals.css` and check `matchMedia('(prefers-reduced-motion: reduce)')` in JS animations (`AnimatedCounter`, parallax).
- Minimum interactive touch target height/width: `min-h-[44px]` for buttons/links/inputs, clear `:focus-visible` outlines using `var(--accent)`.

