---
name: Guilherme Pacheco Portfolio
description: Editorial systems-engineering portfolio combining Cast Iron and Anthracite Gray (#1F2124) metallic surfaces (.NET precision) with Cyberpunk Yellow (#FCEB00) sparks and Soft Electric Blue (#5AB2FF) telemetry accents, avoiding purple completely.
colors:
  accent: "#cfd6e0"
  accent-hover: "#e4e9f0"
  accent-soft: "#dde3ec"
  accent-tint: "#22252a"
  accent-border: "#4d535e"
  spark: "#fceb00"
  spark-hover: "#fff34d"
  spark-soft: "#f7ea48"
  spark-tint: "#26240c"
  spark-border: "#78700a"
  electric: "#5ab2ff"
  electric-hover: "#80c4ff"
  electric-soft: "#85c7ff"
  electric-tint: "#122130"
  electric-border: "#3479b5"
  canvas: "#0f1114"
  surface: "#1f2124"
  surface-raised: "#282b30"
  border: "#353941"
  border-strong: "#4d535e"
  border-control: "#707887"
  ink: "#f1f3f6"
  ink-secondary: "#c6cbd4"
  ink-muted: "#9aa2af"
  success: "#6ee7b7"
  success-bg: "#0f261f"
  success-border: "#1e4d3e"
  danger: "#fca5a5"
  danger-bg: "#291417"
  danger-border: "#5c262c"
typography:
  display:
    fontFamily: "Google Sans, Google Sans Fallback, system-ui, sans-serif"
    fontSize: "3.85rem"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Google Sans, Google Sans Fallback, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Google Sans, Google Sans Fallback, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Google Sans, Google Sans Fallback, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0.004em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: Guilherme Pacheco Portfolio

## Overview

**Creative North Star: "Anthracite Titanium, Electric Blue & Cyberpunk Yellow"**

The portfolio bridges **`.NET` enterprise systems discipline** and **`Rust` low-level systems engineering** through calm editorial proof anchored in machined hardware surfaces. Cast Iron (`#0f1114`), Anthracite Gray (`#1f2124`), Raised Anthracite (`#282b30`), and Brushed Titanium (`#cfd6e0`–`#e4e9f0`) frame glossy ceramic reflections on the interactive 3D white Rubik's cube (`RubiksCube.svelte`), while **strictly excluding purple/indigo hues**.

Against that dark metallic foundation, two complementary high-precision accents split clear functional roles:
- **Cyberpunk Yellow (`#fceb00` / `#f7ea48`)**: Kinetic sparks — focus rings, text selection, caret, active nav indicator, reading progress rail apex, required markers, benchmark highlights, directional micro-arrows, hover icon ignitions, completed credentials, and Ferris (`FerrisCompanion.svelte`).
- **Soft Electric Blue (`#5ab2ff` / `#85c7ff`)**: Systems telemetry & structural metadata — resting icon accents, company/organization titles, architecture indicators, scope badges, ongoing academic status, calibration arcs, and `info` notifications.

**Key Characteristics:**
- Minimalist Hero stage (`3.85rem` display scale + dual-tone `#5ab2ff` / `#fceb00` horizontal rule + studio rim lighting, dashed calibration reticle, and L-bracket corner ticks framing `RubiksCube.svelte`, backed by a static SVG fallback for SSR and `prefers-reduced-motion`).
- Editorial sans-serif prose (`Google Sans`) paired with tabular monospace (`JetBrains Mono`) strictly for timings, dates, and technical identifiers.
- Opaque cast-iron / anthracite layering (`#0f1114` → `#1f2124` → `#282b30`) with subtle `.surface-bevel` top specular edges and all text/background pairings exceeding WCAG AA (`≥ 5.52:1`, primary brushed-titanium CTAs at `12.92:1`).
- Machined section seams (`bg-border` hairlines with centered `#5ab2ff` / `#fceb00` diamond registration ticks).
- Symmetrical `3`-column hairline icon matrix for production tooling defaulting to `All (12)` chunked into `3` mutually exclusive domain bands (`Backend & Data (6)`, `Fiscal & ERP (3)`, `Systems, Infra & Web (3)`) so every tool is `Cmd+F`-searchable with zero orphan cells, FLIP transitions, and focus-restoring `#work` / `#about` provenance links.
- Asymmetric `8/4` Experience & Education split paired with a `2×2` verified career snapshot and direct links to the downloadable CV and open-source InovaBank repository.
- Minimalist Contact architecture: full-width horizontal `3`-column hairline channel bar (`LinkedIn | GitHub | WhatsApp`) above a top-aligned `5/7` split pairing Direct Email + copy action with an open 3-field composer (`Name`, `Email`, `Message`) whose validation slots reserve fixed vertical rhythm (`min-h-5`) for zero layout jump.
- Anti-slop viewport toast feedback (`ToastViewport.svelte`) for CV downloads, clipboard copies, form submissions, validations, and undoable draft resets.

## Colors

An achromatic/anthracite metallic base (`#0f1114`–`#e4e9f0`) accented by disciplined **Cyberpunk Yellow (`#fceb00`)** and **Soft Electric Blue (`#5ab2ff`)**, delivering `12.92:1` primary button contrast, `≥ 5.52:1` muted metadata contrast, `≥ 3.20:1` SC 1.4.11 control boundaries, and `0%` purple anywhere in the system.

### Primary Metallic Accent (Brushed Titanium / Liquid Silver)
- **Brushed Titanium** (`#cfd6e0`): Base fill for `.metal-primary` CTA buttons (`12.92:1` with Cast Iron `#0f1114` ink) and active filter pills.
- **Liquid Silver Hover** (`#e4e9f0`): Top highlight gradient stop and hover state for primary controls (`15.50:1` against `#0f1114`) accented by a subtle bottom `#fceb00` edge on hover.
- **Machined Silver Soft** (`#dde3ec`): Subtle studio rim light token and specular edge highlight.
- **Anthracite Tint & Border** (`#22252a` / `#4d535e`): Neutral metallic support tint when non-chromatic emphasis is needed.

### Cyberpunk Yellow Sparks (`#FCEB00`)
- **Cyberpunk Yellow Spark** (`#fceb00`, `15.33:1` on `#0f1114`, `13.08:1` on `#1f2124`): Focus rings (`:focus-visible`), `::selection` highlight with `#0f1114` ink, input `caret-color`, required field markers (`*`), active nav bar, reading rail climax, directional arrows, hover icon sparks, benchmark indicators, cube lower-right grazing rim light, and Ferris's shell.
- **Cyberpunk Hover** (`#fff34d`): Brighter hover highlight for active yellow interactive accents.
- **Soft Cyberpunk Yellow** (`#f7ea48`): High-legibility text accent (`12.55:1` on `#26240c`, `12.92:1` on `#1f2124`) for verified benchmark metrics, outcome labels, completed credential dates, and WhatsApp draft states.
- **Dark Brass Tint & Border** (`#26240c` / `#78700a`): Quantitative benchmark callout containers and fallback/undo banners (`3.07:1+` border contrast).

### Soft Electric Blue Telemetry (`#5AB2FF`)
- **Soft Electric Blue** (`#5ab2ff`, `8.33:1` on `#0f1114`, `7.11:1` on `#1f2124`): Resting tool/social icon accents, reading rail start gradient, cube upper-left grazing rim light, optical calibration ring ticks, architecture markers, and `info` toast icon accents.
- **Electric Blue Hover** (`#80c4ff`): Hover tint for electric links and interactive metadata.
- **Soft Electric Text** (`#85c7ff`): High-contrast text accent (`9.03:1` on `#122130`, `8.92:1` on `#1f2124`) for organization/company headings, ongoing UEMG status, architectural scope tags, and Ferris's quotes.
- **Deep Cobalt Tint & Border** (`#122130` / `#3479b5`): Architectural scope callout containers (`3.54:1+` border contrast) and `info` toast boundaries.

### Neutral Metals (Anthracite Core `#1F2124`)
- **Cast Iron Canvas** (`#0f1114`): Root document and `<body>` background, recessed icon badge wells, Rubik's cube mechanical interior, and dark bold text inside `.metal-primary` titanium buttons.
- **Anthracite Gray Surface** (`#1f2124`): Primary surface for tooling matrix cells, secondary project panels, `About` education panel, snapshot grid, form inputs, direct contact cards, and mobile drawer (`14.52:1` with `ink`).
- **Raised Anthracite** (`#282b30`): Hover and active state surface for navigation links, matrix cells, and secondary controls (`12.78:1` with `ink`).
- **Machined Hairline, Strong & Control Rules** (`#353941` / `#4d535e` / `#707887`): Structural dividers, `gap-px` matrix hairlines, and WCAG 2.1 SC 1.4.11 (`3.20:1–3.63:1`) input/button boundaries over Anthracite.
- **Polished Aluminum Ink** (`#f1f3f6`): Primary headings, role titles, and active labels (`17.01:1` on canvas, `14.52:1` on `#1f2124`).
- **Brushed Pewter Prose** (`#c6cbd4`): Body prose and engineering narratives (`11.61:1` on canvas, `9.91:1` on `#1f2124`).
- **Satin Steel Metadata** (`#9aa2af`): Dates, timestamps, provenance notes, and captions (`7.35:1` on canvas, `6.27:1` on `#1f2124`, `5.52:1` on `#282b30`).

### Semantic
- **Success Emerald** (`#6ee7b7` / `#0f261f` / `#1e4d3e`): Copied icons/toasts, rate-limit unlock notices, and verified message delivery panels/toasts (never status dots).
- **Danger Crimson** (`#fca5a5` / `#291417` / `#5c262c`): Form validation errors, error toasts, and rate-limit warnings.

### Named Rules
**The Dark-Ink Titanium CTA Rule.** `.metal-primary` titanium buttons always pair brushed-silver gradients (`#e4e9f0` → `#cfd6e0`) with Cast Iron (`#0f1114`) bold text and a `1px` specular top bevel, yielding `12.92:1+` contrast instead of washed-out gray-on-white.

**The Dual-Accent Discipline Rule.** Cyberpunk Yellow (`#fceb00`) marks kinetic focus, benchmarks, and action triggers; Soft Electric Blue (`#5ab2ff`) marks structural telemetry, resting hardware icons, and architectural scope. Neither color floods large backgrounds.

**The Zero-Purple Boundary Rule.** All neutrals, metals, and highlights remain strictly achromatic cool charcoal (`#0f1114`, `#1f2124`, `#282b30`), soft electric cyan-blue (`~208°`), cyberpunk yellow (`~55°`), and semantic emerald (`~160°`) — never crossing into violet, indigo, or purple (`260°–320°`).

**The Opaque Surface Rule.** Declare explicit opaque metallic surface tokens (`#0f1114`, `#1f2124`, `#282b30`) rather than translucent glass stacks so contrast holds identically at every scroll position.

## Typography

**Display Font:** Google Sans (with metric-adjusted Arial/Helvetica Neue fallback)
**Body Font:** Google Sans (with system-ui fallback)
**Label/Mono Font:** JetBrains Mono (with ui-monospace fallback)

**Character:** Geometric editorial clarity (`Google Sans`) carries headings and grounded first-person prose without stiffness, while `JetBrains Mono` isolates measurable timings, dates, and technical identifiers.

### Hierarchy
- **Display** (`700`, `3.85rem` desktop / `2.25rem` mobile, `1.06` line-height, `-0.03em` tracking): Hero thesis statement (`text-ink-secondary` + `text-ink` metallic contrast).
- **Headline** (`700`, `2.25rem` desktop / `1.5rem` mobile, `1.2` line-height, `-0.02em` tracking): Top-level section headings (`<h2>`).
- **Title** (`700`, `1.25rem–1.5rem`, `1.3` line-height): Project titles and timeline roles.
- **Body** (`400`, `1rem–1.125rem`, `1.65–1.7` line-height, max measure `65ch`): Narratives, technical context, and form inputs (`16px` floor prevents mobile browser auto-zoom).
- **Label** (`500–600`, `0.75rem`, `1.4` line-height, `tabular-nums`): Timings (`~2h` / `~20s`), timeline periods (`2025 — Atual`), UTC offsets, provenance labels, and stack links.

### Named Rules
**The Monospace Discipline Rule.** Monospace is reserved strictly for measurements, time periods, email addresses, and technical tags — never for paragraphs, headings, or navigation prose.

**The No-Kicker Rule.** Headings stand on their own weight; never place small uppercase eyebrows, `~/` Unix paths, or `01/02` counters above `<h1>` or `<h2>`.

## Layout

All sections align to a single `max-w-6xl` (`1152px`) centered container with `16px / 24px / 32px` horizontal padding, separated by hairline borders with centered `#5ab2ff` / `#fceb00` registration seams. The Hero opens on a subtle studio-lit stage with a `7/5` split between concise display thesis/CTAs and the interactive 3D white Rubik's cube framed by L-bracket corner ticks and a calibration reticle. Experience & Education use an `8/4` split (`Experience` ledger beside a calm `Education` panel) below a `2×2` verified career snapshot. Production Tooling uses a symmetrical `3`-column `1px` hairline matrix (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border`) defaulting to `All (12)` chunked into `3` balanced domain bands (`6`, `3`, `3` — mutually exclusive, zero orphan cells). Contact uses a clean section header above a full-width horizontal `3`-column channel bar (`LinkedIn | GitHub | WhatsApp`), followed by a top-aligned `5/7` split pairing Direct Email + copy action with an open 3-field composer (`Name`, `Email`, `Message`).

## Motion

Motion explains spatial continuity, state feedback, and one authored focal sculpture — never hiding content at rest (`opacity: 0` scroll reveals are banned).

- **Easing & Durations:** Exponential deceleration `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)` across `120ms` tactile presses, `180–220ms` hover/state transitions, `280ms` FLIP layout filtering, and `760ms` Rubik's cube layer twists. Exits run faster than entrances (`150ms` vs `220ms`).
- **Focal Moment:** The 3D white Rubik's cube (`RubiksCube.svelte`) rotates gently in studio lighting with dual `#5ab2ff` and `#fceb00` grazing rim bounces, periodic `90°` layer twists, pointer tilt, and click-to-twist interactivity, backed by a static SVG cube under `prefers-reduced-motion`.
- **Continuity:** The sticky header displays a GPU-scaled `2px` `#5ab2ff`→`#fceb00` reading progress rail (`transform: scaleX()`), and the Stack matrix uses Svelte `animate:flip` so filtered tools glide into place.
- **Stationary Hover Discipline:** Interactive containers never shift themselves under the pointer; only child arrows (`.arrow-glide`) and icon wells (`.icon-lift`) translate/scale slightly inside stationary hit targets.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` and `matchMedia` guards disable spatial movement, 3D loops, FLIP travel, and loading spinners while preserving clear color, focus, and opacity state feedback.

## Elevation & Depth

Surfaces are tonal at rest (`#0f1114` canvas, `#1f2124` anthracite container, `#282b30` interactive highlight) delineated by `1px` solid borders (`#353941`) and a subtle `.surface-bevel` top edge. Subtle `1px` inset specular bevels on `.metal-primary` echo machined titanium without blurry glow blobs, while soft directional elevation (`0 14px 34px -10px rgba(0, 0, 0, 0.58)`) is reserved exclusively for floating overlays such as the mobile navigation drawer and fixed-viewport toast notifications.

### Shadow Vocabulary
- **Overlay Elevation** (`box-shadow: 0 14px 34px -10px rgba(0, 0, 0, 0.58)`): Applied to the mobile navigation drawer and `ToastViewport.svelte`.

### Named Rules
**The Hairline Matrix Rule.** Group dense equal-status items (such as the tooling grid and horizontal contact channel bar) inside a `1px` hairline grid (`gap-px bg-border`) rather than nesting individual bordered cards inside outer cards.

**The Zero-Layout-Shift Validation Rule.** Form fields reserve dedicated single-line error slots (`min-h-5` / `leading-5`), and draft resets swap actions in place, so client validation and transient notifications never push controls vertically.

**The Full-Perimeter Toast Rule.** Transient toasts (`ToastViewport.svelte`, max 3 stacked bottom-right) wrap crisp full `1px` perimeter borders over opaque semantic surfaces with a leading `#0f1114` icon well — never decorative side accent bars.

## Shapes

- **Interactive Controls (`6px` radius):** Buttons, text inputs, and filter pills use crisp `6px` corners.
- **Icon Badges (`8px` radius):** Technology, toast, and social icon wells use `8px` corners over `#0f1114` canvas.
- **Structural Panels (`12px` radius):** Standalone panels (secondary project panels, education panel, tooling matrix, contact channels, toast containers) use `12px` corners.

## Components

### Buttons
- **Shape:** Crisp rounded rectangle (`6px` radius), minimum `44px–48px` touch height across all viewports, subtle `.press-tactile` feedback (`scale(0.985)` on active press).
- **Primary (`.metal-primary`):** Brushed Titanium fill (`#e4e9f0` → `#cfd6e0`), Cast Iron bold text (`#0f1114`), `1px` top specular bevel, `12px 24px` padding (`12.92:1` contrast). Only one primary metallic CTA appears per decision group.
- **Hover / Focus:** Shifts to liquid silver highlight with subtle `#fceb00` bottom bevel spark; keyboard focus renders a `2px` solid `#fceb00` ring with `3px` offset.
- **Secondary:** Anthracite Gray fill (`#1f2124`), Polished Aluminum text (`#f1f3f6`), `1px` `#707887` control border, shifting to `#282b30` with a `#fceb00` border on hover.

### Cards / Containers
- **Corner Style:** `12px` radius on standalone frames; `0px` internal cells separated by `1px` `#353941` hairlines.
- **Background:** `#1f2124` (`surface` anthracite), never nested inside another bordered card.
- **Border:** `1px solid #353941` (`#4d535e` on focal/notice panels).
- **Internal Padding:** `20px–32px`.

### Inputs / Fields
- **Style:** `1px solid #707887` over `#1f2124` wells inside the open right column, `6px` radius, `16px` (`1rem`) font size, persistent visible `<label>` above every field, cyberpunk yellow (`*` & `caret-color: #fceb00`).
- **Focus:** Border shifts to `#fceb00` plus `:focus-visible` yellow ring.
- **Error / Disabled:** Validation errors turn border to `#fca5a5`, display concise recovery copy (`role="alert"`) inside a pre-allocated `min-h-5` slot linked via `aria-describedby`, and fire an assertive error toast. Rate-limited states show a live countdown (`Retry-After`) and transition smoothly to an unlocked state without dropping focus.

### Toast Viewport (`ToastViewport.svelte`)
- **Placement:** Fixed bottom-right (`bottom-6 right-6`, `23.5rem` wide on desktop; full-width inset `bottom-4` on mobile), capping at 3 stacked notifications with automatic deduplication.
- **Surface:** Full `1px` semantic border (`success-border`, `danger-border`, `spark-border`, or `electric-border`) over opaque tinted metal (`success-bg`, `danger-bg`, `spark-tint`, `surface` `#1f2124`) + `.shadow-elevated` — zero one-sided accent stripes.
- **Anatomy:** `32×32` `bg-canvas` icon well (`UiIcon`), concise bold title + single-line description, optional inline action (`Undo`), and a `44×44` (`min-h-11 min-w-11`) dismiss button. Timers pause cleanly on hover or keyboard focus and support `Escape` dismissal.

### Navigation
- **Sticky Header:** `#0f1114` opaque bar with `1px` bottom border and GPU-scaled `2px` `#5ab2ff`→`#fceb00` reading progress rail, housing a compact dual-tone geometric emblem + untranslated brand name, 3 section links (`Work`, `Experience`, `Tools` with `aria-current="location"`), single compact `PT / EN` segmented link toggle with circular Brazil and US flag icons, and `.metal-primary` `#contact` CTA — all `≥ 44px` tall and `whitespace-nowrap` to stay single-row at `768px`+. Mobile drawer acts as a proper focus-trapped `aria-modal="true"` dialog with an explicit internal Close button, `inert` background, and automatic desktop-resize cleanup.
- **Résumé Downloads:** Exactly two consistent `download` placements (`Hero` secondary CTA and `About` inline link), each firing a subtle confirmation toast, avoiding repetitive nav/footer bloat.

### Iconography (`UiIcon.svelte` & `src/lib/iconify-icons.ts`)
- All UI, social, toast, and technology icons render synchronously via `@iconify/svelte` (`mode="svg"`, `aria-hidden="true"`) backed by curated local Iconify definitions extracted from `@iconify-json/simple-icons` (current geometric Docker whale, 2024 Redis emblem, Rust, .NET, Blazor, RabbitMQ, PostgreSQL, GitHub, LinkedIn, WhatsApp), `@iconify-json/devicon-plain` (`csharp`), `@iconify-json/lucide` (`sqlserver`, `nfe`, `nfcom`, `plugnotas`, and UI glyphs), and `@iconify-json/circle-flags` (`flag-br`, `flag-us`) with zero external CDN requests and full SSR hydration parity.

### Ferris Companion (Signature Component)
- Custom inline SVG Rust crab mascot (`#fceb00` shell, `#fff34d` spike highlight, `#5ab2ff` eye catchlights) in the footer colophon wrapped in an accessible `<button>` (`min-h-11`, WCAG 2.5.3 Label-in-Name compliant). Hovering subtly perks Ferris's claws; clicking waves them (`cubic-bezier(0.16, 1, 0.3, 1)`, disabled under `prefers-reduced-motion`) and crossfades concise `.NET` + `Rust` engineering notes.

## Do's and Don'ts

### Do:
- **Do** anchor surfaces strictly in Cast Iron (`#0f1114`), Anthracite Gray (`#1f2124`), and Brushed Titanium (`#cfd6e0`–`#e4e9f0`) paired with deliberate Cyberpunk Yellow (`#fceb00`) sparks and Soft Electric Blue (`#5ab2ff`) telemetry accents.
- **Do** write grounded, specific first-person engineering prose — let concrete context and real outcomes persuade without corporate superlatives or boilerplate badges.
- **Do** keep the tooling matrix symmetrical and authentically grouped (`All (12)` across 3 mutually exclusive domain bands: `6`, `3`, `3`) with Iconify SVG icons, FLIP transitions, selectable text, and focus-restoring `#work` / `#about` provenance links.
- **Do** reserve fixed `min-h-5` validation slots and route clipboard, download, clear, validation, delivery, and fallback notifications through `ToastViewport.svelte`.
- **Do** maintain full PT-BR and EN parity from first byte via request-scoped SSR (`hooks.server.ts` + `+layout.server.ts` supporting `?lang=`, cookie, and `Accept-Language`, wired through Svelte context), Open Graph tags, form errors, toast copy, and `<html lang>`.

### Don't:
- **Don't** introduce purple, violet, indigo, magenta, or leftover copper-orange anywhere in tokens, shadows, gradients, or accents.
- **Don't** flood large cards or giant hero blocks with solid neon yellow — keep `#fceb00` and `#5ab2ff` crisp and high-contrast over `#0f1114` / `#1f2124`.
- **Don't** add green availability dots, fake IDE status bars, `~/` Unix path prefixes, pulsing dots (`animate-pulse`), one-sided colored stripes on rounded boxes, or copy-pasted CSS grid backgrounds.
- **Don't** place kickers/eyebrows or section numbers above headings.
- **Don't** nest bordered cards inside cards or leave orphan cells in multi-column grids.
- **Don't** fake submission success on unverified static hosts, wipe user drafts on external fallback clicks, or bury contact fallbacks behind technical jargon.
