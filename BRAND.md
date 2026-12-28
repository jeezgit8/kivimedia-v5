# Kivi Media brand style guide

The site is in a **color study** with two versions of one page. Layout, copy, images and motion are identical; only color and type change.

| | Proposed color (default) | Original Kivi Media brand color |
|---|---|---|
| Turned on by | nothing, it is the base site | `html[data-brand="original"]` |
| Lives in | `src/styles.css` and the section stylesheets | `src/brand.css` only |
| Mood | near-black with electric lime | near-black with teal highlights and yellow buttons |
| Titles | Anton, uppercase | Ubuntu Bold, sentence case |
| Body | Arial / Helvetica | Open Sans |

## Rules

1. **Never mix the two.** No lime or Anton in the original version; no brand teal, yellow or Ubuntu in the proposed one.
2. **The proposed version stays as it is.** Color-study work must not edit the existing stylesheets.
3. **Original colors come from the tokens** at the top of `src/brand.css`. To tweak a color, change its token, then update this file.
4. **The house rules cover both versions:** no text under 18px, and CTA buttons never move on hover.
5. **Text contrast is at least 4.5:1**, or 3:1 for titles of 24px and up.

## Original Kivi Media brand

### Three rules for this version

1. **The base is dark:** near-black `#121419`, never pure `#000000`.
2. **Teal is for cards and highlights** only.
3. **Every CTA is yellow**, and nothing else is.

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
- **Particles:** orange `255,150,69` and teal-green `46,237,166`, the same in both versions (`hero.js`, `execution.js`).
- **Footer:** teal with white text and a yellow button.

### Type

- **Titles and big numbers:** Ubuntu Bold in sentence case. The font face `Kivi Title` is scaled to 78%, because Ubuntu is much wider than Anton and the layout is shared. Use it only at 24px and up, so text never lands under 18px.
- **Buttons and small headings:** Ubuntu Bold at full size (`Kivi Button`), with .03em tracking.
- **Body, labels and navigation:** Open Sans 400 and 700 (`Kivi Body`).
- **Licenses:** Ubuntu Font Licence and SIL OFL. Both fonts are self-hosted.

### Left out on purpose

- **Navy `#393e56`, slate `#96a6bd`, clay `#bb7860`, taupe `#bbada1` and mint `#c0dbd3`.** kivimedia.co uses them, but the first round with navy lost the dark feel.
- **Bright blue `#2ea3f2`** ("Ruthless Results" banner). This is the Divi theme's default blue.
- **Square buttons.** kivimedia.co uses square corners; both versions here keep pills so the comparison is about color and type.
- **Lato.** It is a minor third font on kivimedia.co.

## Proposed brand

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#0b0d0e` | dark sections |
| `--surface` | `#151719` | dark cards |
| `--lime` | `#c3ff35` | accent text, main buttons, footer |
| `--light` | `#f3f4ef` | light sections |
| `--ink` | `#151817` | text on light |
| `--muted` | `#acb0ad` | secondary text on dark |

Titles are Anton in uppercase; everything else is Arial / Helvetica. Main buttons are dark text on lime. Full details are in [SPEC.md](SPEC.md).
