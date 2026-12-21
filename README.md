# Kivi Media V4

A portable export of the rebuilt Kivi Media V4 private preview. The website retains the current V4 design, copy, interactions, animated reveals, scroll progress, parallax, product-category filtering, FAQ, and optimized imagery.

## Quick start in VS Code

1. Extract this ZIP into a folder.
2. Open the **Kivi-Media-V4** folder in Visual Studio Code.
3. Open **Terminal → New Terminal**.
4. Install Node.js 20 or newer if it is not already installed.
5. Run:

```bash
npm install
npm run dev
```

Open the address shown in the terminal: **http://localhost:5173** (the server actually binds to 127.0.0.1). The development server automatically refreshes the browser when source files change. Press Ctrl+C to stop the server.

This project uses plain HTML, CSS, and JavaScript. There are no required third-party npm packages, API keys, backend services, or proprietary hosting dependencies.

## Project layout

```
Kivi-Media-V4/
├── src/
│   ├── index.html      # Homepage sections and copy
│   ├── styles.css      # Brand styling, responsive layouts, animations
│   ├── app.js          # Scroll, counters, solution filters, mobile menu and FAQ
│   ├── fx.css / fx.js  # Transition layer: preloader, masked type, section panels, reveals
│   ├── hero.webp       # Cinematic hero image
│   └── *.webp          # Optimized website visuals
├── scripts/
│   ├── serve.mjs       # Local development server / production preview
│   ├── build.mjs       # Generates dist/ from src/
│   └── check.mjs       # Source checks
├── .vscode/            # VS Code settings and build/dev/check tasks
├── package.json
├── package-lock.json
├── vercel.json
└── README.md
```

Edit **src/**, not the generated **dist/** directory. The images deliberately retain their original relative locations so the deployed V4 source remains byte-for-byte intact.

## Useful commands

- `npm run dev` — local editing at port 5173, with automatic browser reload.
- `npm run check` — checks JavaScript syntax, internal anchors, local assets and motion accessibility hooks.
- `npm run build` — copies the website into the production-ready **dist/** folder.
- `npm run preview` — serves the most recent production build at **http://localhost:4173**.

Run `npm run build` before `npm run preview`. VS Code's **Terminal → Run Task** also has development, build and check tasks.

## Deploy to Vercel

Create a **new project** for V4 so the existing V3 website is not overwritten. Push this project to your preferred Git repository and import it in Vercel. The provided vercel.json sets the build command to `npm run build` and the output directory to `dist`. Choose a static/Other framework preset if prompted.

No Vercel MCP connection is needed to run or edit this source locally. Deployment and custom domain setup are separate steps.

## Content and performance notes

- V4 is a lightweight reconstruction inspired by V3's animations, not a copy of the original V3 source. It does not require GSAP or Three.js.
- The project uses native scroll, Intersection Observer, CSS transitions/transforms, optimized WebP assets, and a reduced-motion preference.
- The booked-call link currently points to the existing V3 booking form. Replace it with the final booking URL when approved.
- The product panels are labeled illustrative workflows, not actual product screenshots. Replace these with verified product screenshots and update descriptions when approved.
- Confirm permission, timeframes and attribution for the JNM Events revenue figure and repository activity before public launch, and test mobile scroll performance on real devices.
- This export contains no ChatGPT Sites-specific hosting configuration, credentials, or private site authentication.
