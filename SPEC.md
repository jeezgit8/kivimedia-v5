# Kivi Media V4 — Build Spec

A one-page marketing site for Kivi Media: AI, marketing and sales systems for event businesses. Plain HTML, CSS and JavaScript. No framework, no npm runtime dependencies, no animation libraries. Title: "Kivi Media | AI, marketing and sales systems for event businesses".

**The copy is the client's.** It comes from "Kivi Media homepage copy" (PDF, received 30 December 2026). Quotes are word for word: never edit them.

Use this file as the brief when changing or rebuilding the site: every value below matches the source in `src/`.

## House rules

`npm run check` enforces both rules, and any change that breaks them fails.

1. **No text smaller than 18px, anywhere.** This applies to every `font-size` in every stylesheet, including the minimum inside `clamp()`. The body default is 18px.
2. **CTA buttons stay steady.** No hover movement on any call-to-action: no lift, slide, scale, magnetic pull or moving arrow. Hover may only change color, background, border or glow.

## Global styles

- **Colors:** the original Kivi Media palette, in both font options. The full palette and its rules are in [BRAND.md](BRAND.md); the tokens are at the top of `brand.css`. Site roles:
  - `--bg` `#121419`: dark sections, page background
  - `--surface` `#1c1f27`: dark cards
  - `--text` `#fff`: text on dark
  - `--muted` `#c3c8cf`: secondary text on dark
  - `--accent` `#50cdd9` (turquoise): overlines, `em` and highlighted numbers on dark
  - `--km-teal` `#237e8a`: cards, pills, footer
  - `--km-yellow` `#f7c539`: every CTA, and only CTAs
  - `--light` `#f5f5f5`: light sections
  - `--ink` `#333`: text on light
  - `--line` `rgba(255,255,255,.14)`: hairlines on dark
  - The earlier lime accent was removed at the client's request. `npm run check` fails if it comes back.
- **Fonts** (option 2, the default; option 1 is in [BRAND.md](BRAND.md)):
  - **Titles:** Anton (self-hosted `anton-latin.woff2`, SIL OFL, preloaded) in uppercase. This covers every h1/h2/h3, the big numbers (`.big-number`, `.metrics strong`, `.bar-value`, step numbers) and the footer display type.
  - **Everything else:** body copy, buttons, labels, overlines and the header wordmark stay in Arial / Helvetica.
  - **Where it lives:** all display-type rules are in `src/type.css`, loaded last. It uses `!important` only for family, weight, tracking and case.
  - **Line-height:** `.94` for h1/h2 and `1` for h3.
- **`em`** is not italic: it is accent text (turquoise on dark, teal on light), used for the second line of headings.
- **Layout:** `.wrap` is max width 1320px, with horizontal padding `clamp(22px, 4.8vw, 74px)` (22px on phones).
- **Motion tokens** (`:root` in `styles.css`), used by every transition on the site: one curve, `--ease` `cubic-bezier(.3,.1,.15,1)`; three speeds, `--t-ui` .25s (color and hover), `--t-out` .5s (things leaving or swapping) and `--t-move` .9s (everything that enters); and `--t-gap` 45ms between letters and words, doubled between blocks. `npm run check` rejects any other curve or duration.
- **Fluid type:** headings use `clamp()`, with sizes in `type.css`. For example, section h2 is `clamp(52px, 5.4vw, 88px)`, the hero h1 is `min(27.5vw, 41.8svh, 440px)` (set in `hero.css`) and "The new reality" is `clamp(56px, 7.2vw, 128px)`.
- **Breakpoints:** 1060px (tablet), 760px (phone) and 380px (small phone). Desktop-first `max-width` queries. The header switches to the menu button at 960px.

## Font study switch (`brand.css` + `brand.js`)

A temporary client-review tool with two font options for the same page. Both use the original Kivi Media colors. **[BRAND.md](BRAND.md) is the style guide**; read it before changing any color or font.

- **Option 1, original font:** `html[data-brand="original"]`. Ubuntu Bold titles in sentence case, Open Sans body. Its rules are scoped to that attribute in `brand.css`.
- **Option 2, new font** (default): Anton titles in uppercase, Arial body. No attribute is set.
- **Colors:** also in `brand.css`, scoped to `html:root`, so they apply to both options.
- **Switch:** fixed at the bottom right, one button per option. Phones show only the two "Aa" samples, and the switch fades out while text or a button is underneath. On larger screens it shrinks to two "Aa" samples only while it would cover a button, the Results headline, a step description or the footer links.
- **State:** `?brand=original` (option 1) or `?brand=proposed` (option 2) in the link wins, then `sessionStorage` key `kmV4Brand`, then option 2. The names are kept so links already shared still work. An inline `<head>` script applies it before first paint.
- **On switching:** fonts load first (1.5s at most), the reader keeps their place, then a `resize` event re-measures the scenes.
- **To remove it later:** delete `brand.js`, the switch markup and its styles, and the inline script; drop `brand.js` from `check.mjs`; then keep the chosen option's fonts. **Keep the colors in `brand.css`.**

## Section order

Sections alternate dark and light; the transition layer relies on that rhythm.

| # | Section | id | Theme |
|---|---|---|---|
| 0 | Preloader (once per session) | — | dark |
| 1 | Hero: "Everything is changing. Which playbook do you trust?" (J&M event photo) | `home` | dark + atmosphere |
| 1b | Number bar: four figures that count up | `proof` | dark |
| 2 | The new reality: word-by-word headline + pinned Marketing, Sales, Operations stories | `change` | dark |
| 3 | Results: J&M growth scene, then the six-card transformation deck | `results` | light |
| 4 | Speed: "208 projects. 300 days.", four builds, "And another 204." | `execution` | dark |
| 5 | Our story: one pinned card that flips from 2016 to today | `about` | light |
| 6 | Solutions: window zoom, then filters and ten product cards | `solutions` | dark |
| 7 | How we work: pinned horizontal run of 6 huge process cards | `process` | light |
| 8 | Meet Ziv: portrait with an opening hand of cards, facts, client quote | `ziv` | dark |
| 9 | In their words: moving row of six quotes | `voices` | teal |
| 10 | FAQ (accordion, one open at a time) | `faq` | light |
| 11 | Final CTA (hero atmosphere + particles, rises from the bottom) | `contact` | dark + atmosphere |
| 12 | Footer (giant LET'S TALK, curtain reveal) | `footer` | teal |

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

**One pace.** `kmPace` in `motion.js` sets how much scrolling each move costs, on every screen size: a card or step takes 0.8 of a screen (it moves for 75% of that, then holds), and a big scene (growth curve, 2016 to Today flip, Solutions zoom) takes 1.1 screens.

**When scenes stay still.** `kmStatic` is true with reduced motion and on phones held sideways (landscape, 500px tall or less). Every pinned scene then keeps its static layout, because it doesn't fit in that height. Turning the phone reloads the page to switch layout.

**Used by:** the "New reality" headline and steps, Results, the transformation deck, the Meet Ziv card fan, Our evolution, the Solutions zoom and the "How we work" cards. The section panel transitions and hero drift are attached to the page edge, so they follow the scroll directly.

**Address bar on phones:** `kmResize` ignores the bar hiding or showing, so nothing re-measures or jumps mid-swipe. Scene progress uses the height of the pinned stage, not `innerHeight`. Full-screen photo scenes are `100lvh` tall on touch screens, and content at the bottom is lifted by `--km-bar`.

**Short phones** (screen up to 700px tall, such as iPhone SE): one floating chip per step, no overline in Results, and tighter transformation cards.

### Preloader
- **When it plays:** once per browser session (`sessionStorage` key `kmV4Pre`). It never plays with reduced motion.
- **Before first paint:** an inline `<head>` script adds `html.fx-pre`, which locks scroll and pauses the hero animations. A 7s fallback timer clears it if `fx.js` never loads.
- **Letters:** "KIVI MEDIA" (MEDIA in turquoise) rises letter by letter through masks: 115% to 0 with a 6° tilt, `--t-move`, `--t-gap` stagger.
- **Counter and bar:** a counter (000–100) and a 2px turquoise bar follow real loading (hero image 60%, window load 40%). They are paced by an expo curve so the minimum is about 1.5s; the cap is 6s.
- **Exit:**
  1. Letters exit upward (`--t-move`).
  2. Five full-height shutters lift (`--t-move`, 90ms stagger).
  3. The hero starts 240ms into the lift.
- **Skip intro:** a button jumps straight to the exit.

### Hero — "Grow." (`hero.css` + `hero.js`)
**Layout**

- **Reference:** a premium editorial poster. "Grow" stands behind a businessman cutout, over client event photography. He is in front of the word and lowered, so the top of his head meets the middle of the letters.
- **Copy:** centered "Marketing · Sales · Operations" over the oversized "Grow" headline. Supporting copy explains that Kivi connects the website, AI and software for event businesses, followed by "Book a strategy call" (yellow, booking form) and "See the results" (outline, `#results`).
- **Background:** the J&M Events stage photo (`client-hero-jm.webp`) fills the hero with a soft blur and layered near-black/teal tint. A subtle turquoise spotlight separates the portrait from the scene; a bottom vignette keeps the overlaid copy readable and fades into the next section.
- **Portrait:** the supplied transparent businessman image (`businessman.webp`, 768×1152) is centered and shadowed. It sits inside `.hero-content`, between the headline (z 1) and the copy (z 3). The hero's bottom edge crops his legs, and a mask fades the lower body so the copy stays readable.
- **Composition:** three variables on `.hero-hm` drive the layout: `--word-top`, `--word` (font size, `min(27.5vw, 41.8svh, 440px)`; `min(37.4vw, 37.4svh)` up to 850px) and `--man` (portrait height, `min(100svh, 1080px)`). The portrait position is calculated from them, so the overlap holds at every size. The category line is centered above the word. The hero is `100svh` (600px minimum, 1150px maximum), so the word, portrait, copy and both buttons fit in the first screen. Option 1 raises its lowercase word by .1em.
- **Motion:** the background follows the existing page-edge parallax. There are no interactive hands or hover/tap scene.

**Dust**

- One 2D canvas of 250 points (115 on phones), mostly warm, some teal.
- It drifts in slow 3D rotation at about 30fps and pauses when offscreen or when the tab is hidden.
- With reduced motion it shows as a single still frame.

**Assets**

- The transparent businessman cutout and client event photo are preloaded; the preloader counter waits for the cutout.
- Reuse and editing rights for the client-site photography below were confirmed by the client.
- `businessman.webp` is the client-provided transparent PNG, optimized as WebP for the hero.

### Hero entrance
| Element | Effect | Delay | Duration |
|---|---|---|---|
| Background photo | clip-path `inset(100% 0 0 0)` to 0, scale 1.14 to 1 | 0 | `--t-move` |
| Oversized headline | rises 112% to 0, 5° to 0° | 0.15s | `--t-move` |
| Body + buttons | fade up 12px | 0.45s | `--t-move` |

On scroll (desktop only), the hero content drifts up at 0.22× scroll speed and fades to 10% opacity. The image keeps its existing parallax (`app.js`).

### Section panel transitions
- **Where:** applied wherever the background flips between dark and light (luminance gap over 0.3).
- **Standard panel:** the entering section is clipped to `inset(0 7% 0 7% round 72px 72px 0 0)` (4% and 32px on phones). This eases to a full-bleed rectangle as its top travels from the bottom of the screen to about 10% from the top, on the `kmSmooth` curve.
- **Final CTA (`#contact`):** rises from the bottom instead: `inset(100% 0 0 0 round 72px 72px 0 0)` to 0 (32px corners on phones). Its background uses a separate 84 West Events outdoor photo with a dark grade, plus the same orange and teal dust canvas (`hero.js` runs the dust for both the hero and `.final`).
- **Background trick:** while a panel animates, `body` takes the previous section's color, so the exposed corners match the section above.

### Reveals
- **`.reveal`:** fades and rises 46px, scale 0.975 to 1, over `--t-move`. The trigger is an IntersectionObserver at threshold 0.12 (`app.js`).
- **Stagger:** sibling `.reveal` elements stagger by 90ms.
- **Headings and quote:** section h2s and the testimonial quote are split into words. Each word rises through a mask (112% and 4° to 0), with a `--t-gap` stagger.
- **Overlines:** decode from random glyphs to text at 60% visibility. Screen readers get the plain text through a hidden copy.

### Number bar and counters (`proof.css` + `proof.js`)
- Any element with `data-num` counts up once (1.5s, ease-out) when 60% visible. Options: `data-from`, `data-dec`, `data-pre`, `data-suf`. It ends on the exact text in the HTML.
- **One pace.** `kmPace` in `motion.js` sets how much scrolling each move costs, on every screen size: a card or step takes 0.8 of a screen (it moves for 75% of that, then holds), and a big scene (growth curve, 2016 to Today flip, Solutions zoom) takes 1.1 screens.

**When scenes stay still.** `kmStatic` is true with reduced motion and on phones held sideways (landscape, 500px tall or less). Every pinned scene then keeps its static layout, because it doesn't fit in that height. Turning the phone reloads the page to switch layout.

**Used by:** the number bar and the Meet Ziv facts.

### The new reality sequence (`sequence.css` + `sequence.js`)
Two pinned scenes inside `#change`.
- **Headline scene** (`.cx-intro`, 220svh): the overline rises (0–12%), "You can't fight the storm." arrives word by word (12–44%), then "You can sail through it." (46–80%), then the lede and link (80–95%). This overline is excluded from the decode effect.
- **Steps scene** (`.cx-steps`, 340svh): Marketing (`client-carolina-balloons.webp`), Sales (`client-84west-event.webp`), Operations (`crew.webp`).
  - Each image wipes up from the bottom around its step boundary, over 60% of a screen of scroll.
  - The small tag names the area. The h3 is the client's line, one sentence per line on desktop.
  - The active step brings in its copy and its floating labels, staggered by `--c`.
  - **Rail:** pill buttons jump to each step. On phones the rail moves to the top and only the first two labels show.
- **No JS or reduced motion:** the full headline and three stacked image cards.

### Results (`results.css` + `results.js`)
- **Growth scene** (`.rs-scene`, 300svh): J&M Events' corporate conference production photo (`client-jm-conventions.webp`) pulls back from scale 1.24 to 1.06 while the revenue curve draws (3–58%).
- **The headline is the counter:** "From $1.26M" stays, and "to $1.8M." counts up with the curve. Screen readers get the final text.
- **Pill:** "+43% revenue" appears at the end ($1.8M / $1.26M = 1.43).
- **Card and bar (from 60%):** the scene shrinks to a rounded card, and a glass bar rises with the J&M story and "See the AV stories" (zivraviv.com/av).
- **No JS or reduced motion:** the final state, with the bar underneath.

### Transformation deck (`.tc-scene`, `proof.css` + `proof.js`)
- **Pinned stack** of six cards under "They changed. Look what happened." Each card gets about 0.66 screens of scroll, with a short dwell.
- **Photo backdrops:** each card's top panel uses a distinct fitting real image: Carolina Balloons, 84 West, In The Mix event photography, ProGobo, a corporate office and an In The Mix host. All six share one near-black overlay (50% to 80%), so they read as a set.
- **Move:** the next card rises over the last with scroll weight. The card beneath shrinks 3.5%, lifts 13px and dims.
- **Landing:** the big number wipes in from the left and the teal "After" panel wipes up beside "Before".
- **Numbers keep their case** in the Anton option ("5.8s", "~$10k").
- **No JS or reduced motion:** a two-column grid (one on phones).

### Solutions zoom window (`#solutions`)
- **Inspiration:** the hero of wearetheromans.com (a slanted video box set inside a giant headline that grows to full screen). This is our own version, built with photos.
- **Headline:** "PICK [window] THE PART" in white, then "OF YOUR BUSINESS THAT HURTS." in turquoise with a slight slant, centred. The window is a 1.7em × 0.74em slot slanted 12°.
- **Window:** the headline slot shows a J&M Events planning photo; the full-screen slow reel uses a different Carolina Balloons installation, `florist.webp` and a J&M Events conference-panel photo (crossfade every 3.5s, each zooming 1.2 → 1.05).
- **Zoom:** pinned for 270svh. From 5% to 70% of the scroll, the window grows from its slot to the full stage. It is a full-size layer scaled down and clipped to the slot's parallelogram, so the whole picture shows at every size. The slant straightens to 0, "Pick" and "the part" are pushed off to the sides, and the turquoise line and overline fade.
- **Over the image:** the image darkens (58–74%), then "Ten ways we can help. Start with one." rises in, centred, at 70%.
- **Reduced motion or no JS:** the headline with a still photo in the slot, then the lede.

### Product cards (`products.css`, filters in `app.js`)
- **Content:** ten real HTML cards in `index.html`: photo, name, label, headline, text, proof line, button. `data-cats` lists the filters each one belongs to.
- **Layout:** AV Sparks is the large first card with the yellow button. The other nine are a 3-column grid (2 on tablets, 1 on phones) with outline buttons.
- **Karaoke Madness** has no photo: six singers light up in turn.
- **Hover** zooms the photo slightly. The card and its button never move.

### Client photography

The local WebP assets are sourced from the named clients' public websites. Reuse and editing rights were confirmed by the client. The photos are used as documentary case imagery, not as depictions of Kivi's software.

- **Color grade:** every photo is graded by `node scripts/grade.mjs`, which pulls all of them toward the same black point, white point, mid-tone, warmth and color strength, then adds a trace of teal in the shadows and warmth in the highlights. The two cutout portraits get a lighter version to keep skin natural. The grade is in the files, so don't add `saturate`, `brightness` or `contrast` filters in CSS. For a new photo, put the original in `handoff/original-photos/` and run the script.
- `client-hero-jm.webp`: J&M Events stage production photo; hero.
- `client-jm-conventions.webp`: J&M Events corporate conference production photo (`Group-33299.webp`, 1549×826); revenue scene.
- `client-jm-meeting.webp` and `client-jm-hyatt.webp`: J&M Events meeting and conference-panel photos; Solutions slot and reel.
- `client-carolina-balloons.webp`: Carolina Balloons installation; Marketing story.
- `client-carolina-corp.webp`: Carolina Balloons birthday installation; transformation deck.
- `client-carolina-event.webp`: Carolina Balloons balloon arch; Solutions reel.
- `client-84west-event.webp`: 84 West Events dance-floor photo; Sales story.
- `client-84west-design.webp`: 84 West Events ballroom design; transformation deck.
- `client-84west-outdoor.webp`: 84 West Events outdoor gathering; final CTA.
- `client-itm-event.webp`: In The Mix outdoor venue photo (`venue-1024x576.png`, converted to WebP); transformation deck.
- `client-itm-host.webp`: In The Mix host photo; transformation deck.
- `client-itm-dj.webp`: In The Mix event/DJ photo (`fig2el-h-4f8963b6577a607b-1024x683.webp`); Booked Solid product card.
- `client-progobo.webp`: ProGobo's full-bleed event projection photo (`KM.webp`, 950×950); its transformation card.
- Product-card images are supporting photography, not screenshots of Kivi software.

### Corporate stock photography

- `today.webp`: real Unsplash conference-room photo; Our story's present-day scene. [Source photo](https://images.unsplash.com/photo-1497366811353-6870744d04b2).
- `corporate-office.webp`: Unsplash office corridor; the "Our own schools" transformation card. [Source photo](https://images.unsplash.com/photo-1497366754035-f200968a6e72).
- `business-workspace.webp`: Unsplash office lounge; the Own Your Stack product card. [Source photo](https://images.unsplash.com/photo-1524758631624-e2822e304c36).
- Unsplash photos are used under the [Unsplash License](https://unsplash.com/license).
- KM Hub and KM Boards use their separate product images (`p-hub.webp` and `p-boards.webp`); Own Your Stack uses `business-workspace.webp`.

### Horizontal process cards ("How we work")
- **Layout:** the whole section is one pinned horizontal run of eight slides: the headline ("How we work / AI does the heavy lifting. People make the calls."), six huge process cards, then a closing slide that repeats "People make the calls." with the "Start with a strategy call" button. Slides are 66vw wide (up to 1040px; 80vw on phones) and up to 64svh tall, with the active slide centred. Each slide gets about 0.8 screens of scroll (0.7 on phones).
- **Pacing:** each card lands and holds. The move between cards follows the shared pace (`kmPace`), with scroll weight.
- **Impact:** the track leans slightly with speed (up to ±3°). Slides off centre turn in 3D (up to 16°), shrink by 8% and dim (the headline and closing slides fade instead). When a card lands, its outlined number glides in from the right, the title wipes in, the text rises and a ring flashes around the card. When the closing slide lands, the line rises and the button fades in. There is no counter or progress line.
- **Styling:** white and teal cards alternate, and the last card ("It runs.") is teal. Numbers are outlined in Anton.
- **Reduced motion or no JS:** the headline, then a static grid of cards (3 columns, 2 on tablets, 1 on phones), then the closing line and button.

### Product filter morph
Switching categories runs a View Transition, so cards that stay slide to their new spots and new cards fade up. Browsers without the API keep the original fade-in.

### Footer (`footer.css` + `footer.js`)
Inspired by the footer on wearetheromans.com.
- **Layout:** teal (`--km-teal`) with white type and white hairlines at 40%, at least one screen tall. The button is yellow with near-black text. Nav links underline on hover.
  - **Giant headline:** "LET'S TALK" in Anton (self-hosted `anton-latin.woff2`, SIL OFL), fitted edge to edge by JS. It links to the booking form.
  - **Ruled two-column grid:** the tagline with a "Book a strategy call" button; six large condensed nav links in two columns (one on phones).
  - **Bottom bar:** "KIVI MEDIA" wordmark, Privacy Policy (the official page on kivimedia.co, new tab), Terms (`terms.html`) and copyright.
- **Curtain reveal:**
  - `main` sits above the footer (z-index 1, and inherits the body colour so the section panels still work).
  - The footer starts tucked underneath and rises at half speed, so the page lifts off it.
  - **Phones** (footer taller than the screen): an 80px tuck that settles over the first 400px.
- **Letter rise:** the headline letters rise from a mask, staggered by `--t-gap`, once most of the word is uncovered.
- **Header:** the fixed header slides up out of view once the footer reaches the top of the screen, and comes back if it gets focus.
- **Reduced motion:** no parallax and no letter rise.

### Execution (`#execution`)

- **Background:** a sticky canvas of hero-colored dust (320 points, 140 on phones, about 30fps, paused offscreen). It drifts with parallax, and the faster you scroll, the more the points stretch into vertical streaks.
- **Column lines:** five thin vertical rules (page edge, 25%, 50%, 75%, right edge) draw down as the section enters. Phones keep three.
- **Headline:** "208 PROJECTS." slides in from the left. The letters of "300 DAYS." (turquoise) rush in from the right with skew and blur, staggered by `--t-gap`, then the lede fades up.
- **Staircase:** Answer, Practice, Book, Sing step down and to the right, each with one real build. As each one enters, a teal smear sweeps under it, the word wipes in, and the paragraph rises.
- **Close:** "And another 204." beside a grid of 208 squares. Four are lit (the builds above); the other 204 fill in row by row.
- **Reduced motion:** a single still frame of dust, with everything in its final state.

### Our story (`#about`)

- **Scene:** pinned for 280svh. One full-width card replaces the two side-by-side era cards.
- **Flip:** the card is cut into 10 vertical slices (6 on phones). From 10% to 71% of the scroll they turn over left to right in 3D, lifting toward the viewer and darkening edge-on, so the 2016 photo (`school.webp`) becomes a modern corporate conference-room photo (`today.webp`). A dark backing fills the gaps.
- **Year:** the big number counts up with the flip (2016 … this year, then TODAY), rolling in on each change. It turns turquoise once past halfway, when the description swaps.
- **What changed:** a glass panel on the card with three two-line split-flap rows, each flipping in turn from what Kivi Media taught or rented to what it builds or owns now.
- **Accessibility:** the real era text stays in the DOM, visually hidden. The animated copy layer is `aria-hidden`.
- **Reduced motion or no JS:** the two era cards side by side, with "What changed" as a plain list underneath.

### Meet Ziv and the quotes (`people.css` + `people.js`)
- **Card fan:** Ziv was a magician, so a hand of five cards opens behind his cutout (`ziv.webp`) as the section scrolls in, with scroll weight (`--f` 0 → 1, up to ±58°).
- **Facts:** 120+ and 100,000+ count up; the book title is set large beside them.
- **Quotes:** two identical sets drift left over 60s. The row stops on hover, off screen and with the Pause button. The second set is hidden from screen readers.
- **Reduced motion or no JS:** the hand is open and the quotes wrap as a grid.

## Reusable components

- **`.button.primary`:** yellow pill with near-black text, min-height 52px, 18px text, 700 weight. It stays still on hover; only the color lightens.
- **`.button.ghost`:** outline pill with white text, for the second button beside a yellow one and the smaller product cards. Hover fills it slightly.
- **`.button.dark-button`:** the same yellow pill, used on light sections.
- **`.text-link`:** bold, underlined with a 1px border, optional turquoise `.link-dot`.
- **`.overline`:** 18px, `.1em` tracking (hero `.16em`), 700 weight, turquoise on dark, dark teal `#1b6570` on light.
- **`.reveal`:** add it to anything that should animate in.

## Files

```
src/index.html   sections and copy (+ preloader markup, inline preloader gate in <head>)
src/styles.css   brand, layout, responsive rules, base reveals
src/app.js       header state, progress bar, hero parallax, counters, filters, menu, FAQ
src/motion.js    the Jeez design standard: shared scroll weight, real-resize helper
src/motion.css   phone rules for pinned scenes: address bar, short screens
src/fx.css       transition layer styles
src/fx.js        transition layer behaviour
src/hero.css     client-photo hero, overlays, responsive rules
src/hero.js      hero and final CTA canvas dust
src/sequence.css the new reality: pinned headline + 1-2-3 steps
src/sequence.js  the new reality: word-by-word + step scroll driver
src/results.css  results: growth scene, card shrink, story bar
src/results.js   results: curve/number scroll driver
src/proof.css    number bar + transformation deck
src/proof.js     counters (data-num) + deck scroll driver
src/execution.css execution: dust layer, column lines, headline, staircase
src/execution.js  execution: scroll-reactive dust, letter split, step reveals
src/evolution.css our evolution: static cards, sliced flip scene, split-flap ledger
src/evolution.js  our evolution: slice builder, cover fit, scroll timeline, year counter
src/solutions.css solutions: headline + slanted slot, zoom layer, photo reel, overlay
src/solutions.js  solutions: slot measuring, scale + clip-path zoom timeline
src/products.css  solutions: the ten product cards
src/process.css   how we work: headline / cards / closing slides, pinned horizontal track, landing impact
src/process.js    how we work: track sizing, scroll timeline with dwell, tilt/skew, landing
src/people.css   Meet Ziv + moving quotes
src/people.js    card fan, quote row, pause button
src/footer.css   footer: giant fitted headline, ruled grid, curtain reveal
src/footer.js    footer: headline fit, parallax reveal, letter rise, header hide
src/terms.html   website terms; src/legal.css is its plain reading layout
src/type.css     display type: Anton titles site-wide, sizes, mask padding
src/anton-latin.woff2  Anton display font (all titles)
src/brand.css    brand colors (both options), option 1 fonts, the switch
src/brand.js     font study: switch behaviour
src/ubuntu-bold-latin.woff2, src/open-sans-latin.woff2  option 1 fonts (the switch's "Aa" sample also loads Ubuntu)
src/client-*.webp client-site photography used in the hero and case studies
scripts/grade.mjs the photo color grade: handoff/original-photos/ → src/
handoff/original-photos/ untouched originals of every photo on the site
scripts/         dev server, build (copies src → dist), source check
```

## Open items before launch

These are carried over from the README.

- **Terms:** the text in `terms.html` is a draft. The client (ideally with a lawyer) must approve it, and decide on governing law and the legal company name.
- **Booking link:** every "Book a strategy call" button still opens the V3 booking form. The copy says 20 minutes; zivraviv.com/av offers kivimedia.co/15 ("Book 15 minutes with Ziv"). The client must confirm the right link.
- **Product links:** no pages were found for TCE, Booked Solid, KM Hub, Booster Monster, KMBot, BloomLine or KM Boards, so those buttons go to `#contact`.
- **Photos:** `client-*.webp` are real client event photos. The others (crew, product cards, offices, the 2016 scene) are illustrative, not the named clients.
- **Permissions:** confirm that every named client, figure and quote may be published.
- **"208 projects":** the previous version said this number counts repositories, not finished client projects. Confirm the new wording.
- **Mobile testing:** test mobile scroll performance on real devices, especially the panel clip-paths and the pinned scenes (evolution flip, process cards).
