# PHOENIX Design System — "Ember & Obsidian"

Owner: Creative Director (agent 02). Source of truth for tokens: `apps/web/src/styles/tokens.css`.

## 1. Concept
PHOENIX is light rising from darkness. Interfaces are **obsidian** — deep, quiet, matte surfaces — lit from within by **embers**: precise crimson-to-orange heat used only where attention belongs. It should feel like a cinematic title screen that you can actually work in: calm, sharp, warm.

Three signature motifs make PHOENIX recognisable without decoration overload:
1. **The Cut** — a chamfered corner (top-right + bottom-left, 10px) on primary actions, identity cards and media frames. Angular like a feather tip. Everything else uses a small radius. Never chamfer more than a few elements per view.
2. **The Ember Line** — a 2px crimson→ember hairline that marks *the one active thing* (active nav item, selected tab, focused hero). One per region, never decorative borders everywhere.
3. **Heat** — very soft warm radial light behind hero areas and the top of the canvas, plus a fine grain. No neon glow, no rainbow gradients.

## 2. Color tokens
| Token | Value | Use |
|---|---|---|
| `--phx-bg` | `#09090B` | app canvas (near-black) |
| `--phx-surface-1` | `#111114` | rails, bars, sunk panels |
| `--phx-surface-2` | `#17171B` | cards (graphite) |
| `--phx-surface-3` | `#1F1F25` | raised / hover (charcoal) |
| `--phx-surface-4` | `#2A2A31` | inputs, pressed |
| `--phx-line` | `rgb(255 236 220 / 0.07)` | hairlines |
| `--phx-line-strong` | `rgb(255 236 220 / 0.14)` | input borders, dividers that matter |
| `--phx-text` | `#F2EEEA` | primary text (warm white, not pure) |
| `--phx-text-2` | `#B4ADA6` | secondary |
| `--phx-text-3` | `#7C766F` | tertiary, meta |
| `--phx-crimson` | `#E0243F` | brand primary, primary actions |
| `--phx-crimson-hi` | `#F2405A` | hover |
| `--phx-ember` | `#FF6A2B` | secondary accent, live/heat states |
| `--phx-flare` | `#FFB45E` | rare highlights (level-up, rare rarity) |
| `--phx-success` | `#3FBF8A` | confirmations |
| `--phx-warning` | `#F2B33D` | caution |
| `--phx-danger` | `#FF4D5E` | destructive (distinct from brand crimson by context + icon) |
| `--phx-info` | `#6FA8DC` | neutral info (cool, used sparingly to rest the eye) |
| `--phx-grad-ember` | `linear-gradient(90deg, crimson, ember)` | Ember Line, progress, XP |

Contrast: `--phx-text` on `--phx-bg` ≈ 17:1, `--phx-text-2` ≈ 8.6:1, `--phx-text-3` ≈ 4.6:1 (meta only, ≥ 14px). White text on crimson ≈ 4.7:1 (AA). No purple anywhere in the core palette.

**Rarity scale** (Atelier, achievements): common `#9A948E` · uncommon `#3FBF8A` · rare `#6FA8DC` · epic `#E0243F` · legendary `#FFB45E`.

## 3. Typography
- **Display:** *Chakra Petch* (600/700) — angular, technical, echoes The Cut. Headlines, numbers in stats, brand moments. Letter-spacing −0.01em; uppercase eyebrow labels +0.14em.
- **Text:** *Manrope* (400/500/600/700) — calm, highly legible UI and long-form text.
- Fonts are self-hosted via `@fontsource` (no third-party font requests — privacy/GDPR).
- Scale (rem, 16px base): `--phx-fs-xs .75` · `sm .875` · `md 1` · `lg 1.125` · `xl 1.375` · `2xl 1.75` · `3xl 2.25` · `4xl clamp(2.5rem, 5vw, 3.75rem)`.
- Numbers use `font-variant-numeric: tabular-nums`.

## 4. Space, radius, elevation, motion
- Space (4px grid): `--phx-s-1 4px` … `--phx-s-2 8` · `3 12` · `4 16` · `5 20` · `6 24` · `8 32` · `10 40` · `12 48` · `16 64`.
- Radius: `--phx-r-sm 6px` · `--phx-r-md 10px` · `--phx-r-lg 14px` · `--phx-r-pill 999px`. Chamfer `--phx-cut 10px` (`--phx-cut-lg 18px` for hero identity card).
- Elevation is mostly tonal (surface steps). Shadows only for overlays: `--phx-shadow-overlay 0 24px 64px rgb(0 0 0 / .55)`.
- Motion: `--phx-dur-1 120ms` (hover/press) · `--phx-dur-2 200ms` (state changes) · `--phx-dur-3 320ms` (enter/exit) · easing `--phx-ease cubic-bezier(.2,.8,.2,1)` ("rise"). Entrances rise 6px and fade. `prefers-reduced-motion` → no transforms, opacity only.

## 5. Layout & navigation (users must never feel lost)
**Desktop (≥ 1024px):** left **Spine** (240px, collapsible to 76px) + top **Command bar** (search, create, notifications, identity chip) + content column (max 1200px) with optional right **Context rail** (320px) for secondary info.
**Tablet (640–1023px):** Spine collapsed to icons with labels in tooltips.
**Mobile (< 640px):** top bar (logo, search, notifications) + bottom **Dock** with 5 destinations: Home · Discover · Squads · Messages · Me. Others reachable from Discover and Me.

Information architecture (top-level destinations, grouped):
- **Play:** Home · Discover · Squad Finder · Events
- **Social:** Communities · Discussions · Messages
- **Me:** PHOENIX ID (profile) · Atelier · Settings
- **Staff only:** Admin Center (rendered only for roles the API reports)

Destinations not yet built are shown in the Spine as **disabled with a "Soon" tag** (`aria-disabled`, not focusable as links) so the ecosystem is legible without fake buttons.

## 6. Components (apps/web/src/components/ui)
| Component | Notes |
|---|---|
| `Button` | variants `primary` (crimson, The Cut), `secondary` (surface-3, line-strong border), `ghost`, `danger`; sizes sm/md/lg; `loading` state shows spinner and keeps width |
| `IconButton` | 40px (44px touch on mobile), required `label` → aria-label + tooltip |
| `Card` | surface-2, radius-lg, hairline; `interactive` variant lifts to surface-3 |
| `Avatar` | sizes 24–128; frame slot for Atelier frames; fallback initials on ember-tinted bg |
| `Badge` / `Tag` | rarity colors, platform tags |
| `Tabs` | Ember Line under active tab; arrow-key navigation |
| `Input`, `Textarea`, `Select`, `Field` | label above, hint/error below, error uses danger + icon |
| `EmptyState` | icon in a chamfered tile, title, one sentence, one primary action |
| `Skeleton` | shimmer is a slow warm sweep (disabled under reduced motion) |
| `Stat` | display font number + label; never shown with fabricated values |
| `ProgressBar` | ember gradient, used for XP |
| `SectionHeader` | eyebrow + title + optional action link |

## 7. States
Every data view implements **loading** (skeletons shaped like content), **empty** (EmptyState with a real action or an honest "nothing yet"), **error** (message + retry), and **success**. Toasts for async confirmations, bottom-right desktop / top mobile.

## 8. Content voice
Confident, warm, short. Speak to players as peers ("Find your squad", "Your story starts here"). No hype words ("ultimate", "revolutionary"). Never claim activity that isn't real.

## 9. Don'ts
No purple, no white panels, no neon outer glows, no glassmorphism stacks, no identical stat-card grids, no Discord-style server columns, no Steam-blue, no Twitch-violet, no Reddit-style vote arrows as the core interaction.
