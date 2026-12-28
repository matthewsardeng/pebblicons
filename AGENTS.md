# Pebblicons Local Rules

- Active stack: Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + `@fontsource-variable/plus-jakarta-sans` + `@fontsource-variable/jetbrains-mono`.
- Every icon in `src/data/icons/` ships in all 4 variants: `solid`, `hybrid`, `bulk`, and `line`.
- ViewBox standard: `0 0 24 24`, optical live frame `[2, 22]`, rounded superellipse geometry with crisp negative-space ink-trap cuts.
- Run `pnpm verify:catalog` after adding or modifying any icon.
- Never commit `.env.local` or secrets.
- Write formal, high-signal comments only; zero em dashes in UI copy or docs.
