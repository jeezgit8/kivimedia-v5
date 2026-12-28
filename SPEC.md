# Kivi Media V4 — Build Spec

A one-page marketing site for Kivi Media: "Make change your advantage." Plain HTML, CSS and JavaScript. No framework, no npm runtime dependencies, no animation libraries. Title: "Kivi Media — Make change your advantage."

Use this file as the brief when changing or rebuilding the site: every value below matches the source in `src/`.

## House rules

`npm run check` enforces both rules, and any change that breaks them fails.

1. **No text smaller than 18px, anywhere.** This applies to every `font-size` in every stylesheet, including the minimum inside `clamp()`. The body default is 18px.
2. **CTA buttons stay steady.** No hover movement on any call-to-action: no lift, slide, scale, magnetic pull or moving arrow. Hover may only change color, background, border or glow.

## Global styles

- **Colors** (CSS custom properties in `styles.css`):
  - `--bg` `#0b0d0e`: dark sections, page background
  - `--surface` `#151719`: dark cards
  - `--text` `#f3f4ef`: text on dark
  - `--muted` `#acb0ad`: secondary text on dark
  - `--lime` `#c3ff35`: brand accent (overlines, `em`, primary buttons, numbers)
  - `--light` `#f3f4ef`: light sections
  - `--ink` `#151817`: text on light
  - `--line` `rgba(255,255,255,.12)`: hairlines on dark
- **Fonts:**
  - **Titles:** Anton (self-hosted `anton-latin.woff2`, SIL OFL, preloaded) in uppercase. This covers every h1/h2/h3, the big numbers (`.big-number`, `.metrics strong`, `.bar-value`, step numbers) and the footer display type.
  - **Everything else:** body copy, buttons, labels, overlines and the header wordmark stay in Arial / Helvetica.
  - **Where it lives:** all display-type rules are in `src/type.css`, loaded last. It uses `!important` only for family, weight, tracking and case.
  - **Line-height:** `.94` for h1/h2 and `1` for h3.
- **`em`** is not italic: it is lime text, used for the second line of headings.
- **Layout:** `.wrap` is max width 1320px, with horizontal padding `clamp(22px, 4.8vw, 74px)` (22px on phones).
- **Easing:** `--ease` `cubic-bezier(.2,.75,.2,1)`; motion layer adds `--fx-expo` `(.16,1,.3,1)`, `--fx-io` `(.87,0,.13,1)` and `--fx-wipe` `(.77,0,.18,1)`.
- **Fluid type:** headings use `clamp()`, with sizes in `type.css`. For example, section h2 is `clamp(52px, 5.4vw, 88px)`, the hero h1 is `clamp(56px, 7.2vw, 124px)` and "The new reality" is `clamp(56px, 8.6vw, 150px)`.
- **Breakpoints:** 1060px (tablet), 760px (phone) and 380px (small phone). Desktop-first `max-width` queries.

## Color study switch (`brand.css` + `brand.js`)

A temporary client-review tool with two versions of the same page. **[BRAND.md](BRAND.md) is the style guide for both**; read it before changing any color or font.

- **Proposed color** (default): everything described in this file. No attribute is set.
- **Original Kivi Media brand color:** `html[data-brand="original"]`. Colors and fonts from kivimedia.co over the same layout, copy and motion. Every override is scoped to that attribute in `brand.css`, loaded last.
- **Switch:** fixed at the bottom right, one button per version. Phones show "Original" and "Proposed". It shrinks to two swatches only while it would cover a button, the Results headline, a step description or the footer links.
- **State:** `?brand=original` or `?brand=proposed` in the link wins, then `sessionStorage` key `kmV4Brand`, then proposed. An inline `<head>` script applies it before first paint.
- **On switching:** fonts load first (1.5s at most), the reader keeps their place, then `km-brand` (section colors in `fx.js`) and `resize` events re-measure the scenes.
- **To remove it later:** delete `brand.css`, `brand.js`, the switch markup, the inline script and the two fonts, and drop `brand.js` from `check.mjs`.

## Section order

Sections alternate dark and light; the transition layer relies on that rhythm.

| # | Section | id | Theme |
|---|---|---|---|
| 0 | Preloader (once per session) | — | dark |
| 1 | Hero — Human × Machine (interactive hands) | `home` | dark + atmosphere |
| 2 | The new reality (word-by-word headline + pinned 1-2-3 steps) | `change` | dark |
| 3 | Results: JNM growth scene + ruled proof split | `results` | light |
| 4 | Execution: hero-style headline, Prototype → Build staircase, 208-cell activity grid | `execution` | dark |
| 5 | Our evolution: one pinned card that flips from 2015–2016 to today, "what changed" board, education links | `about` | light |
| 6 | Solutions: headline with a picture window that zooms to full screen, then lede + CTA (product grid hidden) | `solutions` | dark |
| 7 | How we work: pinned horizontal run of 6 huge process cards | `process` | light |
| 8 | In their words (testimonial) | — | dark |
| 9 | FAQ (accordion, one open at a time) | `faq` | light |
| 10 | Final CTA (hero atmosphere + particles, rises from the bottom) | `contact` | dark + atmosphere |
| 11 | Footer (giant LET'S TALK, curtain reveal) | `footer` | lime |

## Motion system

All motion lives in `src/fx.css` + `src/fx.js` (layered on top of `styles.css` + `app.js`). Every effect is off under `prefers-reduced-motion: reduce`, and the page stays fully readable without JavaScript.

### The Jeez design standard: scroll weight (`motion.js` + `motion.css`)
Approved on 29 December 2026 as the standard for all scroll motion. Follow it for every new scene.

1. **Scenes have weight.** They start softly, glide on for about half a second when the scroll stops, and land gently. Use `kmFollow`; never tie a scene directly to the scroll position.
2. **No bounce and no shake.** Nothing overshoots. Lean and tilt stay small (3° and 16° at most).
3. **Gentle curves, long moves.** Use `kmSmooth`: the middle of a move runs at 1.5× scroll speed. The older cubic curve ran at 3×.
4. **Text and image share one motion.** Both read the same smoothed value.
5. **Page scrolling stays native.** Only the scenes have weight.
6. **Phones get the same care.** Touch uses a lighter pull (14, against 10 on desktop), because a swipe already glides.
7. **Reduced motion is respected**, as everywhere on the site.

**How it works:** a critically damped spring on real time, so it feels the same at 60Hz and 120Hz. A scene that was off screen starts in place, so jumps and reloads don't replay it.

**Used by:** the "New reality" headline and steps, Results, Our evolution, the Solutions zoom and the "How we work" cards. The section panel transitions and hero drift are attached to the page edge, so they follow the scroll directly.

**Address bar on phones:** `kmResize` ignores the bar hiding or showing, so nothing re-measures or jumps mid-swipe. Scene progress uses the height of the pinned stage, not `innerHeight`. Full-screen photo scenes are `100lvh` tall on touch screens, and content at the bottom is lifted by `--km-bar`.

**Short phones** (screen up to 700px tall, such as iPhone SE): one floating chip per step, no overline and a smaller headline in Results, and the source note fades when the CTA bar arrives.

### Preloader
- **When it plays:** once per browser session (`sessionStorage` key `kmV4Pre`). It never plays with reduced motion.
- **Before first paint:** an inline `<head>` script adds `html.fx-pre`, which locks scroll and pauses the hero animations. A 7s fallback timer clears it if `fx.js` never loads.
- **Letters:** "KIVI MEDIA" (MEDIA in lime) rises letter by letter through masks: 115% to 0 with a 6° tilt, 1.25s `--fx-expo`, 55ms stagger.
- **Counter and bar:** a counter (000–100) and a 2px lime bar follow real loading (hero image 60%, window load 40%). They are paced by an expo curve so the minimum is about 1.5s; the cap is 6s.
- **Exit:**
  1. Letters exit upward (0.7s).
  2. Five full-height shutters lift (1.15s `--fx-io`, 70ms stagger).
  3. The hero starts 240ms into the lift.
- **Skip intro:** a button jumps straight to the exit.

### Hero — "Human insight. Machine momentum." (`hero.css` + `hero.js`)
Ported from the `kivi-human-machine-vscode` demo, without GSAP or Three.js.

**Layout**

- **Copy:** centered. The overline reads "A different kind of growth partner". The headline is "Human insight." in white and "Machine momentum." in lime. Below them sit the lead paragraph and the "Request my free stack map ↗" call-to-action, which links to the hub.kivimedia.co form.
- **Hands:** a human hand (`hm-human.webp`) enters from the left and a robotic hand (`hm-machine.webp`) from the right. They sit in the lower half of the hero, 60vw wide.
- **Background:** `hm-atmosphere.webp` (blurred 13px) with a dark gradient, a warm/teal color wash, and a vignette that fades into the next section.

**Interaction**

- **Hover or tap** the hands area (`#hm-scene`) to add `.is-on` to the hero:
  - each hand glides `min(7.1vw, 135px)` toward the center, over 3.2s (2.7s back);
  - the background zooms from 1.045 to 1.13 over 3.8s;
  - the fingertip spark brightens (opacity 0.28 to 0.93, scale 1.5).
- **Touch screens:** taps toggle the connection. There is no on-screen hint label, and the hero has no footer line or scroll cue.
- **Spark:** always pulses gently (brightness 1 to 1.5, 1.7s).

**Dust**

- One 2D canvas of 250 points (115 on phones), mostly warm, some teal.
- It drifts in slow 3D rotation at about 30fps and pauses when offscreen or when the tab is hidden.
- With reduced motion it shows as a single still frame.

**Assets**

- The original PNGs were converted to WebP (3.5 MB down to 350 KB).
- The background is preloaded, and the preloader counter waits for it.

### Hero entrance
| Element | Effect | Delay | Duration |
|---|---|---|---|
| Background | clip-path `inset(100% 0 0 0)` to 0, scale 1.14 to 1 | 0 | 2.2s `--fx-wipe` |
| Headline lines (2) | rise 112% to 0, 5° to 0° | 0.15s + 0.11s each | 1.45s `--fx-expo` |
| Hands | slide in 16vw from each side and fade in | 0.55s / 0.7s | 1.9s `--fx-expo` |
| Overline | decode (scramble) | 0.65s | ~1s |
| Body + buttons | fade up 12px | 0.75s / 0.95s | 0.9s |

On scroll (desktop only), the hero content drifts up at 0.22× scroll speed and fades to 10% opacity. The image keeps its existing parallax (`app.js`).

### Section panel transitions
- **Where:** applied wherever the background flips between dark and light (luminance gap over 0.3).
- **Standard panel:** the entering section is clipped to `inset(0 7% 0 7% round 72px 72px 0 0)` (4% and 32px on phones). This eases to a full-bleed rectangle as its top travels from the bottom of the screen to about 5% from the top.
- **Final CTA (`#contact`):** rises from the bottom instead: `inset(100% 0 0 0 round 72px 72px 0 0)` to 0 (32px corners on phones). Its background matches the hero: the blurred `hm-atmosphere.webp` with a dark grade, plus the same orange and teal dust canvas (`hero.js` now runs the dust for both the hero and `.final`).
- **Background trick:** while a panel animates, `body` takes the previous section's color, so the exposed corners match the section above.

### Reveals
- **`.reveal`:** fades and rises 46px, scale 0.975 to 1, over 1.1s `--fx-expo`. The trigger is an IntersectionObserver at threshold 0.12 (`app.js`).
- **Stagger:** sibling `.reveal` elements stagger by 90ms.
- **Headings and quote:** section h2s and the testimonial quote are split into words. Each word rises through a mask (112% and 4° to 0), with a 38ms stagger.
- **Overlines:** decode from random glyphs to text at 60% visibility. Screen readers get the plain text through a hidden copy.
- **Era photos:** clip up from the bottom with a 1.28 to 1 scale, 1.35s.

### Scroll-lit text (`data-lit`)
- **Effect:** each character goes from opacity 0.2 to 1 as the paragraph scrolls. Progress runs from "top at 80% of the screen" to "bottom at 20%", over an 8-character soft edge.
- **Where it's used:** the `#process` lede.
- **To add it:** put `data-lit` on any paragraph.

### The new reality sequence (`sequence.css` + `sequence.js`)
Two pinned scenes inside `#change`. They take their cue from the Autopilot step sequence.
- **Headline scene** (`.cx-intro`, 250svh tall, sticky 100svh stage):
  - The timeline runs from "section top at 55% of the screen" until the pin releases.
  - **0–12%:** "THE NEW REALITY" rises in.
  - **12–44%:** "Don't fight change." comes in word by word.
  - **46–80%:** "Make it your advantage." comes in word by word.
  - **80–95%:** the lede, then the link.
  - Words rise inside an overflow mask (`.cx-w > .cx-wi`).
  - This overline is excluded from the decode effect in `fx.js`.
- **Steps scene** (`.cx-steps`, 400svh tall, sticky full-bleed stage):
  - Marketing (`event.webp`), then Sales (`florist.webp`), then Operations (`workflow.webp`).
  - Each image wipes up from the bottom around its step boundary (clip-path), over 68% of a screen of scroll. The next title arrives just before the halfway point, as the wipe covers the old one.
  - The incoming image settles from a slight zoom, and the outgoing image is pushed up 9%.
  - The active step gets `.is-active`, which brings in its tag, title and copy, plus glass chips staggered by `--c`, and draws its arc and sparkline.
  - **Rail:** a left rail of pill buttons (the active one reads "Step 0N" and fills with progress) jumps to each step.
  - **Dashes:** on the right, desktop only.
  - Phones: the rail moves to the top and only the first two chips show.
- **No JS or reduced motion:** `.cx-on` is never added, so the section shows the full headline and three stacked image cards.
- **Chip copy is illustrative:** no numbers or claims.

### Results (`results.css` + `results.js`)
Modelled on the sequence after step 3 on launch.joinautopilot.com.
- **Growth scene** (`.rs-scene`, 330svh tall, sticky full-bleed stage):
  - **Photo:** `balloons.webp`, graded dark, pulls back from scale 1.24 to 1.06.
  - **Curve:** an SVG revenue curve draws with scroll (from 3% to 58% progress). A glass fill under it is clipped to the tip, and a white marker (with a fading drop line) rides the tip.
  - **Figure:** counts from $1.20M to $1.8M. Once it's grown, the lime "+50% revenue" pill and the source note appear.
  - **Headline:** after 50%, "Change looks better / when it pays off." arrives word by word at the bottom right.
  - **Shrink (67–93%):** the scene insets to a rounded card (`clip-path: inset(... round 32px)`).
  - **CTA bar (from 73%):** a glass bar rises with "What would a $600K difference change for you?" and the stack-map CTA. The headline fades as the bar arrives.
  - **Phones:** the curve runs in a band between the figure and the headline, the marker is hidden and the stroke is thicker.
- **Ruled split** (`.rs-split`): big Anton statements in ruled rows on the left; a sticky rounded image on the right crossfades to the row in the middle of the screen. Phones show each row's image inline.
- **No JS or reduced motion:** `.rs-on` is never added, so the card shows the final state (full curve, $1.8M, pill, headline) with the bar under it.
- **Figures:** $1.2M → $1.8M (+50%, $600K) are still marked as pending confirmation, in the scene's note.

### Solutions zoom window (`#solutions`)
- **Inspiration:** the hero of wearetheromans.com (a slanted video box set inside a giant headline that grows to full screen). This is our own version, built with photos.
- **Headline:** "BUILT FOR [window] THE WAY" in white, then "BUSINESS ACTUALLY WORKS." in lime with a slight slant, centred. The window is a 1.7em × 0.74em slot slanted 12°.
- **Window:** a slow reel of `workflow.webp`, `florist.webp` and `event.webp` (crossfade every 3.5s, each zooming 1.2 → 1.05).
- **Zoom:** pinned for 330svh (290svh on phones). From 5% to 68% of the scroll, the window grows from its slot to the full stage. It is a full-size layer scaled down and clipped to the slot's parallelogram, so the whole picture shows at every size. The slant straightens to 0, "Built for" and "the way" are pushed off to the sides, and the lime line and overline fade.
- **Over the image:** the image darkens (58–74%), then the lede (large, white, centred) and the "Discuss your challenge" bar rise in at 70%.
- **Reduced motion or no JS:** the headline with a still photo in the slot, then the lede and the CTA bar.

### Horizontal process cards ("How we work")
- **Layout:** the whole section is one pinned horizontal run of eight slides: the headline ("How we work / AI does the heavy lifting. People make the calls."), six huge process cards, then a closing slide with the lede and the "Start the conversation" button. Slides are 66vw wide (up to 1040px; 80vw on phones) and up to 64svh tall, with the active slide centred. Each slide gets about 0.8 screens of scroll (0.7 on phones).
- **Pacing:** each card lands and holds. The move between cards uses the middle 80% of that card's scroll, eased, with scroll weight.
- **Impact:** the track leans slightly with speed (up to ±3°). Slides off centre turn in 3D (up to 16°), shrink by 8% and dim (the headline and closing slides fade instead). When a card lands, its outlined number glides in from the right, the title wipes in, the text rises and a ring flashes around the card. When the closing slide lands, the lede rises and the button fades in. There is no counter or progress line.
- **Styling:** white, ink and white cards alternate, and the last card ("It runs.") is lime. Numbers are outlined in Anton.
- **Reduced motion or no JS:** the headline, then a static grid of cards (3 columns, 2 on tablets, 1 on phones), then the lede and button.

### Product filter morph
Switching categories runs a View Transition, so cards that stay slide to their new spots and new cards fade up. Browsers without the API keep the original fade-in.

### Footer (`footer.css` + `footer.js`)
Inspired by the footer on wearetheromans.com.
- **Layout:** brand lime (`--lime`) with ink (`--bg`) type and ink hairlines at 28%, at least one screen tall. The button is ink with lime text. Nav links underline on hover.
  - **Giant headline:** "LET'S TALK" in Anton (self-hosted `anton-latin.woff2`, SIL OFL), fitted edge to edge by JS. It links to the booking form.
  - **Ruled three-column grid:** a lead line with a "Book a 20-minute call" button; large condensed nav links; "Start here" with the stack-map link.
  - **Bottom bar:** "KIVI MEDIA" wordmark, Privacy Policy (the official page on kivimedia.co, new tab), Terms (`terms.html`) and copyright.
- **Curtain reveal:**
  - `main` sits above the footer (z-index 1, and inherits the body colour so the section panels still work).
  - The footer starts tucked underneath and rises at half speed, so the page lifts off it.
  - **Phones** (footer taller than the screen): an 80px tuck that settles over the first 400px.
- **Letter rise:** the headline letters rise from a mask, staggered by 55ms, once most of the word is uncovered.
- **Header:** the fixed header slides up out of view once the footer reaches the top of the screen, and comes back if it gets focus.
- **Reduced motion:** no parallax and no letter rise.

### Execution (`#execution`)

- **Background:** a sticky canvas of hero-colored dust (320 points, 140 on phones, about 30fps, paused offscreen). It drifts with parallax, and the faster you scroll, the more the points stretch into vertical streaks.
- **Column lines:** five thin vertical rules (page edge, 25%, 50%, 75%, right edge) draw down as the section enters. Phones keep three.
- **Headline:** "THE WORLD" slides in from the left. The letters of "MOVES FAST." rush in from the right with skew and blur, staggered by 42ms. "SO DO WE." (lime) comes in from the right, then the lede fades up.
- **Staircase:** Prototype, Test, Refine, Build step down and to the right. As each one enters, a lime smear sweeps under it, the word wipes in, and the paragraph rises.
- **Proof:** the 208 / 300 counters and the activity grid, unchanged.
- **Reduced motion:** a single still frame of dust, with everything in its final state.

### Our evolution (`#about`)

- **Scene:** pinned for 340svh (300svh on phones). One full-width card replaces the two side-by-side era cards.
- **Flip:** the card is cut into 10 vertical slices (6 on phones). From 10% to 76% of the scroll they turn over left to right in 3D, lifting toward the viewer and darkening edge-on, so the 2015–2016 photo becomes the Today photo. A dark backing fills the gaps.
- **Year:** the big number counts up with the flip (2015–2016, 2016 … this year, then TODAY), rolling in on each change. It turns lime once past halfway, when the label and description swap to "The next chapter".
- **What changed:** a glass panel on the card with three split-flap rows (Podcast → AI integration, Online school → Custom software, Community → Business systems), each flipping in turn.
- **Accessibility:** the real era text stays in the DOM, visually hidden. The animated copy layer is `aria-hidden`.
- **Reduced motion or no JS:** the two era cards side by side, with "What changed" as a plain list underneath.

## Reusable components

- **`.button.primary`:** lime pill with dark text, min-height 52px, 18px text, 700 weight. It stays still on hover; only the color lightens.
- **`.button.secondary`:** outline pill that fills ivory on hover.
- **`.button.dark-button`:** ink pill, used on light sections.
- **`.text-link`:** bold, underlined with a 1px border, optional lime `.link-dot`.
- **`.overline`:** 18px, `.1em` tracking (hero `.16em`), 700 weight, lime on dark, olive `#55603d` on light.
- **`.reveal`:** add it to anything that should animate in.
- **`data-lit`:** opt-in attribute, see the motion system above.

## Files

```
src/index.html   sections and copy (+ preloader markup, inline preloader gate in <head>)
src/styles.css   brand, layout, responsive rules, base reveals
src/app.js       header state, progress bar, hero parallax, counters, filters, menu, FAQ
src/motion.js    the Jeez design standard: shared scroll weight, real-resize helper
src/motion.css   phone rules for pinned scenes: address bar, short screens
src/fx.css       transition layer styles
src/fx.js        transition layer behaviour
src/hero.css     hero: human × machine layout, hands, spark, responsive rules
src/hero.js      hero: hover/tap connect + canvas dust
src/sequence.css the new reality: pinned headline + 1-2-3 steps
src/sequence.js  the new reality: word-by-word + step scroll driver
src/results.css  results: growth scene, card shrink, CTA bar, ruled split
src/results.js   results: curve/number scroll driver, word reveal, sticky image swap
src/execution.css execution: dust layer, column lines, headline, staircase
src/execution.js  execution: scroll-reactive dust, letter split, step reveals
src/evolution.css our evolution: static cards, sliced flip scene, split-flap ledger
src/evolution.js  our evolution: slice builder, cover fit, scroll timeline, year counter
src/solutions.css solutions: headline + slanted slot, zoom layer, photo reel, overlay
src/solutions.js  solutions: slot measuring, scale + clip-path zoom timeline
src/process.css   how we work: headline / cards / closing slides, pinned horizontal track, landing impact
src/process.js    how we work: track sizing, scroll timeline with dwell, tilt/skew, landing
src/footer.css   footer: giant fitted headline, ruled grid, curtain reveal
src/footer.js    footer: headline fit, parallax reveal, letter rise, header hide
src/terms.html   website terms; src/legal.css is its plain reading layout
src/type.css     display type: Anton titles site-wide, sizes, mask padding
src/anton-latin.woff2  Anton display font (all titles)
src/brand.css    color study: original brand layer + the switch
src/brand.js     color study: switch behaviour
src/ubuntu-bold-latin.woff2, src/open-sans-latin.woff2  original brand fonts (load only in that version)
src/hm-*.webp    hero images (human hand, machine hand, atmosphere)
scripts/         dev server, build (copies src → dist), source check
```

## Open items before launch

These are carried over from the README.

- **Terms:** the text in `terms.html` is a draft. The client (ideally with a lawyer) must approve it, and decide on governing law and the legal company name.
- **Booking link:** "Book a 20-minute call" still points to the V3 booking form.
- **Solutions cards (hidden for now):** the filters and product cards in `#solutions` carry the `hidden` attribute until the card design is reworked, so the section shows only the headline, intro and CTA. To bring them back, remove `hidden` from `.filters` and `#product-panel` in `index.html`. The product panels are workflow illustrations, not real screenshots.
- **JNM Events figure:** the revenue figure and the repository-activity numbers need permission and attribution.
- **Execution step copy:** the four short Prototype / Test / Refine / Build paragraphs are new and need approval.
- **Mobile testing:** test mobile scroll performance on real devices, especially the panel clip-paths and the pinned scenes (evolution flip, process cards).
