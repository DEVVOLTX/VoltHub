---
version: alpha
name: VoltHub Neo
description: Dark night identity for VoltHub Roadmaps, an Arabic (RTL) learning-paths site. Deep navy-to-violet backdrop, frosted glass cards, violet actions, cyan used as the live/progress signal.
colors:
  primary: "#7c3aed"
  secondary: "#a78bfa"
  tertiary: "#00d4e8"
  neutral: "#06040f"
  background: "#06040f"
  background-raised: "#0b0826"
  background-deep: "#1c0f42"
  surface: "rgba(255,255,255,0.055)"
  surface-hover: "rgba(255,255,255,0.085)"
  surface-strong: "rgba(255,255,255,0.11)"
  on-surface: "#f2f0ff"
  on-surface-muted: "#b9b2dc"
  on-surface-subtle: "#a49ccb"
  border: "rgba(255,255,255,0.12)"
  border-strong: "rgba(255,255,255,0.20)"
  primary-bright: "#8b5cf6"
  primary-deep: "#6d28d9"
  on-primary: "#ffffff"
  accent-soft: "rgba(124,58,237,0.18)"
  heading-fade: "#c9bfff"
  success: "#4ade80"
  warning: "#fbbf24"
  danger: "#f87171"
typography:
  display:
    fontFamily: Anton
    fontSize: 47px
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Cairo
    fontSize: 26px
    fontWeight: 900
    lineHeight: 1.3
  headline-md:
    fontFamily: Cairo
    fontSize: 21px
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: Cairo
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.3
  body-lg:
    fontFamily: Cairo
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
  body-md:
    fontFamily: Cairo
    fontSize: 13.5px
    fontWeight: 400
    lineHeight: 1.7
  label-md:
    fontFamily: Cairo
    fontSize: 13.5px
    fontWeight: 600
    lineHeight: 1.4
  label-sm:
    fontFamily: Cairo
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.4
  mono-caps:
    fontFamily: JetBrains Mono
    fontSize: 10.5px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.1em
rounded:
  sm: 12px
  md: 13px
  lg: 20px
  xl: 22px
  full: 999px
spacing:
  xs: 6px
  sm: 10px
  md: 16px
  lg: 20px
  xl: 38px
  gutter: 16px
  margin: 20px
  content-max: 1180px
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease
  hover-lift:
    duration: 180ms
    delay: 0ms
    timingFunction: ease
  entry-rise:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 0.85, 0.24, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary-bright}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 9px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 9px
  card-glass:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  card-glass-hover:
    backgroundColor: "{colors.surface-hover}"
  nav-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 9px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 7px
  chip-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.on-primary}"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 12px
---

# VoltHub Neo design system

Extracted from the live site (https://volt-hub-tau.vercel.app/) and the repo (devvoltx/VoltHub), mainly `neo.css` (the Neo skin, loaded last and winning) over `style.css` (the older base). Values are read from the code, not estimated.

## Overview

VoltHub is an Arabic, right-to-left site of step-by-step learning paths. The look is a night sky: a near-black violet page, a navy-to-purple vertical gradient, a violet glow rising from the bottom edge and a faint cyan glow at the lower corner. Content sits on frosted glass cards. Violet drives actions. Cyan is the small live signal: the dot in the hero badge, the start of progress bars, the keyword gradient in the hero title.

The mood is calm, focused, a little cinematic. The hero has a floating chrome bolt (the brand mark is a lightning bolt in a violet rounded square). Dark only. There is no light theme.

## Colors

- **Primary (#7c3aed):** violet. Brand mark, focus rings, active chip tint, glows.
- **Primary bright / deep (#8b5cf6 to #6d28d9):** the button gradient, top to bottom of a 135deg fill.
- **Secondary (#a78bfa):** soft lavender. Group headings in the menu, focus borders, link underlines, end of progress bars.
- **Tertiary (#00d4e8):** cyan. Live dots, progress bar start, hero keyword gradient start. Use sparingly.
- **Neutral (#06040f):** page background. Raised background #0b0826 and deep #1c0f42 are stops of the page gradient (`#070517 0%, #0b0826 40%, #150b33 74%, #1c0f42 100%`).
- **Surface:** white at 5.5%, 8.5% and 11% opacity over the gradient. Borders are white at 12% (20% strong).
- **Text:** #f2f0ff main, #b9b2dc muted, #a49ccb subtle. Headings use a vertical gradient from white to #c9bfff.
- **Status:** success #4ade80, warning #fbbf24, danger #f87171 (used in the account page danger zone and inline errors).

Page background (CSS, fixed): three radial glows (violet rgba(124,58,237,.50) at bottom center, cyan rgba(0,212,232,.16) at bottom right, deep purple rgba(76,29,149,.42) at top left) over the linear gradient above.

## Typography

Cairo carries all Arabic and Latin UI text. Anton is the display face for big English numerals and wordmarks (its Arabic glyphs fall back to Cairo). JetBrains Mono is used for small uppercase English labels such as `.fc-en`.

- **Display / hero h1:** Anton then Cairo, 900, clamp(30px, 4.6vw, 47px), line-height 1.2, white-to-lavender gradient text, with an `em` span in a cyan-to-violet gradient.
- **Section heads:** Cairo 700, 21px, white. Page titles 26px, 900.
- **Card titles:** Cairo 700, 17px. Card body 13.5px. Fine print 12 to 12.5px.
- **Body:** 16px, line-height 1.7, antialiased.
- **Mono caps:** JetBrains Mono 10.5px, letter-spacing 0.1em, uppercase.

Weights actually self-hosted (`fonts/fonts.css`): Cairo 400, 600, 800, 900 and Anton 400. Weight 700 requests resolve to the nearest loaded file.

## Layout

- Content width 1180px, 20px side padding (`.wrap`). The hero grid is 3 columns (copy, bolt, stat cards) and folds to 2 columns under 1080px and 1 under 820px.
- Card grids: `repeat(auto-fill, minmax(258px, 1fr))`, 16px gap; 2 columns under 640px (style.css breakpoints), 1 column on narrow phones.
- Section header rhythm: 38px above, 16px below, a fading hairline rule fills the rest of the row.
- Card padding 20px, inner gap 12px. Pill nav sticks 14px from the top (8px on mobile).
- Direction is RTL. English or numeric runs inside Arabic text are isolated with `dir="ltr"`.

There is no formal spacing scale in the code. The spacing tokens above are the values that repeat (6, 10, 16, 20, 38), not a named scale.

## Elevation & Depth

Depth comes from glass, not heavy shadow. Every card has: a 165deg gradient from white 8.5% to white 2.8%, a 1px white 13% border, `backdrop-filter: blur(16px) saturate(130%)`, a long soft shadow `0 30px 70px -34px rgba(0,0,0,.95)` and a 1px inner top highlight `inset 0 1px 0 rgba(255,255,255,.16)`. Hero cards use blur 18px and a slightly brighter fill. The top pill bar uses blur 22px and `0 22px 54px -20px rgba(0,0,0,.9)`. On hover, a field card's border turns lavender (rgba(167,139,250,.45)) and its shadow gets a violet tint (`0 34px 80px -30px rgba(124,58,237,.55)`).

## Shapes

Large and soft. Cards 20px, menu panel 22px, buttons and inputs 12 to 13px, small tiles 8 to 12px. The top bar, nav links, chips, tabs and badges are full pills (999px). Progress bars are pills 6px high. The brand mark is a 26px square with 8px corners.

## Motion & Micro-interaction

Fast hover feedback (150 to 180ms: border color, background, a 3px card lift). On first load, items rise in once, staggered from the top bar down to the cards, finishing about 1.15s in. Nothing loops except the slow float and glow of the hero bolt (5 to 6s). `prefers-reduced-motion: reduce` turns all entry animation off.

## Voice & Content Strategy

- **Language:** Arabic in Egyptian colloquial, addressed to the learner as "you" (انت). Short, direct sentences.
- **Terms:** "مسار" for a roadmap, "مجال" for a field, "تصنيف" for a category, "خطوة" for a step.
- **Actions:** verb phrases naming the outcome ("احفظ الباسورد", "رستر التطبيق"), confirm before anything destructive.
- **Honesty:** no invented courses, channels or certificates. Every step links to its source.
- **Errors:** say what failed and the next step, in Arabic.

## Components

- **Primary button:** 135deg gradient #8b5cf6 to #6d28d9, white text, 13px radius, inner top highlight and a violet drop glow (`0 16px 36px -16px rgba(124,58,237,1)`).
- **Ghost button:** white 6% fill, 1px white 16% border, text #e7e3ff, no shadow.
- **Field card (`.field-card`):** the glass card above, with icon tile, 17px title, mono English subtitle, muted description, progress bar and a footer row ("N مجال · N خطوة" plus "افتح التصنيف").
- **Top bar:** a floating glass pill (max 1080px) with brand mark, rounded search field, nav links as pills and a dropdown menu panel on a dark violet gradient.
- **Chips and tabs:** white 5 to 7% fill, 1px white border, muted text; the active state is a violet tint (rgba(124,58,237,.28)) with a lavender border, or the full button gradient for tabs.
- **Inputs:** white 6% fill, 1px white 12% border, 12px radius; focus gives a lavender border and a 3 to 4px violet ring (rgba(124,58,237,.16)).
- **Progress bar:** 6px pill on white 10%, fill gradient cyan to lavender.
- **Certificate card:** the one deliberate exception, kept gold on its own pages.

## Do's and Don'ts

- Do keep the page dark and let glass cards sit on the gradient.
- Do use violet for actions and cyan only for small live signals.
- Do keep corners soft: cards 20px, controls 12 to 13px, bars and chips as pills.
- Do isolate English and numbers in RTL text and drop the Arabic article before Latin words.
- Don't add a light theme or flat opaque white panels.
- Don't add new accent colors, extra font families or sharp corners.
- Don't animate on a loop except the hero bolt, and always honor reduced motion.
- Don't use em dashes in copy.
