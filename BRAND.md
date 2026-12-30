# Kivi Media brand style guide

The site uses the **original Kivi Media colors everywhere**. The client dropped the lime version on 30 December 2026. What is still being compared is the **font**: two options of one page with identical colors, layout, copy, images and motion.

| | Option 1: Original font | Option 2: New font (default) |
|---|---|---|
| Turned on by | `html[data-brand="original"]` | nothing, it is the base site |
| Font rules live in | `src/brand.css` | `src/type.css` |
| Titles | Ubuntu Bold, sentence case | Anton, uppercase |
| Body | Open Sans | Arial / Helvetica |
| Colors | original Kivi Media | original Kivi Media |

## Rules

1. **No lime, anywhere.** `npm run check` fails if it comes back.
2. **Never mix the fonts.** No Anton in option 1; no Ubuntu or Open Sans in option 2. Only the switch shows both.
3. **Colors apply to both options.** They live in `src/brand.css` under `html:root`. To tweak one, change its token there, then update this file and the matching fallback in `src/styles.css`.
4. **The house rules cover both options:** no text under 18px, and CTA buttons never move on hover.
5. **Text contrast is at least 4.5:1**, or 3:1 for titles of 24px and up.

## Original Kivi Media brand

### Three color rules

1. **The base is dark:** near-black `#121419`, never pure `#000000`.
2. **Teal is for cards and highlights** only.
3. **Every main CTA is yellow**, and nothing else is. A second button beside it, and the smaller product cards, use the white outline (`.button.ghost`).

### Colors from kivimedia.co

Read from the live site on 28 December 2026.

| Token | Hex | Source | On this site |
|---|---|---|---|
| `--km-yellow` | `#f7c539` | the K in the logo | every CTA button |
| `--km-teal` | `#237e8a` | site stylesheet | cards, pills, FAQ icons, footer |
| `--km-turquoise` | `#50cdd9` | the M in the logo | highlighted text and numbers on dark |
| `--km-grey` | `#f5f5f5` | site stylesheet | light sections |
| `--km-text` | `#333333` | site headings | text on light sections |

The logo is a marble texture, so its yellow and turquoise are the typical color of each letter, sampled from the image. If the client has official hex values, use those instead.

### Our own shades (not official)

| Token | Hex | Why |
|---|---|---|
| `--km-black` | `#121419` | dark sections, photo overlays, text on yellow |
| `--km-black-soft` | `#1c1f27` | dark cards |
| `--km-teal-dark` | `#1b6570` | small labels on light sections, cards over photos |
| `--km-yellow-light` | `#ffd968` | CTA hover |
| `--km-mist` | `#c3c8cf` | secondary text on dark |
| `--km-rule` | `#cfd3d8` | hairlines on light sections |

`--km-black-rgb` repeats `--km-black` as numbers for the overlays. Change both together. The hero's bottom fade also has the near-black written out.

### Which color goes where

- **CTA, everywhere:** near-black text on yellow. Hover: yellow-light, with no movement.
- **Second line of a headline on dark:** turquoise. Don't use teal for text on near-black; it is too dark to read at small sizes.
- **Small labels:** turquoise on dark, teal-dark on light.
- **Process cards:** white and teal alternate.
- **Cards over photos:** see-through teal-dark with white text.
- **Particles:** orange `255,150,69` and teal-green `46,237,166` (`hero.js`, `execution.js`).
- **Quotes section and footer:** teal with white text. Quote cards are white; the footer button is yellow.
- **Transformation cards:** white, with "Before" in light grey and "After" in teal.

### Type: option 1

- **Titles and big numbers:** Ubuntu Bold in sentence case. The font face `Kivi Title` is scaled to 78%, because Ubuntu is much wider than Anton and the layout is shared. Use it only at 24px and up, so text never lands under 18px.
- **Buttons and small headings:** Ubuntu Bold at full size (`Kivi Button`), with .03em tracking.
- **Body, labels and navigation:** Open Sans 400 and 700 (`Kivi Body`).
- **Licenses:** Ubuntu Font Licence and SIL OFL. Both fonts are self-hosted.

### Type: option 2

- **Titles and big numbers:** Anton in uppercase (`src/type.css`), self-hosted, SIL OFL.
- **Everything else:** Arial / Helvetica.

### Left out on purpose

- **Navy `#393e56`, slate `#96a6bd`, clay `#bb7860`, taupe `#bbada1` and mint `#c0dbd3`.** kivimedia.co uses them, but the first round with navy lost the dark feel.
- **Bright blue `#2ea3f2`** ("Ruthless Results" banner). This is the Divi theme's default blue.
- **Square buttons.** kivimedia.co uses square corners; both options keep pills so the comparison is only about type.
- **Lato.** It is a minor third font on kivimedia.co.
