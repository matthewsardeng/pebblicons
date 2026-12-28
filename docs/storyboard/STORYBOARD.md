# Pebblicons Visual Storyboard (`v0.2`)

Locked visual specification for **Pebblicons v0.2**: a minimal, warm-neutral catalog layout inspired by Dafyn Icons, expanded to **6 synchronized styles** (`Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, and `Bulk`) and **1,152 unique icons** (`6,912` variants across `23` populated categories). All 5 frames are rendered directly from the built production app at `2560x1600` (`1280x800` at `2x` DPR).

---

## Version Comparison (`v0.1` vs `v0.2`)

Comparison against `origin/main` (PR #5, commit `5887caf`):

| Area | `v0.1` (`5887caf`) | `v0.2` (Current Branch) |
| :--- | :--- | :--- |
| Styles | 4 (`Solid`, `Hybrid`, `Bulk`, `Line`) | 6 (`Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, `Bulk`) |
| Icon catalog | 114 icons (`456` variants) | 1,152 icons (`6,912` variants) |
| Categories | 7 core categories + Custom Studio | 23 populated categories + Custom Studio |
| Brand marks | 24 social & web brand marks | 39 social, design & developer brand marks |
| Layout & chrome | Left filter sidebar + right slide-over drawer | Minimal centered `1180px` container, 6-style segmented pill, floating Colour popover, sticky `Ctrl K` search pill, horizontal category chips |
| Inspector UX | Right-hand drawer with 4 style tiles | Centered modal (`24px` radius, bottom sheet on mobile) with 6 style previews, syntax-highlighted React/Vue/SVG/CSS/CLI snippets, PNG export, and copy toast |
| Style comparison | None | Dedicated `Compare` view (`Six styles, one drawing.`) displaying 40 flagship icons across all 6 styles with `Shuffle 40` |
| Deep-link state | None | URL query params (`?view=`, `?theme=`, `?style=`, `?color=`, `?q=`, `?cat=`, `?icon=`) |
| Brand assets | `FOUR STYLES. ONE FOUNDRY.` banner/OG, 4-weight showcase, old sidebar foundry shot | Refreshed `SIX STYLES. ONE FOUNDRY.` banner (`1600x533`), OG preview (`1200x630`), 6-style & 39-brand showcase (`1600x900`), and live v0.2 catalog screenshot (`1600x1000`) |

---

## 01. Primary Hero View: Minimal Light Catalog (`Line`)

Clean `1180px` container with a `64px` top header (`Icons`, `Compare`, `Stress Tester`, `Studio`, `GitHub`, theme toggle), `Icons` heading with live filtered count, 6-style segmented control, floating Colour picker trigger, sticky `Ctrl K` pill search bar, horizontal scrollable category chips, and a uniform square icon grid.

![Pebblicons Frame 01: Minimal Light Catalog](./01-catalog-light.png)

## 02. Primary Interaction: Colour Grid & Centered Inspector Modal

Vibrant multi-shade `Colour` icons behind the centered inspector modal (`home`). Displays the category eyebrow, icon slug, Stress Tester pin toggle, `3x2` synchronized style preview grid, primary action pills (`Copy SVG`, `Copy React`, `Download`), format tabs (`REACT`, `VUE`, `SVG`, `CSS`, `CLI`), PNG export, and syntax-highlighted JSX snippet.

![Pebblicons Frame 02: Colour Grid and Inspector Modal](./02-colour-inspector-modal.png)

## 03. Style Comparison Showcase: Six Styles, One Drawing

Dedicated `Compare` view showing the same 40 flagship icons side-by-side across `Line`, `Solid`, `Two-tone`, `Colour`, `Hybrid`, and `Bulk` inside a rounded warm stone container, with `Shuffle 40` and `Browse all icons` actions. Clicking any icon opens the inspector pre-selected to that style.

![Pebblicons Frame 03: Six Styles Comparison](./03-compare-six-styles.png)

## 04. Dark Mode: Matte Obsidian Canvas (`Colour`)

Companion `#0E0E0E` dark theme paired with `#1A1A19` stone tiles. Multi-shade `Colour` icons maintain clear legibility against dark cards, while monochrome styles invert automatically and negative-space cutouts adapt via `--pebble-cut`.

![Pebblicons Frame 04: Dark Mode Colour Catalog](./04-dark-mode-colour.png)

## 05. UI Stress Tester: Simultaneous Light & Dark Contexts (`Two-tone`)

Side-by-side `#FFFFFF` and `#0D1117` app shells previewing `Two-tone` icons at `16px`, `18px`, and `20px` across navbars, sidebars, action buttons, status banners, pinned icon strips, and social footers with a one-click CLI export button.

![Pebblicons Frame 05: Light and Dark UI Stress Tester](./05-stress-tester.png)

---

## Locked Design Tokens

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#FFFFFF` | `#0E0E0E` | Primary page canvas, active segmented pill, modal surface |
| `--card` | `#F4F4F2` | `#1A1A19` | Icon tiles, search pill, category chips, preview tiles |
| `--card-2` | `#EBEBE8` | `#242422` | Subtle hover surface shift |
| `--ink` | `#0B0B0B` | `#F2F2EF` | Primary text, monochrome icons, active borders |
| `--muted` | `#6F6F6C` | `#9C9C97` | Secondary text, tile labels, inactive chips |
| `--line` | `#ECECEA` | `#232321` | Hairline borders inside modals, popovers, and shells |
| `--pill` / `--pill-ink` | `#0B0B0B` / `#FFFFFF` | `#F2F2EF` / `#0E0E0E` | Active category pill, primary modal CTA, toast |
| `--accent` | `#0B7A6E` | `#0B7A6E` | Brand accent for pinned indicators and primary Studio CTA |
| `--pebble-cut` | Inherits `#FFFFFF` / `--card` | Inherits `#0E0E0E` / `--card` | Adaptive negative-space cutout fill on `Solid` and `Bulk` icons |

## Six-Style Visual Contract

| Style | Construction | Recommended Surface / Use |
| :--- | :--- | :--- |
| `Line` | Rounded `24x24` outline (`stroke-width: 1.75`, round caps and joins) | Default UI navigation, toolbars, airy editorial layouts |
| `Solid` | Filled silhouette with `evenodd` or `--pebble-cut` ink-trap cuts | Compact `16px` badges, dense tables, active states |
| `Two-tone` | Translucent `0.18` fill base layered under crisp `Line` outline | Balanced depth across light and dark cards |
| `Colour` | Opaque multi-shade semantic hex palette (`#FFFFFF` badge details) | Feature grids, onboarding, expressive categories |
| `Hybrid` | Solid focal body paired with a `0.34` tonal secondary accent | Primary controls and high-clarity Light/Dark UI |
| `Bulk` | Soft `0.30` translucent mass anchored by a solid focal element | Empty states, soft chips, calm dashboard surfaces |
