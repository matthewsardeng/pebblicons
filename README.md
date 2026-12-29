<p align="center">
  <img src="./assets/banner.png" width="100%" alt="Pebblicons: 1,150+ rounded icons in six matched styles" />
</p>

<p align="center">
  <a href="#preview">Preview</a> &nbsp;&middot;&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;&middot;&nbsp;
  <a href="#cli-usage">CLI usage</a> &nbsp;&middot;&nbsp;
  <a href="./docs/storyboard/STORYBOARD.md">Storyboard</a> &nbsp;&middot;&nbsp;
  <a href="./CONTRIBUTING.md">Contributing</a>
</p>

Pebblicons is an open-source library of **1,150+ rounded icons** where every icon ships in **six matched styles** (`Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, and `Bulk`). Swap styles across navigation, badges, empty states, and vibrant accents without mixing incompatible icon packs.

> **Actively growing:** New icons, categories, and brand marks are added regularly. You can also build matching custom icons offline inside the local studio.

## Preview

https://github.com/user-attachments/assets/8a6d48f2-ecab-44da-9011-0b02543ace59

See the [Visual Storyboard (v0.2)](./docs/storyboard/STORYBOARD.md) for all 5 high-DPI interface frames.

## Six synchronized styles

| Style | Visual weight | Best for |
| :--- | :--- | :--- |
| `Line` | Clean rounded outline (`1.25px` to `2.25px`) | Default UI navigation, forms, airy layouts |
| `Solid` | Filled silhouette with ink-trap cutouts | Compact `16px` badges, dense tables, primary actions |
| `Two-tone` | Soft translucent fill with rounded outline | Balanced depth on light and dark cards |
| `Colour` | Multi-shade semantic colour palette | Feature cards, onboarding, expressive categories |
| `Hybrid` | Solid body with soft tonal accent | Active navigation items, dual-theme contrast |
| `Bulk` | Tonal base with solid focal shape | Empty states, soft button groups, muted cues |

## What you get

- **1,150+ icons across 23 categories:** Consistent `24x24` rounded grid covering actions, interface, communication, files, media, security, commerce, development, time, weather, brands, and more.
- **Multi-color brand marks:** Social and developer marks (`github`, `google`, `figma`, `slack`, `discord`, `youtube`, `spotify`, `stripe`, `vercel`, `notion`, `linear`, and more) adapted for light and dark themes.
- **Light and dark UI stress tester:** Inspect icons inside realistic `#FFFFFF` and `#0D1117` app shells at `16px`, `18px`, and `20px` before copying.
- **One-click exports:** Raw SVG, typed React TSX, Vue 3 SFC, CSS mask tokens, or PNG (`64px` to `512px`).
- **Offline icon studio and QA linter:** Compile custom icons from a single `PebbleSpec` (`1 -> 6` styles), trace references, and validate bounds locally.

## Quick start

```bash
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5178`. No API key is needed for browsing, exporting, `PebbleSpec` compilation, or Blueprint Prompt mode. For optional live AI synthesis, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`.

## CLI usage

After running `pnpm build`, pull icons directly into any project:

```bash
node bin/pebblicons.mjs list --category brands
node bin/pebblicons.mjs add home search github --variant all --format tsx --out ./src/icons
node bin/pebblicons.mjs add home search bell --variant hybrid --format css --out ./src/styles
node bin/pebblicons.mjs add folder shield --variant line --format svg --out ./public/icons
node bin/pebblicons.mjs add mail lock --variant all --format vue --out ./src/components/icons
node bin/pebblicons.mjs lint
```

<details>
<summary>Development commands</summary>

```bash
pnpm verify:catalog    # Validate all icons and variants against the Optical QA Linter
pnpm typecheck         # Type-check src/ and vite-plugins/
pnpm compile:catalog   # Emit dist-catalog/catalog.json and dist-catalog/pebblicons.css
pnpm build             # Type-check, build web catalog, and compile catalog artifacts
```

</details>

## Brand and trademark notice

Third-party marks in `src/data/icons/socials-brands.ts` remain the trademarks of their respective owners and are included solely to identify those services in user interfaces.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the `PebbleSpec` format, optical grid rules, and verification checklist.

## License

MIT License. See [LICENSE](./LICENSE).
