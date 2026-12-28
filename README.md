<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/banner-light.svg" />
    <img src="./assets/banner-light.svg" width="100%" alt="Pebblicons: 4-style rounded superellipse and ink-trap icon system, foundry studio, and CLI" />
  </picture>
</p>

<p align="center">
  <a href="#quick-start"><img src="https://img.shields.io/badge/Quick%20Start-0B7A6E?style=flat&logo=vite&logoColor=white" alt="Quick Start" /></a>
  <a href="#cli-usage"><img src="https://img.shields.io/badge/CLI%20Usage-161616?style=flat&logo=gnubash&logoColor=white" alt="CLI Usage" /></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/Contributing-595854?style=flat&logo=opensourceinitiative&logoColor=white" alt="Contributing" /></a>
</p>

Pebblicons is an open-source icon library and local design foundry built on rounded `24x24` superellipse geometry and crisp ink-trap negative space. Every icon ships in four synchronized styles (`Solid`, `Hybrid`, `Bulk`, and `Line`), alongside a browser catalog, a Light/Dark UI stress tester, an optical QA linter, a single-source spec compiler, and a local CLI.

## The four styles

| Style | Visual weight | Best used for |
| :--- | :--- | :--- |
| `solid` | 100% fill with carved negative-space cutouts | Dense `16px` status badges, table actions, compact indicators |
| `hybrid` | 75% solid silhouette with 25% soft bulk accent | Default UI style, active navigation items, balanced Light/Dark contrast |
| `bulk` | 65% tonal base with 35% solid focal anchor | Calm empty states, onboarding cards, cohesive social button kits |
| `line` | Rounded superellipse stroke with ink-trap gaps | Inactive navigation items, airy forms, adjustable line weights (`1.25px` to `2.25px`) |

## What is included

- **114 icons (456 compiled variants):** 90 everyday interface, communication, file, security, time, commerce, and developer icons plus 24 common social and web brand marks (`github`, `google`, `x`, `linkedin`, `youtube`, `instagram`, `discord`, `tiktok`, `facebook`, `threads`, `bluesky`, `reddit`, `twitch`, `slack`, `figma`, `dribbble`, `spotify`, `whatsapp`, `telegram`, `apple`, `vercel`, `stripe`, `notion`, `linear`).
- **True multi-color brand marks:** `google`, `figma`, `slack`, and `instagram` use CSS custom properties (`--b1` to `--b5`) so they display official multi-color palettes in `Brand` and `Multi` modes and stay clean single-tone marks in `Mono` and `Accent` modes.
- **Single-source Pebble Spec compiler:** Define one canonical `PebbleSpec` (`silhouette`, `cutouts`, `secondary`, `bulkAnchor`, `outline`) and compile all four variants deterministically.
- **Optical QA linter:** Blocks saving invalid XML, unsafe SVG elements, and out-of-bounds shapes while flagging high primitive counts, thin strokes under `1.1px`, and unrounded rectangles on non-brand icons.
- **Live UI Stress Tester:** Preview icons side by side inside realistic Light (`#FFFFFF`) and Dark (`#0D1117`) app shells at `16px`, `18px`, and `20px`.
- **Dual-mode Create Icon Studio:** Works offline via Blueprint Prompt + Paste JSON + Reference Image Trace Overlay + Pebble Spec (`1 -> 4`), and enables optional live synthesis when `GEMINI_API_KEY` or `OPENAI_API_KEY` is placed in `.env.local`.
- **Multi-format exports:** Copy or download raw SVG, typed React TSX (4-variant `variant` prop or single), Vue 3 SFC, CSS mask tokens, and PNG (`64px` to `512px`).

## Quick start

Run the local catalog and Create Icon Studio:

```bash
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5178` to browse, filter, stress-test, export, and create custom icons.

To enable optional live AI synthesis inside the studio, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`. No key is needed for browsing, exporting, compiling `PebbleSpec` definitions, or using Blueprint Prompt mode.

## CLI usage

After building or compiling the catalog (`pnpm build`), pull icons directly into any project:

```bash
# List all brand marks
node bin/pebblicons.mjs list --category brands

# Export multi-variant React TSX components + index.ts barrel
node bin/pebblicons.mjs add home search github --variant all --format tsx --out ./src/icons

# Export CSS custom properties and mask utility classes
node bin/pebblicons.mjs add home search bell --variant hybrid --format css --out ./src/styles

# Export raw SVGs or Vue 3 SFC files
node bin/pebblicons.mjs add folder shield --variant line --format svg --out ./public/icons
node bin/pebblicons.mjs add mail lock --variant all --format vue --out ./src/components/icons

# Validate the full catalog against the Optical QA Linter
node bin/pebblicons.mjs lint
```

## Development commands

```bash
pnpm verify:catalog    # Run Optical QA Linter across all icons and variants
pnpm typecheck         # Type-check src/ and vite-plugins/
pnpm compile:catalog   # Emit dist-catalog/catalog.json and dist-catalog/pebblicons.css
pnpm build             # Type-check, build web catalog, and compile catalog artifacts
```

## Brand and trademark notice

Third-party social and company marks in `src/data/icons/socials-brands.ts` remain the trademarks of their respective owners. They are provided solely to identify those services and links in user interfaces.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the `PebbleSpec` authoring rules, optical grid contract, and verification steps.

## License

MIT License. See [LICENSE](./LICENSE).
