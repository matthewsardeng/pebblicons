# Contributing to Pebblicons

Contributions are welcome. Keep every addition aligned with the `24x24` rounded superellipse and ink-trap visual grammar.

## Adding or editing an icon

1. Open the local studio (`pnpm dev`) and click **Create Icon**, or edit the matching category file under `src/data/icons/`.
2. Prefer authoring a single-source `PebbleSpec` (`src/lib/pebble-spec-compiler.ts`) so `solid`, `hybrid`, `bulk`, and `line` stay optically synchronized.
3. Follow the geometry contract:
   - `viewBox="0 0 24 24"`, keeping artwork inside `[2, 22]`.
   - Use generous rounded corners (`rx` on `<rect>` elements, rounded line caps and joins).
   - Separate overlapping parts with clean `1.6px` to `2.0px` negative-space channels or `evenodd` cutouts.
   - Use `currentColor` for UI icons (never hardcode hex fills).
   - Keep `line` variants wired to `stroke-width="var(--pebble-stroke, 1.75)"` and `stroke-linecap="round"`.
4. For multi-color brand marks, use CSS custom properties (`var(--b1, currentColor)`, etc.) with a `brandPalette` map so `Mono` and `Accent` modes still render cleanly single-tone.

## Verification before opening a pull request

```bash
pnpm verify:catalog
pnpm typecheck
pnpm build
```

All icons must pass `pnpm verify:catalog` with zero errors and zero duplicate slugs. Do not commit `.env.local`, API keys, or generated `dist/` output.
