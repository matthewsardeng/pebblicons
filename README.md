<p align="center">
  <img src="./assets/banner.png" width="100%" alt="Pebblicons: 1,150+ rounded icons in six matched styles" />
</p>

<p align="center">
  <a href="#quick-start"><img src="https://img.shields.io/badge/Quick%20Start-0B7A6E?style=flat&logo=vite&logoColor=white" alt="Quick Start" /></a>
  <a href="#cli-usage"><img src="https://img.shields.io/badge/CLI%20Usage-161616?style=flat&logo=gnubash&logoColor=white" alt="CLI Usage" /></a>
  <a href="./docs/storyboard/STORYBOARD.md"><img src="https://img.shields.io/badge/Storyboard-3F3F3C?style=flat&logo=figma&logoColor=white" alt="Storyboard" /></a>
  <a href="./CONTRIBUTING.md"><img src="https://img.shields.io/badge/Contributing-595854?style=flat&logo=opensourceinitiative&logoColor=white" alt="Contributing" /></a>
</p>

Pebblicons is an open-source library of **1,150+ rounded icons** where every icon ships in **six matched styles** (`Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, and `Bulk`). Swap styles across navigation, badges, empty states, and vibrant accents without mixing incompatible icon packs.

> **Actively growing:** New icons, categories, and brand marks are added regularly. You can also build matching custom icons offline inside the local studio.

## Preview

https://github.com/user-attachments/assets/3635a05b-5c2a-45d5-9b0e-1309ad67bdf5

See the [Visual Storyboard (v0.2)](./docs/storyboard/STORYBOARD.md) for all 5 high-DPI interface frames.

## Six synchronized styles

<table>
  <thead>
    <tr>
      <th width="180" align="left">Style</th>
      <th width="500" align="left">Visual weight</th>
      <th width="580" align="left">Best for</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Line</code></td>
      <td>Clean rounded outline (<code>1.25px</code> to <code>2.25px</code>)</td>
      <td>Default UI navigation, forms, airy layouts</td>
    </tr>
    <tr>
      <td><code>Solid</code></td>
      <td>Filled silhouette with ink-trap cutouts</td>
      <td>Compact <code>16px</code> badges, dense tables, primary actions</td>
    </tr>
    <tr>
      <td><code>Two-tone</code></td>
      <td>Soft translucent fill with rounded outline</td>
      <td>Balanced depth on light and dark cards</td>
    </tr>
    <tr>
      <td><code>Colour</code></td>
      <td>Multi-shade semantic colour palette</td>
      <td>Feature cards, onboarding, expressive categories</td>
    </tr>
    <tr>
      <td><code>Hybrid</code></td>
      <td>Solid body with soft tonal accent</td>
      <td>Active navigation items, dual-theme contrast</td>
    </tr>
    <tr>
      <td><code>Bulk</code></td>
      <td>Tonal base with solid focal shape</td>
      <td>Empty states, soft button groups, muted cues</td>
    </tr>
  </tbody>
</table>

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
