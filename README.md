<p align="center">
  <img src="./assets/banner.png" width="100%" alt="Pebblicons: 1,000+ rounded icons in six synchronized styles" />
</p>

<p align="center">
  <a href="#quick-start"><img src="https://img.shields.io/badge/Quick%20Start-0B7A6E?style=flat&logo=vite&logoColor=white" alt="Quick Start" /></a>
  <a href="#cli-usage"><img src="https://img.shields.io/badge/CLI%20Usage-161616?style=flat&logo=gnubash&logoColor=white" alt="CLI Usage" /></a>
  <a href="./docs/storyboard/STORYBOARD.md"><img src="https://img.shields.io/badge/Storyboard-3F3F3C?style=flat&logo=figma&logoColor=white" alt="Storyboard" /></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/Contributing-595854?style=flat&logo=opensourceinitiative&logoColor=white" alt="Contributing" /></a>
</p>

Pebblicons is an open-source library of **1,150+ rounded icons** where every icon ships in **six matched styles** (`Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, and `Bulk`). Swap styles between navigation, badges, empty states, and vibrant accents without mixing incompatible icon packs, then inspect, compare, and export everything from the built-in browser studio or CLI.

> **Actively growing:** New icons, categories, and brand marks are being added regularly. You can also build matching custom icons offline anytime inside the local studio.

## Preview

![Six synchronized Pebblicons styles, vibrant colour icons, and dark-mode brand marks](./assets/showcase-styles.png)

![Pebblicons browser catalog for searching, comparing, and exporting 1,152 rounded icons](./assets/showcase-foundry.png)

See the [Visual Storyboard (v0.2)](./docs/storyboard/STORYBOARD.md) for all 5 high-DPI interface frames and the `v0.1` vs `v0.2` comparison.

## Six synchronized styles

| Style | Visual weight | Best for |
| :--- | :--- | :--- |
| `Line` | Clean rounded outline with adjustable stroke (`1.25px` to `2.25px`) | Default UI navigation, forms, airy editorial layouts |
| `Solid` | Filled silhouette with crisp negative-space cutouts | Compact `16px` status badges, dense tables, primary actions |
| `Two-tone` | Soft translucent fill paired with rounded outline | Balanced depth on light and dark cards |
| `Colour` | Vibrant multi-shade semantic colour palette | Feature cards, onboarding, expressive categories |
| `Hybrid` | Bold solid body paired with a soft tonal accent | Active navigation items, balanced Light/Dark contrast |
| `Bulk` | Calm tonal base anchored by a solid focal shape | Empty states, soft button groups, muted UI cues |

## What you get

- **1,150+ icons, 6 matched variants per icon:** Spans 23 categories including actions, arrows, interface, communication, files, media, security, people, commerce, finance, development, devices, editor, time, maps, weather, food, health, buildings, sports, animals, and brands on one consistent `24x24` rounded grid.
- **Multi-color brand marks:** Includes popular social and web marks (`github`, `google`, `figma`, `slack`, `instagram`, `discord`, `youtube`, `spotify`, `stripe`, `vercel`, `notion`, `linear`, and more). Official multi-color palettes adapt automatically for dark and monochrome themes.
- **Light and Dark UI stress tester:** Preview icons inside realistic `#FFFFFF` and `#0D1117` app shells at `16px`, `18px`, and `20px` before copying them into your app.
- **One-click exports:** Copy or download raw SVG, typed React TSX (`variant` prop or single), Vue 3 SFC, CSS mask tokens, or PNG (`64px` to `512px`).
- **Offline icon studio & QA linter:** Build custom matching icons locally from a single `PebbleSpec` definition (`1 -> 6` styles), trace reference images, and validate bounds automatically.

## Quick start

Run the local catalog, stress tester, and icon studio in your browser:

```bash
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5178`. No API key is required for browsing, exporting, compiling `PebbleSpec` icons, or using Blueprint Prompt mode. To enable optional live AI synthesis inside the studio, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`.

## CLI usage

After building the catalog (`pnpm build`), pull icons directly into any project:

```bash
# List all included brand marks
node bin/pebblicons.mjs list --category brands

# Export multi-variant React TSX components with an index.ts barrel
node bin/pebblicons.mjs add home search github --variant all --format tsx --out ./src/icons

# Export CSS custom properties and mask utility classes
node bin/pebblicons.mjs add home search bell --variant hybrid --format css --out ./src/styles

# Export raw SVGs or Vue 3 SFC files
node bin/pebblicons.mjs add folder shield --variant line --format svg --out ./public/icons
node bin/pebblicons.mjs add mail lock --variant all --format vue --out ./src/components/icons

# Run the Optical QA Linter across every icon and variant
node bin/pebblicons.mjs lint
```

## Development commands

```bash
pnpm verify:catalog    # Validate all icons and variants against the Optical QA Linter
pnpm typecheck         # Type-check src/ and vite-plugins/
pnpm compile:catalog   # Emit dist-catalog/catalog.json and dist-catalog/pebblicons.css
pnpm build             # Type-check, build web catalog, and compile catalog artifacts
```

## Brand and trademark notice

Third-party social and company marks in `src/data/icons/socials-brands.ts` remain the trademarks of their respective owners. They are included solely to identify those services and links in user interfaces.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the `PebbleSpec` authoring format, optical grid rules, and verification checklist.

## License

MIT License. See [LICENSE](./LICENSE).
