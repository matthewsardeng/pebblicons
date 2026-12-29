import type { IconCategory, IconDefinition } from "../types/icon";
import {
  COLOUR_PALETTES,
  type ColourHue,
} from "./colour-palettes";
import { circleHolePath, pillHolePath } from "./pebble-primitives";

export const S =
  'stroke="currentColor" stroke-width="var(--pebble-stroke, 1.75)" stroke-linecap="round" stroke-linejoin="round" fill="none"';

export const S_SOFT =
  'stroke="currentColor" stroke-opacity="0.34" stroke-width="var(--pebble-stroke, 1.75)" stroke-linecap="round" stroke-linejoin="round" fill="none"';

export const S_BULK =
  'stroke="currentColor" stroke-opacity="0.30" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"';

export const S_BOLD =
  'stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"';

export const S_TWO =
  'stroke="currentColor" stroke-opacity="0.20" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';

export interface PebbleRecipe {
  id: string;
  name: string;
  category: IconCategory;
  tags: string[];
  purpose: string;
  hue: ColourHue;
  accentHue?: ColourHue;
  /** Primary filled silhouette path `d` for solid, two-tone, colour, hybrid, and bulk. */
  body?: string;
  /** Optional raw SVG elements for multi-shape bodies (used with opacity in bulk/two-tone). */
  bodyMarkup?: string;
  /** Evenodd cutout path `d` strings punched out of `body` in solid and hybrid. */
  cutouts?: string[];
  /** Secondary solid/accent SVG markup (rendered at 0.34 in hybrid, full in bulk/colour). */
  secondary?: string;
  /** High-contrast foreground stroke/shape rendered over `body` in colour and bulk. */
  detail?: string;
  /** Override colour SVG markup when custom multi-hue art is desired. */
  colourCustom?: string;
  /** Outline SVG primitives for `line` and `two-tone`. */
  outline: string;
  /** True when glyph is naturally open strokes (arrows, text marks, symbols). */
  strokeOnly?: boolean;
  /** Optional explicit solid override for stroke-only or custom-sculpted glyphs. */
  solidOverride?: string;
  hybridOverride?: string;
  bulkOverride?: string;
  twoToneOverride?: string;
  isBrand?: boolean;
  brandColor?: string;
}

const DARK_FOR_HUE: Record<ColourHue, string> = {
  red: "#FB7185",
  coral: "#FB7185",
  orange: "#FB923C",
  amber: "#FBBF24",
  emerald: "#4ADE80",
  teal: "#2DD4BF",
  cyan: "#22D3EE",
  sky: "#38BDF8",
  blue: "#60A5FA",
  indigo: "#818CF8",
  violet: "#A78BFA",
  pink: "#F472B6",
  slate: "#94A3B8",
};

function colourReplace(markup: string, fillHex: string, strokeHex: string): string {
  return markup
    .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.85")
    .replace(/\bfill="currentColor"/gi, `fill="${fillHex}"`)
    .replace(/\bstroke="currentColor"/gi, `stroke="${strokeHex}"`)
    .replace(/\s*(?:fill|stroke)-opacity="[^"]+"/gi, "");
}

function asSoftFill(markup: string, opacity: string): string {
  if (!markup) return "";
  return markup
    .replace(/\bfill="currentColor"/gi, `fill="currentColor" fill-opacity="${opacity}"`)
    .replace(/\bstroke="currentColor"/gi, `stroke="currentColor" stroke-opacity="${opacity}"`);
}

function asCutout(markup: string, opacity?: string): string {
  if (!markup) return "";
  const cleaned = markup.replace(/\s*(?:fill|stroke)-opacity="[^"]+"/gi, "");
  const fillRep = opacity
    ? `fill="var(--pebble-cut, var(--bg, #FFFFFF))" fill-opacity="${opacity}"`
    : 'fill="var(--pebble-cut, var(--bg, #FFFFFF))"';
  const strokeRep = opacity
    ? `stroke="var(--pebble-cut, var(--bg, #FFFFFF))" stroke-opacity="${opacity}"`
    : 'stroke="var(--pebble-cut, var(--bg, #FFFFFF))"';
  return cleaned
    .replace(/\bfill="currentColor"/gi, fillRep)
    .replace(/\bstroke="currentColor"/gi, strokeRep);
}

function setStrokeWidth(markup: string, width: string): string {
  return markup
    .replace(/stroke-width="var\(--pebble-stroke(?:,\s*[\d.]+)?\)"/g, `stroke-width="${width}"`)
    .replace(/\bstroke-width="[\d.]+"/g, `stroke-width="${width}"`);
}

/**
 * Compiles a single PebbleRecipe into all 6 synchronized Pebblicons styles.
 */
export function buildIconFromRecipe(recipe: PebbleRecipe): IconDefinition {
  const pal = COLOUR_PALETTES[recipe.hue];
  const acc = recipe.accentHue ? COLOUR_PALETTES[recipe.accentHue] : pal;
  const cutouts = (recipe.cutouts ?? []).map((c) => c.trim()).filter(Boolean);
  const body = recipe.body?.trim() ?? "";
  const bodyMarkup = recipe.bodyMarkup?.trim() ?? "";
  const secondary = recipe.secondary?.trim() ?? "";
  const detail = recipe.detail?.trim() ?? "";
  const outline = recipe.outline.trim();

  let solid: string;
  let twoTone: string;
  let colour: string;
  let hybrid: string;
  let bulk: string;

  if (recipe.strokeOnly) {
    solid = recipe.solidOverride ?? setStrokeWidth(outline, "2.75");
    twoTone =
      recipe.twoToneOverride ??
      `${setStrokeWidth(outline, "4.2").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.20"')}${outline}`;
    hybrid =
      recipe.hybridOverride ??
      `${setStrokeWidth(outline, "3.6").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.34"')}${solid}`;
    bulk =
      recipe.bulkOverride ??
      `${setStrokeWidth(outline, "5").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.30"')}${setStrokeWidth(outline, "2.2")}`;
    colour =
      recipe.colourCustom ??
      `${colourReplace(setStrokeWidth(outline, "5"), pal.soft, pal.soft)}${colourReplace(setStrokeWidth(outline, "2.2"), acc.base, acc.deep)}`;
  } else {
    const evenOdd =
      body && cutouts.length > 0
        ? `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${body} ${cutouts.join(" ")}" />`
        : body
          ? `<path fill="currentColor" d="${body}" />`
          : bodyMarkup;

    solid = recipe.solidOverride ?? `${evenOdd}${secondary}${detail ? asCutout(detail) : ""}`;
    if (recipe.twoToneOverride) {
      twoTone = recipe.twoToneOverride;
    } else if (body) {
      twoTone = `<path fill="currentColor" fill-opacity="0.18" d="${body}" />${outline}`;
    } else if (bodyMarkup) {
      twoTone = `${asSoftFill(bodyMarkup, "0.18")}${outline}`;
    } else {
      twoTone = `${setStrokeWidth(outline, "4.2").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.20"')}${outline}`;
    }

    if (recipe.hybridOverride) {
      hybrid = recipe.hybridOverride;
    } else if (secondary && detail) {
      hybrid = `${evenOdd}${asCutout(detail, "0.78")}${asSoftFill(secondary, "0.34")}`;
    } else if (secondary) {
      hybrid = `${evenOdd}${asSoftFill(secondary, "0.34")}`;
    } else if (detail && /(?:fill|stroke)="currentColor"/.test(detail)) {
      hybrid = `${evenOdd}${asCutout(detail, "0.72")}`;
    } else if (body && detail) {
      hybrid = `<path fill="currentColor" fill-opacity="0.34" d="${body}" />${detail.replace(/#FFFFFF/g, "currentColor")}`;
    } else if (body) {
      hybrid = `<path fill="currentColor" fill-opacity="0.34" d="${body}" />${evenOdd}`;
    } else {
      hybrid = `${asSoftFill(bodyMarkup, "0.34")}${setStrokeWidth(outline, "2.1")}`;
    }

    if (recipe.bulkOverride) {
      bulk = recipe.bulkOverride;
    } else {
      const bulkBase = body
        ? `<path fill="currentColor" fill-opacity="0.30" d="${body}" />`
        : asSoftFill(bodyMarkup, "0.30");
      const bulkCutouts =
        cutouts.length > 0 ? `<path fill="currentColor" d="${cutouts.join(" ")}" />` : "";
      bulk = `${bulkBase}${bulkCutouts}${secondary}${detail}`;
    }

    if (recipe.colourCustom) {
      colour = recipe.colourCustom;
    } else if (cutouts.length > 0 && body) {
      const base = `<path fill="${pal.base}" d="${body}" />`;
      const cutFill = `<path fill="${pal.detail}" d="${cutouts.join(" ")}" />`;
      const secCol = secondary ? colourReplace(secondary, acc.soft, acc.deep) : "";
      const detCol = detail ? colourReplace(detail, acc.deep, acc.deep) : "";
      colour = `${base}${cutFill}${secCol}${detCol}`;
    } else {
      const baseFill = body
        ? `<path fill="${secondary || detail ? pal.soft : pal.base}" d="${body}" />`
        : colourReplace(bodyMarkup, secondary || detail ? pal.soft : pal.base, pal.base);
      const secCol = secondary ? colourReplace(secondary, acc.base, acc.deep) : "";
      const detCol = detail ? colourReplace(detail, acc.deep, acc.deep) : "";
      colour = `${baseFill}${secCol}${detCol}`;
    }
  }

  return {
    id: recipe.id,
    name: recipe.name,
    category: recipe.category,
    tags: recipe.tags,
    purpose: recipe.purpose,
    multiColor: {
      light: pal.base,
      dark: DARK_FOR_HUE[recipe.hue],
    },
    isBrand: recipe.isBrand,
    brandColor: recipe.brandColor,
    variants: {
      line: outline,
      solid,
      "two-tone": twoTone,
      colour,
      hybrid,
      bulk,
    },
  };
}

export interface HostTemplate {
  key: string;
  label: string;
  category: IconCategory;
  hue: ColourHue;
  tags: string[];
  body: string;
  outline: string;
  /** Optional inner decorative markup kept subtle inside host silhouette. */
  accentLine?: string;
  /** External structural anatomy (handles, stems, wheels, rays, headband, stand, shackle). */
  solidSecondary?: string;
  /** Interior defining marks carved out in solid/hybrid and inked in bulk. */
  solidCutout?: string;
  /** Open-stroke hosts that should stay stroked across all 6 styles. */
  strokeOnly?: boolean;
}

export const HOST_TEMPLATES: Record<string, HostTemplate> = {
  file: {
    key: "file",
    label: "File",
    category: "files",
    hue: "blue",
    tags: ["document", "page", "doc"],
    body: pillHolePath(4.6, 2.8, 14.8, 18.4, 3.2),
    outline: `<rect x="4.8" y="3" width="14.4" height="18" rx="3" ${S} /><path d="M8.5 8.2H15.5M8.5 12H13.5" ${S} />`,
    accentLine: '<rect x="8.2" y="7.4" width="7.6" height="1.8" rx="0.9" fill="currentColor" />',
    solidCutout: '<path d="M8.5 8.2H15.5M8.5 12H13.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  folder: {
    key: "folder",
    label: "Folder",
    category: "files",
    hue: "amber",
    tags: ["directory", "group", "archive"],
    body: "M3 7.6C3 5.7 4.5 4.2 6.4 4.2H9.2C10.1 4.2 10.9 4.6 11.5 5.3L12.6 6.7H17.6C19.5 6.7 21 8.2 21 10.1V16.6C21 18.5 19.5 20 17.6 20H6.4C4.5 20 3 18.5 3 16.6V7.6Z",
    outline: `<path d="M3.4 7.8C3.4 6 4.8 4.6 6.6 4.6H9.2C10 4.6 10.7 5 11.2 5.6L12.4 7H17.4C19.2 7 20.6 8.4 20.6 10.2V16.6C20.6 18.4 19.2 19.8 17.4 19.8H6.6C4.8 19.8 3.4 18.4 3.4 16.6V7.8Z" ${S} />`,
  },
  user: {
    key: "user",
    label: "User",
    category: "people",
    hue: "indigo",
    tags: ["account", "person", "profile"],
    body: `${circleHolePath(12, 7.8, 3.9)} M5 19.4C5 15.8 8.1 13.4 12 13.4C15.9 13.4 19 15.8 19 19.4C19 20.3 18.3 21 17.4 21H6.6C5.7 21 5 20.3 5 19.4Z`,
    outline: `<circle cx="12" cy="7.8" r="3.6" ${S} /><path d="M5.2 19.6C5.5 16 8.4 13.6 12 13.6C15.6 13.6 18.5 16 18.8 19.6" ${S} />`,
  },
  users: {
    key: "users",
    label: "Users",
    category: "people",
    hue: "indigo",
    tags: ["team", "group", "members"],
    body: `${circleHolePath(9.6, 8.2, 3.4)} M3.2 19.2C3.2 16 6 13.8 9.6 13.8C13.2 13.8 16 16 16 19.2C16 20 15.3 20.6 14.5 20.6H4.7C3.9 20.6 3.2 20 3.2 19.2Z`,
    outline: `<circle cx="9.6" cy="8.2" r="3.1" ${S} /><path d="M3.6 19.4C3.9 16.3 6.4 14 9.6 14C12.8 14 15.3 16.3 15.6 19.4" ${S} /><path d="M15.8 6.4C17.2 6.8 18.2 8 18.2 9.4C18.2 10.8 17.2 12 15.8 12.4M17.8 14.8C19.3 15.5 20.3 17 20.5 18.8" ${S} />`,
    solidSecondary: '<path d="M15.8 6.4C17.2 6.8 18.2 8 18.2 9.4C18.2 10.8 17.2 12 15.8 12.4M17.8 14.8C19.3 15.5 20.3 17 20.5 18.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />',
  },
  mail: {
    key: "mail",
    label: "Mail",
    category: "communication",
    hue: "sky",
    tags: ["email", "envelope", "inbox"],
    body: pillHolePath(2.8, 5, 18.4, 14, 3.2),
    outline: `<rect x="3" y="5.2" width="18" height="13.6" rx="3" ${S} /><path d="M4.6 7.4L12 12.6L19.4 7.4" ${S} />`,
    solidCutout: '<path d="M4.6 7.4L12 12.6L19.4 7.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  bell: {
    key: "bell",
    label: "Bell",
    category: "communication",
    hue: "amber",
    tags: ["notification", "alert", "ring"],
    body: "M12 3.6C8.1 3.6 5.4 6.5 5.4 10.3V12.6C5.4 13.6 5 14.4 4.2 15.1C3.2 16 3.8 17.6 5.2 17.6H18.8C20.2 17.6 20.8 16 19.8 15.1C19 14.4 18.6 13.6 18.6 12.6V10.3C18.6 6.5 15.9 3.6 12 3.6Z",
    outline: `<path d="M6 10.3C6 6.8 8.6 4.1 12 4.1C15.4 4.1 18 6.8 18 10.3V12.8C18 13.8 18.5 14.7 19.3 15.3C20 15.9 19.6 17.1 18.6 17.1H5.4C4.4 17.1 4 15.9 4.7 15.3C5.5 14.7 6 13.8 6 12.8V10.3Z" ${S} /><path d="M9.8 19.2C10.3 20.2 11.1 20.7 12 20.7C12.9 20.7 13.7 20.2 14.2 19.2" ${S} />`,
    solidSecondary: '<path d="M9.8 19.2C10.3 20.2 11.1 20.7 12 20.7C12.9 20.7 13.7 20.2 14.2 19.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />',
  },
  calendar: {
    key: "calendar",
    label: "Calendar",
    category: "time",
    hue: "sky",
    tags: ["date", "event", "schedule"],
    body: pillHolePath(3.2, 4.8, 17.6, 16, 3.4),
    outline: `<rect x="3.4" y="5" width="17.2" height="15.6" rx="3.2" ${S} /><path d="M3.6 9.6H20.4M8.4 3.4V6.4M15.6 3.4V6.4" ${S} />`,
    solidSecondary: '<path d="M8.4 3.2V6.2M15.6 3.2V6.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none" />',
    solidCutout: '<path d="M3.8 9.6H20.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  shield: {
    key: "shield",
    label: "Shield",
    category: "security",
    hue: "teal",
    tags: ["security", "protect", "guard"],
    body: "M12 2.9C13.2 2.9 15.8 3.9 18.2 5C19.4 5.6 20.2 6.8 20.2 8.2V11.2C20.2 16 16.9 19.5 13.1 21C12.4 21.3 11.6 21.3 10.9 21C7.1 19.5 3.8 16 3.8 11.2V8.2C3.8 6.8 4.6 5.6 5.8 5C8.2 3.9 10.8 2.9 12 2.9Z",
    outline: `<path d="M12 3.2C13.1 3.2 15.6 4.1 17.9 5.2C19 5.8 19.8 6.9 19.8 8.2V11.1C19.8 15.7 16.6 19.1 13 20.6C12.3 20.9 11.7 20.9 11 20.6C7.4 19.1 4.2 15.7 4.2 11.1V8.2C4.2 6.9 5 5.8 6.1 5.2C8.4 4.1 10.9 3.2 12 3.2Z" ${S} />`,
  },
  cloud: {
    key: "cloud",
    label: "Cloud",
    category: "development",
    hue: "sky",
    tags: ["sync", "storage", "weather"],
    body: "M7.2 18.8H16.9C19.2 18.8 21.1 17 21.1 14.7C21.1 12.6 19.6 10.9 17.6 10.6C16.9 7.3 14 4.9 10.5 4.9C6.8 4.9 3.8 7.8 3.6 11.4C3.1 12.2 2.9 13.1 2.9 14.1C2.9 16.7 4.8 18.8 7.2 18.8Z",
    outline: `<path d="M7.2 18.6H16.8C19 18.6 20.8 16.9 20.8 14.7C20.8 12.7 19.3 11 17.3 10.8C16.6 7.6 13.8 5.2 10.5 5.2C7 5.2 4.1 8 3.9 11.5C3.4 12.2 3.1 13.1 3.1 14.1C3.1 16.6 4.9 18.6 7.2 18.6Z" ${S} />`,
  },
  database: {
    key: "database",
    label: "Database",
    category: "development",
    hue: "violet",
    tags: ["storage", "sql", "data"],
    body: "M4 6.6C4 4.6 7.6 3.2 12 3.2C16.4 3.2 20 4.6 20 6.6V17.4C20 19.4 16.4 20.8 12 20.8C7.6 20.8 4 19.4 4 17.4V6.6Z",
    outline: `<ellipse cx="12" cy="6.6" rx="7.6" ry="3" ${S} /><path d="M4.4 6.6V17.4C4.4 19 7.8 20.4 12 20.4C16.2 20.4 19.6 19 19.6 17.4V6.6" ${S} /><path d="M4.4 12C4.4 13.6 7.8 15 12 15C16.2 15 19.6 13.6 19.6 12" ${S} />`,
    solidCutout: '<path d="M4.4 6.6C4.4 8.2 7.8 9.6 12 9.6C16.2 9.6 19.6 8.2 19.6 6.6M4.4 12C4.4 13.6 7.8 15 12 15C16.2 15 19.6 13.6 19.6 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" />',
  },
  message: {
    key: "message",
    label: "Message",
    category: "communication",
    hue: "teal",
    tags: ["chat", "comment", "bubble"],
    body: "M4 6.8C4 4.9 5.5 3.4 7.4 3.4H16.6C18.5 3.4 20 4.9 20 6.8V13.8C20 15.7 18.5 17.2 16.6 17.2H10.2L6.2 20.4C5.3 21.1 4 20.4 4 19.3V6.8Z",
    outline: `<path d="M4.2 6.8C4.2 5.1 5.6 3.8 7.2 3.8H16.8C18.4 3.8 19.8 5.1 19.8 6.8V13.6C19.8 15.3 18.4 16.6 16.8 16.6H10L6.1 19.8C5.3 20.4 4.2 19.8 4.2 18.8V6.8Z" ${S} />`,
  },
  cart: {
    key: "cart",
    label: "Cart",
    category: "commerce",
    hue: "blue",
    tags: ["shopping", "shop", "buy"],
    body: pillHolePath(5.4, 7.2, 14.4, 8.6, 2.6),
    outline: `<path d="M3.2 4.8H5.4L7.4 14.8C7.6 15.8 8.5 16.5 9.5 16.5H17.6C18.6 16.5 19.5 15.8 19.7 14.8L20.8 8.6H6.2" ${S} /><circle cx="9.6" cy="19.6" r="1.4" fill="currentColor" /><circle cx="17.2" cy="19.6" r="1.4" fill="currentColor" />`,
    solidSecondary: '<path d="M3.2 4.8H5.4L6.1 8.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><circle cx="9.6" cy="19.6" r="1.7" fill="currentColor" /><circle cx="17.2" cy="19.6" r="1.7" fill="currentColor" />',
  },
  bag: {
    key: "bag",
    label: "Bag",
    category: "commerce",
    hue: "pink",
    tags: ["shopping", "store", "tote"],
    body: "M5 8.6C5 7.4 6 6.4 7.2 6.4H16.8C18 6.4 19 7.4 19 8.6V17.4C19 19.4 17.4 21 15.4 21H8.6C6.6 21 5 19.4 5 17.4V8.6Z",
    outline: `<path d="M5.2 8.8C5.2 7.6 6.2 6.6 7.4 6.6H16.6C17.8 6.6 18.8 7.6 18.8 8.8V17.2C18.8 19.1 17.3 20.6 15.4 20.6H8.6C6.7 20.6 5.2 19.1 5.2 17.2V8.8Z" ${S} /><path d="M8.8 6.6V5.6C8.8 3.9 10.2 2.8 12 2.8C13.8 2.8 15.2 3.9 15.2 5.6V6.6" ${S} />`,
    solidSecondary: '<path d="M8.8 6.6V5.6C8.8 3.9 10.2 2.8 12 2.8C13.8 2.8 15.2 3.9 15.2 5.6V6.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />',
  },
  card: {
    key: "card",
    label: "Card",
    category: "finance",
    hue: "orange",
    tags: ["credit", "payment", "pay"],
    body: pillHolePath(2.8, 5.2, 18.4, 13.6, 3.2),
    outline: `<rect x="3" y="5.4" width="18" height="13.2" rx="3" ${S} /><path d="M3.2 9.8H20.8M7 14.4H10.6" ${S} />`,
    solidCutout: '<path d="M3.2 9.8H20.8M7 14.4H10.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  wallet: {
    key: "wallet",
    label: "Wallet",
    category: "finance",
    hue: "emerald",
    tags: ["money", "purse", "balance"],
    body: pillHolePath(3, 5.6, 18, 13.2, 3.4),
    outline: `<rect x="3.2" y="5.8" width="17.6" height="12.8" rx="3.2" ${S} /><path d="M15.4 10.6H20.6V14H15.4C14.5 14 13.8 13.2 13.8 12.3C13.8 11.4 14.5 10.6 15.4 10.6Z" ${S} />`,
    solidCutout: '<path d="M15.4 10.6H20.6V14H15.4C14.5 14 13.8 13.2 13.8 12.3C13.8 11.4 14.5 10.6 15.4 10.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="none" />',
  },
  package: {
    key: "package",
    label: "Package",
    category: "commerce",
    hue: "amber",
    tags: ["box", "shipping", "delivery"],
    body: "M12 2.8L20 7.1V16.9L12 21.2L4 16.9V7.1L12 2.8Z",
    outline: `<path d="M12 3.1L19.6 7.2V16.8L12 20.9L4.4 16.8V7.2L12 3.1Z" ${S} /><path d="M4.6 7.4L12 11.4L19.4 7.4M12 11.4V20.6" ${S} />`,
    solidCutout: '<path d="M4.6 7.4L12 11.4L19.4 7.4M12 11.4V20.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  clock: {
    key: "clock",
    label: "Clock",
    category: "time",
    hue: "orange",
    tags: ["time", "schedule", "hour"],
    body: circleHolePath(12, 12, 9),
    outline: `<circle cx="12" cy="12" r="8.6" ${S} /><path d="M12 7.2V12L15.4 14" ${S} />`,
    solidCutout: '<path d="M12 7.2V12L15.4 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  "map-pin": {
    key: "map-pin",
    label: "Map Pin",
    category: "maps-travel",
    hue: "red",
    tags: ["location", "place", "gps"],
    body: "M12 2.8C7.9 2.8 4.8 5.9 4.8 9.9C4.8 15.2 12 21.2 12 21.2C12 21.2 19.2 15.2 19.2 9.9C19.2 5.9 16.1 2.8 12 2.8Z",
    outline: `<path d="M12 3.1C8.1 3.1 5.1 6.1 5.1 9.9C5.1 14.9 12 20.8 12 20.8C12 20.8 18.9 14.9 18.9 9.9C18.9 6.1 15.9 3.1 12 3.1Z" ${S} /><circle cx="12" cy="9.9" r="2.6" ${S} />`,
    solidCutout: '<circle cx="12" cy="9.9" r="2.5" fill="currentColor" />',
  },
  bookmark: {
    key: "bookmark",
    label: "Bookmark",
    category: "files",
    hue: "coral",
    tags: ["save", "favorite", "mark"],
    body: "M5.8 5.4C5.8 4 7 2.8 8.4 2.8H15.6C17 2.8 18.2 4 18.2 5.4V19.9C18.2 20.8 17.2 21.3 16.5 20.8L12 17.6L7.5 20.8C6.8 21.3 5.8 20.8 5.8 19.9V5.4Z",
    outline: `<path d="M6.2 5.6C6.2 4.3 7.3 3.2 8.6 3.2H15.4C16.7 3.2 17.8 4.3 17.8 5.6V19.6C17.8 20.4 16.9 20.9 16.2 20.4L12 17.3L7.8 20.4C7.1 20.9 6.2 20.4 6.2 19.6V5.6Z" ${S} />`,
  },
  tag: {
    key: "tag",
    label: "Tag",
    category: "commerce",
    hue: "violet",
    tags: ["label", "price", "category"],
    body: "M3.4 10.6V5.6C3.4 4.4 4.4 3.4 5.6 3.4H10.6C11.4 3.4 12.1 3.7 12.7 4.3L19.9 11.5C21 12.6 21 14.3 19.9 15.4L15.4 19.9C14.3 21 12.6 21 11.5 19.9L4.3 12.7C3.7 12.1 3.4 11.4 3.4 10.6Z",
    outline: `<path d="M3.8 10.5V5.8C3.8 4.7 4.7 3.8 5.8 3.8H10.5C11.2 3.8 11.9 4.1 12.4 4.6L19.5 11.7C20.4 12.6 20.4 14.1 19.5 15L15 19.5C14.1 20.4 12.6 20.4 11.7 19.5L4.6 12.4C4.1 11.9 3.8 11.2 3.8 10.5Z" ${S} /><circle cx="8.2" cy="8.2" r="1.4" fill="currentColor" />`,
    solidCutout: '<circle cx="8.2" cy="8.2" r="1.5" fill="currentColor" />',
  },
  heart: {
    key: "heart",
    label: "Heart",
    category: "health-science",
    hue: "red",
    tags: ["like", "love", "favorite"],
    body: "M12 20.6C12 20.6 3.4 15.6 3.4 9.2C3.4 6 5.9 3.8 8.7 3.8C10.4 3.8 11.4 4.7 12 5.6C12.6 4.7 13.6 3.8 15.3 3.8C18.1 3.8 20.6 6 20.6 9.2C20.6 15.6 12 20.6 12 20.6Z",
    outline: `<path d="M12 20.2C12 20.2 3.8 15.3 3.8 9.2C3.8 6.3 6.1 4.2 8.7 4.2C10.3 4.2 11.4 5 12 6C12.6 5 13.7 4.2 15.3 4.2C17.9 4.2 20.2 6.3 20.2 9.2C20.2 15.3 12 20.2 12 20.2Z" ${S} />`,
  },
  star: {
    key: "star",
    label: "Star",
    category: "sports-games",
    hue: "amber",
    tags: ["rating", "favorite", "featured"],
    body: "M12 2.9L14.8 8.6L21.1 9.5L16.5 13.9L17.6 20.2L12 17.2L6.4 20.2L7.5 13.9L2.9 9.5L9.2 8.6L12 2.9Z",
    outline: `<path d="M12 3.4L14.6 8.8L20.5 9.6L16.2 13.8L17.3 19.7L12 16.9L6.7 19.7L7.8 13.8L3.5 9.6L9.4 8.8L12 3.4Z" ${S} />`,
  },
  lock: {
    key: "lock",
    label: "Lock",
    category: "security",
    hue: "violet",
    tags: ["private", "secure", "password"],
    body: pillHolePath(4.2, 10.6, 15.6, 10.2, 3.2),
    outline: `<rect x="4.6" y="10.8" width="14.8" height="9.6" rx="3" ${S} /><path d="M8 10.8V7.8C8 5.6 9.8 3.8 12 3.8C14.2 3.8 16 5.6 16 7.8V10.8" ${S} />`,
    solidSecondary: '<path d="M8 10.8V7.8C8 5.6 9.8 3.8 12 3.8C14.2 3.8 16 5.6 16 7.8V10.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none" />',
    solidCutout: '<circle cx="12" cy="15.4" r="1.4" fill="currentColor" />',
  },
  key: {
    key: "key",
    label: "Key",
    category: "security",
    hue: "amber",
    tags: ["access", "auth", "token"],
    body: circleHolePath(8.2, 15.2, 4.6),
    outline: `<circle cx="8.2" cy="15.2" r="4.2" ${S} /><path d="M11.3 12.1L19.6 3.8M16.2 7.2L18.8 9.8" ${S} />`,
    solidSecondary: '<path d="M11.3 12.1L19.6 3.8M16.2 7.2L18.8 9.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
    solidCutout: '<circle cx="8.2" cy="15.2" r="1.7" fill="currentColor" />',
  },
  server: {
    key: "server",
    label: "Server",
    category: "development",
    hue: "indigo",
    tags: ["host", "rack", "backend"],
    body: `${pillHolePath(3.2, 3.6, 17.6, 7.2, 2.4)} ${pillHolePath(3.2, 13.2, 17.6, 7.2, 2.4)}`,
    outline: `<rect x="3.4" y="3.8" width="17.2" height="6.8" rx="2.4" ${S} /><rect x="3.4" y="13.4" width="17.2" height="6.8" rx="2.4" ${S} /><circle cx="7.4" cy="7.2" r="1" fill="currentColor" /><circle cx="7.4" cy="16.8" r="1" fill="currentColor" />`,
    solidCutout: '<circle cx="7.4" cy="7.2" r="1.2" fill="currentColor" /><circle cx="7.4" cy="16.8" r="1.2" fill="currentColor" />',
  },
  image: {
    key: "image",
    label: "Image",
    category: "media",
    hue: "emerald",
    tags: ["photo", "picture", "gallery"],
    body: pillHolePath(3, 3.8, 18, 16.4, 3.6),
    outline: `<rect x="3.2" y="4" width="17.6" height="16" rx="3.4" ${S} /><circle cx="8.8" cy="9.2" r="1.6" ${S} /><path d="M4.6 18.2L9.2 13.6L12.6 16.8L16 12.6L19.8 16.4" ${S} />`,
    solidCutout: '<circle cx="8.8" cy="9.2" r="1.7" fill="currentColor" /><path d="M4.8 18.2L9.2 13.6L12.6 16.8L16 12.6L19.6 16.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  camera: {
    key: "camera",
    label: "Camera",
    category: "media",
    hue: "violet",
    tags: ["photo", "snapshot", "lens"],
    body: pillHolePath(2.8, 6.2, 18.4, 13.8, 3.4),
    outline: `<rect x="3" y="6.4" width="18" height="13.4" rx="3.2" ${S} /><path d="M8.4 6.4L9.8 4.2H14.2L15.6 6.4" ${S} /><circle cx="12" cy="13.1" r="3.4" ${S} />`,
    solidSecondary: '<path d="M8.4 6.4L9.8 4.2H14.2L15.6 6.4Z" fill="currentColor" />',
    solidCutout: '<circle cx="12" cy="13.1" r="3.2" fill="currentColor" />',
  },
  video: {
    key: "video",
    label: "Video",
    category: "media",
    hue: "coral",
    tags: ["movie", "record", "clip"],
    body: pillHolePath(2.8, 6.2, 13.4, 11.6, 3.2),
    outline: `<rect x="3" y="6.4" width="13" height="11.2" rx="3" ${S} /><path d="M16 10L20.4 7.4C20.8 7.2 21.2 7.5 21.2 7.9V16.1C21.2 16.5 20.8 16.8 20.4 16.6L16 14" ${S} />`,
    solidSecondary: '<path d="M16 10L20.4 7.4C20.8 7.2 21.2 7.5 21.2 7.9V16.1C21.2 16.5 20.8 16.8 20.4 16.6L16 14Z" fill="currentColor" />',
  },
  home: {
    key: "home",
    label: "Home",
    category: "buildings",
    hue: "orange",
    tags: ["house", "property", "main"],
    body: "M12 3.2L20.2 10.2V17.4C20.2 19.3 18.7 20.8 16.8 20.8H7.2C5.3 20.8 3.8 19.3 3.8 17.4V10.2L12 3.2Z",
    outline: `<path d="M3.8 10.4L12 3.4L20.2 10.4V17.4C20.2 19.2 18.8 20.6 17 20.6H7C5.2 20.6 3.8 19.2 3.8 17.4V10.4Z" ${S} /><path d="M9.6 20.6V14.8H14.4V20.6" ${S} />`,
    solidCutout: '<rect x="9.6" y="14.6" width="4.8" height="6.2" rx="1.2" fill="currentColor" />',
  },
  clipboard: {
    key: "clipboard",
    label: "Clipboard",
    category: "actions",
    hue: "teal",
    tags: ["paste", "tasks", "notes"],
    body: pillHolePath(4.4, 4.4, 15.2, 16.6, 3.2),
    outline: `<rect x="4.6" y="4.6" width="14.8" height="16.2" rx="3" ${S} /><rect x="8.8" y="2.8" width="6.4" height="3.2" rx="1.4" ${S} />`,
    solidSecondary: '<rect x="8.6" y="2.6" width="6.8" height="3.6" rx="1.6" fill="currentColor" />',
  },
  book: {
    key: "book",
    label: "Book",
    category: "files",
    hue: "indigo",
    tags: ["read", "manual", "docs"],
    body: pillHolePath(4.4, 2.8, 15.2, 18.4, 3),
    outline: `<rect x="4.6" y="3" width="14.8" height="18" rx="2.8" ${S} /><path d="M4.6 17.2C4.6 16 5.6 15 6.8 15H19.4" ${S} />`,
    solidCutout: '<path d="M4.6 17.2C4.6 16 5.6 15 6.8 15H19.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  ticket: {
    key: "ticket",
    label: "Ticket",
    category: "commerce",
    hue: "pink",
    tags: ["coupon", "voucher", "pass"],
    body: pillHolePath(2.8, 6.2, 18.4, 11.6, 3),
    outline: `<rect x="3" y="6.4" width="18" height="11.2" rx="2.8" ${S} /><path d="M10.4 6.6V17.4" ${S} stroke-dasharray="2.4 2.4" />`,
    solidCutout: '<path d="M10.4 7.8V16.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="2 2.4" fill="none" />',
  },
  globe: {
    key: "globe",
    label: "Globe",
    category: "maps-travel",
    hue: "sky",
    tags: ["world", "web", "network"],
    body: circleHolePath(12, 12, 8.8),
    outline: `<circle cx="12" cy="12" r="8.6" ${S} /><ellipse cx="12" cy="12" rx="3.8" ry="8.6" ${S} /><path d="M3.6 12H20.4" ${S} />`,
    solidCutout: '<ellipse cx="12" cy="12" rx="3.8" ry="8.4" stroke="currentColor" stroke-width="1.8" fill="none" /><path d="M3.6 12H20.4" stroke="currentColor" stroke-width="1.8" fill="none" />',
  },
  laptop: {
    key: "laptop",
    label: "Laptop",
    category: "devices",
    hue: "slate",
    tags: ["computer", "notebook", "device"],
    body: pillHolePath(4.2, 4.6, 15.6, 11.2, 2.4),
    outline: `<rect x="4.4" y="4.8" width="15.2" height="10.8" rx="2.4" ${S} /><path d="M2.6 18.4H21.4" ${S} />`,
    solidSecondary: '<path d="M2.6 18.4H21.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none" />',
  },
  phone: {
    key: "phone",
    label: "Phone",
    category: "devices",
    hue: "blue",
    tags: ["mobile", "smartphone", "cell"],
    body: pillHolePath(6.2, 2.8, 11.6, 18.4, 3),
    outline: `<rect x="6.4" y="3" width="11.2" height="18" rx="2.8" ${S} /><path d="M10.4 17.6H13.6" ${S} />`,
    solidCutout: '<path d="M10.4 17.6H13.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  monitor: {
    key: "monitor",
    label: "Monitor",
    category: "devices",
    hue: "indigo",
    tags: ["screen", "display", "desktop"],
    body: pillHolePath(2.8, 4.2, 18.4, 12.6, 2.8),
    outline: `<rect x="3" y="4.4" width="18" height="12.2" rx="2.6" ${S} /><path d="M8.6 20H15.4M12 16.6V20" ${S} />`,
    solidSecondary: '<path d="M8.6 20H15.4M12 16.6V20" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none" />',
  },
  printer: {
    key: "printer",
    label: "Printer",
    category: "devices",
    hue: "slate",
    tags: ["print", "paper", "office"],
    body: pillHolePath(3.2, 8.8, 17.6, 8.4, 2.6),
    outline: `<rect x="3.4" y="9" width="17.2" height="8" rx="2.4" ${S} /><path d="M7.2 9V4.2H16.8V9" ${S} /><rect x="7.4" y="13.8" width="9.2" height="6.2" rx="1.4" ${S} />`,
    solidSecondary: '<path d="M7.2 9V4.4H16.8V9" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" fill="none" /><rect x="7.4" y="14.2" width="9.2" height="5.8" rx="1.4" fill="currentColor" />',
  },
  box: {
    key: "box",
    label: "Box",
    category: "commerce",
    hue: "amber",
    tags: ["cube", "container", "parcel"],
    body: pillHolePath(3.4, 4.4, 17.2, 15.6, 3.2),
    outline: `<rect x="3.6" y="4.6" width="16.8" height="15.2" rx="3" ${S} /><path d="M3.6 9.4H20.4M9.4 13.4H14.6" ${S} />`,
    solidCutout: '<path d="M3.8 9.4H20.2M9.4 13.4H14.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  inbox: {
    key: "inbox",
    label: "Inbox",
    category: "communication",
    hue: "sky",
    tags: ["tray", "mail", "receive"],
    body: pillHolePath(3.2, 4.4, 17.6, 15.6, 3.4),
    outline: `<rect x="3.4" y="4.6" width="17.2" height="15.2" rx="3.2" ${S} /><path d="M3.6 13.2H8.4L10 15.6H14L15.6 13.2H20.4" ${S} />`,
    solidCutout: '<path d="M3.8 13.2H8.4L10 15.6H14L15.6 13.2H20.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  archive: {
    key: "archive",
    label: "Archive",
    category: "files",
    hue: "orange",
    tags: ["store", "history", "box"],
    body: `${pillHolePath(3.2, 4, 17.6, 4.6, 1.8)} M5 9.6H19V17.4C19 19.1 17.7 20.4 16 20.4H8C6.3 20.4 5 19.1 5 17.4V9.6Z`,
    outline: `<rect x="3.4" y="4.2" width="17.2" height="4.2" rx="1.6" ${S} /><path d="M5 8.4V17.4C5 19.1 6.3 20.4 8 20.4H16C17.7 20.4 19 19.1 19 17.4V8.4M9.8 13H14.2" ${S} />`,
    solidCutout: '<path d="M9.8 13.6H14.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  truck: {
    key: "truck",
    label: "Truck",
    category: "commerce",
    hue: "teal",
    tags: ["delivery", "shipping", "freight"],
    body: pillHolePath(2.8, 6.4, 11.4, 9.6, 2.2),
    outline: `<rect x="3" y="6.6" width="11" height="9.2" rx="2" ${S} /><path d="M14 9.6H17.8L20.8 12.8V15.8H14" ${S} /><circle cx="7.4" cy="17.6" r="2" ${S} /><circle cx="17.4" cy="17.6" r="2" ${S} />`,
    solidSecondary: '<path d="M14 9.6H17.8L20.8 12.8V15.8H14Z" fill="currentColor" /><circle cx="7.4" cy="17.6" r="2.2" fill="currentColor" /><circle cx="17.4" cy="17.6" r="2.2" fill="currentColor" />',
  },
  mic: {
    key: "mic",
    label: "Mic",
    category: "media",
    hue: "coral",
    tags: ["audio", "voice", "record"],
    body: pillHolePath(8.6, 3, 6.8, 11.2, 3.4),
    outline: `<rect x="8.8" y="3.2" width="6.4" height="10.8" rx="3.2" ${S} /><path d="M5.6 11.4C5.6 14.9 8.5 17.6 12 17.6C15.5 17.6 18.4 14.9 18.4 11.4M12 17.6V20.8" ${S} />`,
    solidSecondary: '<path d="M5.6 11.4C5.6 14.9 8.5 17.6 12 17.6C15.5 17.6 18.4 14.9 18.4 11.4M12 17.6V20.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none" />',
  },
  sun: {
    key: "sun",
    label: "Sun",
    category: "weather-nature",
    hue: "amber",
    tags: ["day", "light", "bright"],
    body: circleHolePath(12, 12, 4.6),
    outline: `<circle cx="12" cy="12" r="4.4" ${S} /><path d="M12 3.2V5.2M12 18.8V20.8M3.2 12H5.2M18.8 12H20.8M5.8 5.8L7.2 7.2M16.8 16.8L18.2 18.2M18.2 5.8L16.8 7.2M7.2 16.8L5.8 18.2" ${S} />`,
    solidSecondary: '<path d="M12 3.2V5.2M12 18.8V20.8M3.2 12H5.2M18.8 12H20.8M5.8 5.8L7.2 7.2M16.8 16.8L18.2 18.2M18.2 5.8L16.8 7.2M7.2 16.8L5.8 18.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" fill="none" />',
  },
  moon: {
    key: "moon",
    label: "Moon",
    category: "weather-nature",
    hue: "violet",
    tags: ["night", "dark", "sleep"],
    body: "M19.8 14.8C18.5 15.4 17.1 15.7 15.6 15.7C11.1 15.7 7.5 12.1 7.5 7.6C7.5 6.1 7.9 4.7 8.5 3.5C5.4 4.8 3.2 7.9 3.2 11.6C3.2 16.5 7.2 20.5 12.1 20.5C15.7 20.5 18.7 18.2 19.8 14.8Z",
    outline: `<path d="M19.6 14.6C18.4 15.2 17 15.5 15.6 15.5C11.2 15.5 7.6 11.9 7.6 7.5C7.6 6.1 8 4.7 8.6 3.6C5.6 4.9 3.4 7.9 3.4 11.5C3.4 16.3 7.3 20.2 12.1 20.2C15.5 20.2 18.4 18 19.6 14.6Z" ${S} />`,
  },
  flame: {
    key: "flame",
    label: "Flame",
    category: "weather-nature",
    hue: "orange",
    tags: ["fire", "hot", "trending"],
    body: "M12.2 2.9C13.6 5.6 16.8 7.5 17.8 10.7C18.4 12.8 18.6 16.1 16.2 18.6C14.7 20.2 12.8 20.9 11.2 20.9C7.8 20.9 5.4 18.4 5.4 14.9C5.4 11.4 8 8.9 9.5 6.7C10.5 5.2 11.4 4 12.2 2.9Z",
    outline: `<path d="M12.2 3.3C13.5 5.9 16.5 7.7 17.4 10.7C18 12.7 18.1 15.8 15.9 18.2C14.5 19.7 12.8 20.4 11.2 20.4C8 20.4 5.8 18 5.8 14.8C5.8 11.5 8.2 9.1 9.6 7C10.6 5.5 11.4 4.3 12.2 3.3Z" ${S} />`,
  },
  leaf: {
    key: "leaf",
    label: "Leaf",
    category: "weather-nature",
    hue: "emerald",
    tags: ["eco", "plant", "green"],
    body: "M19.8 4.2C13.6 3.8 7.6 5.6 5.2 11.2C3.9 14.2 5.2 17.6 8.2 18.9C13.8 21.3 19.6 15.2 19.8 4.2Z",
    outline: `<path d="M19.6 4.4C13.8 4 8 5.8 5.6 11.2C4.4 14 5.6 17.2 8.4 18.4C13.8 20.8 19.2 15 19.6 4.4Z" ${S} /><path d="M5.2 19.2L13.8 10.6" ${S} />`,
    solidSecondary: '<path d="M5 19.4L7.4 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />',
    solidCutout: '<path d="M7.4 17L13.8 10.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
  droplet: {
    key: "droplet",
    label: "Droplet",
    category: "weather-nature",
    hue: "cyan",
    tags: ["water", "rain", "liquid"],
    body: "M12 2.8C12 2.8 5.2 9.7 5.2 14.3C5.2 18 8.2 21 12 21C15.8 21 18.8 18 18.8 14.3C18.8 9.7 12 2.8 12 2.8Z",
    outline: `<path d="M12 3.2C12 3.2 5.5 9.8 5.5 14.3C5.5 17.8 8.4 20.6 12 20.6C15.6 20.6 18.5 17.8 18.5 14.3C18.5 9.8 12 3.2 12 3.2Z" ${S} />`,
  },
  building: {
    key: "building",
    label: "Building",
    category: "buildings",
    hue: "slate",
    tags: ["office", "company", "city"],
    body: pillHolePath(4.8, 3, 14.4, 18, 2.4),
    outline: `<rect x="5" y="3.2" width="14" height="17.6" rx="2.2" ${S} /><path d="M9 7.4H10.6M13.4 7.4H15M9 11.4H10.6M13.4 11.4H15M10.4 20.8V15.8H13.6V20.8" ${S} />`,
    solidCutout: '<path d="M9 7.4H10.6M13.4 7.4H15M9 11.4H10.6M13.4 11.4H15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" /><rect x="10.4" y="15.8" width="3.2" height="5.2" rx="0.9" fill="currentColor" />',
  },
  battery: {
    key: "battery",
    label: "Battery",
    category: "devices",
    hue: "emerald",
    tags: ["power", "charge", "energy"],
    body: pillHolePath(2.8, 7, 16.4, 10, 2.6),
    outline: `<rect x="3" y="7.2" width="16" height="9.6" rx="2.4" ${S} /><path d="M21 10.2V13.8" ${S} />`,
    solidSecondary: '<path d="M21 10.2V13.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none" />',
  },
  wifi: {
    key: "wifi",
    label: "Wi-Fi",
    category: "devices",
    hue: "sky",
    tags: ["internet", "wireless", "network"],
    body: "M3.2 9.4C8.2 5.2 15.8 5.2 20.8 9.4L12 18.8L3.2 9.4Z",
    outline: `<path d="M3.4 9.6C8.3 5.4 15.7 5.4 20.6 9.6M6.6 13.2C9.7 10.4 14.3 10.4 17.4 13.2" ${S} /><circle cx="12" cy="17.6" r="1.4" fill="currentColor" />`,
    strokeOnly: true,
  },
  trophy: {
    key: "trophy",
    label: "Trophy",
    category: "sports-games",
    hue: "amber",
    tags: ["award", "win", "prize"],
    body: "M6.8 4H17.2V10.4C17.2 13.4 14.9 15.6 12 15.6C9.1 15.6 6.8 13.4 6.8 10.4V4Z",
    outline: `<path d="M7 4.2H17V10.2C17 13.1 14.8 15.2 12 15.2C9.2 15.2 7 13.1 7 10.2V4.2ZM7 6.2H4.8C3.8 6.2 3.2 7 3.2 8C3.2 10 4.6 11.4 7 11.4M17 6.2H19.2C20.2 6.2 20.8 7 20.8 8C20.8 10 19.4 11.4 17 11.4M12 15.2V19.6M8.4 19.6H15.6" ${S} />`,
    solidSecondary: '<path d="M7 6.2H4.8C3.8 6.2 3.2 7 3.2 8C3.2 10 4.6 11.4 7 11.4M17 6.2H19.2C20.2 6.2 20.8 7 20.8 8C20.8 10 19.4 11.4 17 11.4M12 15V19.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><rect x="7.8" y="18.2" width="8.4" height="2.4" rx="1.2" fill="currentColor" />',
  },
  music: {
    key: "music",
    label: "Music",
    category: "media",
    hue: "pink",
    tags: ["audio", "song", "note"],
    body: `${circleHolePath(7.4, 17, 3)} ${circleHolePath(17, 15.4, 3)}`,
    outline: `<path d="M10.4 16.8V5.6L20 3.8V15.2" ${S} /><circle cx="7.4" cy="17" r="2.8" ${S} /><circle cx="17" cy="15.4" r="2.8" ${S} />`,
    solidSecondary: '<path d="M10 16.8V5.8L19.6 4V15.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  headphones: {
    key: "headphones",
    label: "Headphones",
    category: "media",
    hue: "indigo",
    tags: ["audio", "listen", "podcast"],
    body: `${pillHolePath(3.2, 12.6, 4.2, 6.8, 2)} ${pillHolePath(16.6, 12.6, 4.2, 6.8, 2)}`,
    outline: `<path d="M4.2 14.4V11.8C4.2 7.5 7.7 4 12 4C16.3 4 19.8 7.5 19.8 11.8V14.4" ${S} /><rect x="3.6" y="12.8" width="3.8" height="6.4" rx="1.8" ${S} /><rect x="16.6" y="12.8" width="3.8" height="6.4" rx="1.8" ${S} />`,
    solidSecondary: '<path d="M4.4 14.2V11.8C4.4 7.5 7.8 4.2 12 4.2C16.2 4.2 19.6 7.5 19.6 11.8V14.2" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none" />',
  },
  terminal: {
    key: "terminal",
    label: "Terminal",
    category: "development",
    hue: "slate",
    tags: ["cli", "shell", "console"],
    body: pillHolePath(3, 4.2, 18, 15.6, 3.4),
    outline: `<rect x="3.2" y="4.4" width="17.6" height="15.2" rx="3.2" ${S} /><path d="M7.2 9.4L10.4 12L7.2 14.6M12.2 14.6H16.4" ${S} />`,
    solidCutout: '<path d="M7.2 9.4L10.4 12L7.2 14.6M12.2 14.6H16.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" />',
  },
  code: {
    key: "code",
    label: "Code",
    category: "development",
    hue: "indigo",
    tags: ["dev", "syntax", "html"],
    body: pillHolePath(3, 4.2, 18, 15.6, 3.4),
    outline: `<path d="M8.6 7.8L4.4 12L8.6 16.2M15.4 7.8L19.6 12L15.4 16.2M13.2 6.4L10.8 17.6" ${S} />`,
    strokeOnly: true,
  },
  gift: {
    key: "gift",
    label: "Gift",
    category: "commerce",
    hue: "pink",
    tags: ["present", "reward", "bonus"],
    body: pillHolePath(4, 9.6, 16, 10.8, 2.8),
    outline: `<rect x="4.2" y="9.8" width="15.6" height="10.4" rx="2.6" ${S} /><rect x="3" y="6.8" width="18" height="3.2" rx="1.4" ${S} /><path d="M12 6.8V20.2" ${S} />`,
    solidSecondary: '<rect x="3" y="6.6" width="18" height="3.4" rx="1.5" fill="currentColor" />',
    solidCutout: '<path d="M12 9.6V20.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none" />',
  },
};

export type BadgeKey =
  | "plus"
  | "minus"
  | "check"
  | "x"
  | "lock"
  | "search"
  | "clock"
  | "star"
  | "heart"
  | "alert"
  | "info"
  | "question"
  | "download"
  | "upload"
  | "edit"
  | "cog"
  | "code"
  | "bolt"
  | "sync"
  | "arrow-up"
  | "arrow-down"
  | "off"
  | "dot"
  | "dollar"
  | "percent"
  | "eye"
  | "trash"
  | "sparkle"
  | "pause"
  | "play";

interface BadgeMeta {
  label: string;
  hue: ColourHue;
  glyph: string;
  solidGlyph: string;
}

const BADGE_MAP: Record<BadgeKey, BadgeMeta> = {
  plus: {
    label: "Plus",
    hue: "blue",
    glyph: '<path d="M17.2 15.2V19.2M15.2 17.2H19.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" />',
    solidGlyph: '<path d="M17.2 15.2V19.2M15.2 17.2H19.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" />',
  },
  minus: {
    label: "Minus",
    hue: "red",
    glyph: '<path d="M15.2 17.2H19.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" />',
    solidGlyph: '<path d="M15.2 17.2H19.2" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" />',
  },
  check: {
    label: "Check",
    hue: "emerald",
    glyph: '<path d="M15.3 17.3L16.6 18.6L19.2 15.8" fill="none" stroke="#FFFFFF" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M15.3 17.3L16.6 18.6L19.2 15.8" fill="none" stroke="#FFFFFF" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" />',
  },
  x: {
    label: "X",
    hue: "red",
    glyph: '<path d="M15.7 15.7L18.7 18.7M18.7 15.7L15.7 18.7" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" />',
    solidGlyph: '<path d="M15.7 15.7L18.7 18.7M18.7 15.7L15.7 18.7" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" />',
  },
  lock: {
    label: "Lock",
    hue: "violet",
    glyph: '<rect x="15.4" y="16.9" width="3.6" height="2.6" rx="0.8" fill="#FFFFFF" /><path d="M16.1 16.9V16C16.1 15.3 16.6 14.8 17.2 14.8C17.8 14.8 18.3 15.3 18.3 16V16.9" fill="none" stroke="#FFFFFF" stroke-width="1.2" />',
    solidGlyph: '<rect x="15.4" y="16.9" width="3.6" height="2.6" rx="0.8" fill="#FFFFFF" /><path d="M16.1 16.9V16C16.1 15.3 16.6 14.8 17.2 14.8C17.8 14.8 18.3 15.3 18.3 16V16.9" fill="none" stroke="#FFFFFF" stroke-width="1.2" />',
  },
  search: {
    label: "Search",
    hue: "sky",
    glyph: '<circle cx="16.7" cy="16.7" r="1.6" fill="none" stroke="#FFFFFF" stroke-width="1.3" /><path d="M17.9 17.9L19.1 19.1" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" />',
    solidGlyph: '<circle cx="16.7" cy="16.7" r="1.6" fill="none" stroke="#FFFFFF" stroke-width="1.3" /><path d="M17.9 17.9L19.1 19.1" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" />',
  },
  clock: {
    label: "Clock",
    hue: "orange",
    glyph: '<path d="M17.2 15.4V17.3L18.5 18.1" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M17.2 15.4V17.3L18.5 18.1" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  star: {
    label: "Star",
    hue: "amber",
    glyph: '<path d="M17.2 14.8L17.9 16.4L19.6 16.6L18.3 17.8L18.6 19.5L17.2 18.6L15.8 19.5L16.1 17.8L14.8 16.6L16.5 16.4L17.2 14.8Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M17.2 14.8L17.9 16.4L19.6 16.6L18.3 17.8L18.6 19.5L17.2 18.6L15.8 19.5L16.1 17.8L14.8 16.6L16.5 16.4L17.2 14.8Z" fill="#FFFFFF" />',
  },
  heart: {
    label: "Heart",
    hue: "coral",
    glyph: '<path d="M17.2 19.3C17.2 19.3 15 17.9 15 16.3C15 15.5 15.6 15 16.3 15C16.7 15 17 15.2 17.2 15.5C17.4 15.2 17.7 15 18.1 15C18.8 15 19.4 15.5 19.4 16.3C19.4 17.9 17.2 19.3 17.2 19.3Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M17.2 19.3C17.2 19.3 15 17.9 15 16.3C15 15.5 15.6 15 16.3 15C16.7 15 17 15.2 17.2 15.5C17.4 15.2 17.7 15 18.1 15C18.8 15 19.4 15.5 19.4 16.3C19.4 17.9 17.2 19.3 17.2 19.3Z" fill="#FFFFFF" />',
  },
  alert: {
    label: "Alert",
    hue: "amber",
    glyph: '<path d="M17.2 15.1V17.4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" /><circle cx="17.2" cy="19.1" r="0.8" fill="#FFFFFF" />',
    solidGlyph: '<path d="M17.2 15.1V17.4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" /><circle cx="17.2" cy="19.1" r="0.8" fill="#FFFFFF" />',
  },
  info: {
    label: "Info",
    hue: "sky",
    glyph: '<circle cx="17.2" cy="15.3" r="0.75" fill="#FFFFFF" /><path d="M17.2 16.9V19.1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />',
    solidGlyph: '<circle cx="17.2" cy="15.3" r="0.75" fill="#FFFFFF" /><path d="M17.2 16.9V19.1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" />',
  },
  question: {
    label: "Help",
    hue: "indigo",
    glyph: '<path d="M16.2 15.8C16.2 15.2 16.6 14.9 17.2 14.9C17.8 14.9 18.2 15.3 18.2 15.8C18.2 16.4 17.2 16.6 17.2 17.4" fill="none" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" /><circle cx="17.2" cy="19.1" r="0.7" fill="#FFFFFF" />',
    solidGlyph: '<path d="M16.2 15.8C16.2 15.2 16.6 14.9 17.2 14.9C17.8 14.9 18.2 15.3 18.2 15.8C18.2 16.4 17.2 16.6 17.2 17.4" fill="none" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" /><circle cx="17.2" cy="19.1" r="0.7" fill="#FFFFFF" />',
  },
  download: {
    label: "Download",
    hue: "blue",
    glyph: '<path d="M17.2 15.1V18.8M15.6 17.4L17.2 19L18.8 17.4" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M17.2 15.1V18.8M15.6 17.4L17.2 19L18.8 17.4" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  upload: {
    label: "Upload",
    hue: "teal",
    glyph: '<path d="M17.2 19.1V15.4M15.6 16.8L17.2 15.2L18.8 16.8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M17.2 19.1V15.4M15.6 16.8L17.2 15.2L18.8 16.8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  edit: {
    label: "Edit",
    hue: "indigo",
    glyph: '<path d="M15.6 18.8L16.1 17.1L18.3 14.9L19.4 16L17.2 18.2L15.6 18.8Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M15.6 18.8L16.1 17.1L18.3 14.9L19.4 16L17.2 18.2L15.6 18.8Z" fill="#FFFFFF" />',
  },
  cog: {
    label: "Settings",
    hue: "slate",
    glyph: '<circle cx="17.2" cy="17.2" r="1.8" fill="none" stroke="#FFFFFF" stroke-width="1.4" />',
    solidGlyph: '<circle cx="17.2" cy="17.2" r="1.8" fill="none" stroke="#FFFFFF" stroke-width="1.4" />',
  },
  code: {
    label: "Code",
    hue: "indigo",
    glyph: '<path d="M16.1 15.9L14.9 17.2L16.1 18.5M18.3 15.9L19.5 17.2L18.3 18.5" fill="none" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M16.1 15.9L14.9 17.2L16.1 18.5M18.3 15.9L19.5 17.2L18.3 18.5" fill="none" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />',
  },
  bolt: {
    label: "Bolt",
    hue: "amber",
    glyph: '<path d="M17.6 14.8L15.6 17.5H17.3L16.8 19.6L18.8 16.9H17.1L17.6 14.8Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M17.6 14.8L15.6 17.5H17.3L16.8 19.6L18.8 16.9H17.1L17.6 14.8Z" fill="#FFFFFF" />',
  },
  sync: {
    label: "Sync",
    hue: "cyan",
    glyph: '<path d="M15.4 17.2C15.4 16.2 16.2 15.4 17.2 15.4C18 15.4 18.6 15.9 18.9 16.5M19 17.2C19 18.2 18.2 19 17.2 19C16.4 19 15.8 18.5 15.5 17.9" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" />',
    solidGlyph: '<path d="M15.4 17.2C15.4 16.2 16.2 15.4 17.2 15.4C18 15.4 18.6 15.9 18.9 16.5M19 17.2C19 18.2 18.2 19 17.2 19C16.4 19 15.8 18.5 15.5 17.9" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" />',
  },
  "arrow-up": {
    label: "Up",
    hue: "emerald",
    glyph: '<path d="M17.2 19.2V15.3M15.6 16.8L17.2 15.2L18.8 16.8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M17.2 19.2V15.3M15.6 16.8L17.2 15.2L18.8 16.8" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  "arrow-down": {
    label: "Down",
    hue: "red",
    glyph: '<path d="M17.2 15.2V19.1M15.6 17.6L17.2 19.2L18.8 17.6" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M17.2 15.2V19.1M15.6 17.6L17.2 19.2L18.8 17.6" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />',
  },
  off: {
    label: "Off",
    hue: "red",
    glyph: '<path d="M15.6 18.8L18.8 15.6" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" />',
    solidGlyph: '<path d="M15.6 18.8L18.8 15.6" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" />',
  },
  dot: {
    label: "Badge",
    hue: "red",
    glyph: '<circle cx="17.2" cy="17.2" r="1.4" fill="#FFFFFF" />',
    solidGlyph: '<circle cx="17.2" cy="17.2" r="1.4" fill="#FFFFFF" />',
  },
  dollar: {
    label: "Dollar",
    hue: "emerald",
    glyph: '<path d="M17.2 14.9V19.5M18.3 15.8C17.8 15.4 16.3 15.5 16.3 16.3C16.3 17.1 18.1 17.1 18.1 18C18.1 18.8 16.6 18.9 16.1 18.5" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" />',
    solidGlyph: '<path d="M17.2 14.9V19.5M18.3 15.8C17.8 15.4 16.3 15.5 16.3 16.3C16.3 17.1 18.1 17.1 18.1 18C18.1 18.8 16.6 18.9 16.1 18.5" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" />',
  },
  percent: {
    label: "Percent",
    hue: "pink",
    glyph: '<path d="M15.8 18.6L18.6 15.8" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" /><circle cx="15.8" cy="15.8" r="0.6" fill="#FFFFFF" /><circle cx="18.6" cy="18.6" r="0.6" fill="#FFFFFF" />',
    solidGlyph: '<path d="M15.8 18.6L18.6 15.8" stroke="#FFFFFF" stroke-width="1.35" stroke-linecap="round" /><circle cx="15.8" cy="15.8" r="0.6" fill="#FFFFFF" /><circle cx="18.6" cy="18.6" r="0.6" fill="#FFFFFF" />',
  },
  eye: {
    label: "View",
    hue: "sky",
    glyph: '<path d="M14.9 17.2C15.5 16 16.3 15.5 17.2 15.5C18.1 15.5 18.9 16 19.5 17.2C18.9 18.4 18.1 18.9 17.2 18.9C16.3 18.9 15.5 18.4 14.9 17.2Z" fill="none" stroke="#FFFFFF" stroke-width="1.2" /><circle cx="17.2" cy="17.2" r="0.7" fill="#FFFFFF" />',
    solidGlyph: '<path d="M14.9 17.2C15.5 16 16.3 15.5 17.2 15.5C18.1 15.5 18.9 16 19.5 17.2C18.9 18.4 18.1 18.9 17.2 18.9C16.3 18.9 15.5 18.4 14.9 17.2Z" fill="none" stroke="#FFFFFF" stroke-width="1.2" /><circle cx="17.2" cy="17.2" r="0.7" fill="#FFFFFF" />',
  },
  trash: {
    label: "Delete",
    hue: "red",
    glyph: '<path d="M15.5 16H18.9M16.1 16L16.3 19.1H18.1L18.3 16" fill="none" stroke="#FFFFFF" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />',
    solidGlyph: '<path d="M15.5 16H18.9M16.1 16L16.3 19.1H18.1L18.3 16" fill="none" stroke="#FFFFFF" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />',
  },
  sparkle: {
    label: "AI",
    hue: "violet",
    glyph: '<path d="M17.2 14.8C17.4 16.2 18.2 17 19.6 17.2C18.2 17.4 17.4 18.2 17.2 19.6C17 18.2 16.2 17.4 14.8 17.2C16.2 17 17 16.2 17.2 14.8Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M17.2 14.8C17.4 16.2 18.2 17 19.6 17.2C18.2 17.4 17.4 18.2 17.2 19.6C17 18.2 16.2 17.4 14.8 17.2C16.2 17 17 16.2 17.2 14.8Z" fill="#FFFFFF" />',
  },
  pause: {
    label: "Pause",
    hue: "orange",
    glyph: '<path d="M16.1 15.6V18.8M18.3 15.6V18.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" />',
    solidGlyph: '<path d="M16.1 15.6V18.8M18.3 15.6V18.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" />',
  },
  play: {
    label: "Play",
    hue: "emerald",
    glyph: '<path d="M16.1 15.4L19 17.2L16.1 19V15.4Z" fill="#FFFFFF" />',
    solidGlyph: '<path d="M16.1 15.4L19 17.2L16.1 19V15.4Z" fill="#FFFFFF" />',
  },
};

/**
 * Generates a balanced 6-style badged icon with host artwork shifted to the upper-left
 * and a semantic circular badge anchored cleanly in the bottom-right corner.
 */
export function composeBadgedIcon(
  hostKey: keyof typeof HOST_TEMPLATES,
  badgeKey: BadgeKey,
  opts?: {
    id?: string;
    name?: string;
    category?: IconCategory;
    tags?: string[];
    purpose?: string;
    hue?: ColourHue;
  },
): IconDefinition {
  const host = HOST_TEMPLATES[hostKey];
  const badge = BADGE_MAP[badgeKey];
  const hostPal = COLOUR_PALETTES[opts?.hue ?? host.hue];
  const badgePal = COLOUR_PALETTES[badge.hue];

  const id = opts?.id ?? `${host.key}-${badgeKey}`;
  const name = opts?.name ?? `${host.label} ${badge.label}`;
  const category = opts?.category ?? host.category;
  const tags = opts?.tags ?? [...host.tags, badgeKey, badge.label.toLowerCase()];
  const purpose = opts?.purpose ?? `${host.label} with ${badge.label.toLowerCase()} indicator`;

  const hostT = "translate(0.2 0.2) scale(0.84)";
  const badgeGlyphMono = badge.glyph.replace(/#FFFFFF/g, "currentColor");
  const badgeCutout = badge.solidGlyph.replace(/#FFFFFF/gi, "var(--pebble-cut, var(--bg, #FFFFFF))");

  const line = `<g transform="${hostT}">${host.outline}</g><circle cx="17.2" cy="17.2" r="4.3" stroke="currentColor" stroke-width="var(--pebble-stroke, 1.75)" fill="none" /><g stroke="currentColor">${badgeGlyphMono.replace(/stroke="#FFFFFF"/g, 'stroke="currentColor"').replace(/fill="#FFFFFF"/g, 'fill="currentColor"')}</g>`;

  let solidHost: string;
  let twoToneHost: string;
  let colourHost: string;
  let hybridHost: string;
  let bulkHost: string;

  if (host.strokeOnly) {
    solidHost = setStrokeWidth(host.outline, "2.75");
    twoToneHost = `${setStrokeWidth(host.outline, "4.2").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.20"')}${host.outline}`;
    colourHost = `${colourReplace(setStrokeWidth(host.outline, "4.8"), hostPal.soft, hostPal.soft)}${colourReplace(setStrokeWidth(host.outline, "2.2"), hostPal.base, hostPal.deep)}`;
    hybridHost = `${setStrokeWidth(host.outline, "3.6").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.34"')}${setStrokeWidth(host.outline, "2.75")}`;
    bulkHost = `${setStrokeWidth(host.outline, "4.8").replace(/stroke="currentColor"/g, 'stroke="currentColor" stroke-opacity="0.30"')}${setStrokeWidth(host.outline, "2.2")}`;
  } else {
    solidHost = `<path fill="currentColor" d="${host.body}" />${host.solidSecondary ?? ""}${host.solidCutout ? asCutout(host.solidCutout) : ""}`;
    twoToneHost = `<path fill="currentColor" fill-opacity="0.18" d="${host.body}" />${host.outline}`;
    colourHost = `<path fill="${hostPal.soft}" d="${host.body}" />${colourReplace(host.outline, hostPal.base, hostPal.deep)}`;
    hybridHost = `<path fill="currentColor" d="${host.body}" />${host.solidSecondary ? asSoftFill(host.solidSecondary, "0.34") : ""}${host.solidCutout ? asCutout(host.solidCutout, "0.72") : ""}`;
    bulkHost = `<path fill="currentColor" fill-opacity="0.30" d="${host.body}" />${host.solidSecondary ?? ""}${host.solidCutout ?? ""}`;
  }

  const solid = `<g transform="${hostT}">${solidHost}</g><circle cx="17.2" cy="17.2" r="4.6" fill="currentColor" />${badgeCutout}`;
  const twoTone = `<g transform="${hostT}">${twoToneHost}</g><circle cx="17.2" cy="17.2" r="4.3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="var(--pebble-stroke, 1.75)" />${badgeGlyphMono.replace(/stroke="#FFFFFF"/g, 'stroke="currentColor"').replace(/fill="#FFFFFF"/g, 'fill="currentColor"')}`;
  const colour = `<g transform="${hostT}">${colourHost}</g><circle cx="17.2" cy="17.2" r="4.6" fill="${badgePal.base}" />${badge.glyph}`;
  const hybrid = `<g transform="${hostT}">${hybridHost}</g><circle cx="17.2" cy="17.2" r="4.6" fill="currentColor" fill-opacity="0.34" />${badgeGlyphMono.replace(/stroke="#FFFFFF"/g, 'stroke="currentColor"').replace(/fill="#FFFFFF"/g, 'fill="currentColor"')}`;
  const bulk = `<g transform="${hostT}">${bulkHost}</g><circle cx="17.2" cy="17.2" r="4.6" fill="currentColor" />${badge.glyph.replace(/#FFFFFF/gi, "var(--pebble-cut, var(--bg, #FFFFFF))")}`;

  return {
    id,
    name,
    category,
    tags,
    purpose,
    multiColor: {
      light: badgePal.base,
      dark: DARK_FOR_HUE[badge.hue],
    },
    variants: {
      line,
      solid,
      "two-tone": twoTone,
      colour,
      hybrid,
      bulk,
    },
  };
}

export type FrameKind = "circle" | "square" | "diamond" | "hexagon";

function frameGeometry(kind: FrameKind): { body: string; outline: string } {
  if (kind === "circle") {
    return {
      body: circleHolePath(12, 12, 9),
      outline: `<circle cx="12" cy="12" r="8.6" ${S} />`,
    };
  }
  if (kind === "square") {
    return {
      body: pillHolePath(3.2, 3.2, 17.6, 17.6, 4.4),
      outline: `<rect x="3.5" y="3.5" width="17" height="17" rx="4.2" ${S} />`,
    };
  }
  if (kind === "diamond") {
    return {
      body: "M10.6 3.2C11.4 2.4 12.6 2.4 13.4 3.2L20.8 10.6C21.6 11.4 21.6 12.6 20.8 13.4L13.4 20.8C12.6 21.6 11.4 21.6 10.6 20.8L3.2 13.4C2.4 12.6 2.4 11.4 3.2 10.6L10.6 3.2Z",
      outline: `<path d="M10.7 3.6C11.4 2.9 12.6 2.9 13.3 3.6L20.4 10.7C21.1 11.4 21.1 12.6 20.4 13.3L13.3 20.4C12.6 21.1 11.4 21.1 10.7 20.4L3.6 13.3C2.9 12.6 2.9 11.4 3.6 10.7L10.7 3.6Z" ${S} />`,
    };
  }
  return {
    body: "M10.5 3.1C11.4 2.6 12.6 2.6 13.5 3.1L19.4 6.5C20.3 7 20.9 8 20.9 9V15C20.9 16 20.3 17 19.4 17.5L13.5 20.9C12.6 21.4 11.4 21.4 10.5 20.9L4.6 17.5C3.7 17 3.1 16 3.1 15V9C3.1 8 3.7 7 4.6 6.5L10.5 3.1Z",
    outline: `<path d="M10.6 3.4C11.5 2.9 12.5 2.9 13.4 3.4L19.2 6.8C20 7.3 20.5 8.1 20.5 9V15C20.5 15.9 20 16.7 19.2 17.2L13.4 20.6C12.5 21.1 11.5 21.1 10.6 20.6L4.8 17.2C4 16.7 3.5 15.9 3.5 15V9C3.5 8.1 4 7.3 4.8 6.8L10.6 3.4Z" ${S} />`,
  };
}

/**
 * Generates a framed symbol icon (circle, square, diamond, or hexagon container) across all 6 styles.
 */
export function composeFramedIcon(opts: {
  id: string;
  name: string;
  frame: FrameKind;
  category: IconCategory;
  hue: ColourHue;
  tags: string[];
  purpose: string;
  innerLine: string;
  innerWhite?: string;
}): IconDefinition {
  const geo = frameGeometry(opts.frame);
  const pal = COLOUR_PALETTES[opts.hue];
  const innerWhite =
    opts.innerWhite ??
    opts.innerLine
      .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "2")
      .replace(/currentColor/g, "#FFFFFF");

  return {
    id: opts.id,
    name: opts.name,
    category: opts.category,
    tags: opts.tags,
    purpose: opts.purpose,
    multiColor: {
      light: pal.base,
      dark: DARK_FOR_HUE[opts.hue],
    },
    variants: {
      line: `${geo.outline}${opts.innerLine}`,
      solid: `<path fill="currentColor" d="${geo.body}" />${innerWhite.replace(/#FFFFFF/gi, "var(--pebble-cut, #FFFFFF)")}`,
      "two-tone": `<path fill="currentColor" fill-opacity="0.18" d="${geo.body}" />${geo.outline}${opts.innerLine}`,
      colour: `<path fill="${pal.base}" d="${geo.body}" />${innerWhite}`,
      hybrid: `<path fill="currentColor" fill-opacity="0.34" d="${geo.body}" />${opts.innerLine.replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "2.3")}`,
      bulk: `<path fill="currentColor" fill-opacity="0.30" d="${geo.body}" />${opts.innerLine.replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "2.3")}`,
    },
  };
}

/**
 * Rotates a base arrow/chevron SVG markup around `(12, 12)` to generate clean directional variants.
 */
export function composeDirectionalIcon(opts: {
  id: string;
  name: string;
  category?: IconCategory;
  hue: ColourHue;
  tags: string[];
  purpose: string;
  baseOutline: string;
  angle: number;
}): IconDefinition {
  const outline =
    opts.angle === 0
      ? opts.baseOutline
      : `<g transform="rotate(${opts.angle} 12 12)">${opts.baseOutline}</g>`;
  return buildIconFromRecipe({
    id: opts.id,
    name: opts.name,
    category: opts.category ?? "arrows",
    tags: opts.tags,
    purpose: opts.purpose,
    hue: opts.hue,
    strokeOnly: true,
    outline,
  });
}

/**
 * Builds a clock face icon pointing to the requested hour (1-12).
 */
export function composeClockHour(hour: number): IconDefinition {
  const angleDeg = (hour % 12) * 30;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const hx = (12 + Math.cos(rad) * 4.2).toFixed(2);
  const hy = (12 + Math.sin(rad) * 4.2).toFixed(2);
  return composeFramedIcon({
    id: `clock-${hour}`,
    name: `Clock ${hour}`,
    frame: "circle",
    category: "time",
    hue: "orange",
    tags: ["clock", "time", "hour", String(hour), `${hour} oclock`],
    purpose: `Clock face showing ${hour}:00`,
    innerLine: `<path d="M12 7.2V12L${hx} ${hy}" ${S} />`,
  });
}

/**
 * Builds a die face icon displaying 1 to 6 rounded pips.
 */
export function composeDiceFace(n: 1 | 2 | 3 | 4 | 5 | 6): IconDefinition {
  const pipMap: Record<number, Array<[number, number]>> = {
    1: [[12, 12]],
    2: [[8.5, 8.5], [15.5, 15.5]],
    3: [[8.2, 8.2], [12, 12], [15.8, 15.8]],
    4: [[8.6, 8.6], [15.4, 8.6], [8.6, 15.4], [15.4, 15.4]],
    5: [[8.4, 8.4], [15.6, 8.4], [12, 12], [8.4, 15.6], [15.6, 15.6]],
    6: [[8.8, 7.6], [15.2, 7.6], [8.8, 12], [15.2, 12], [8.8, 16.4], [15.2, 16.4]],
  };
  const pips = pipMap[n]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.35" fill="currentColor" />`)
    .join("");
  const pipsWhite = pipMap[n]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.45" fill="#FFFFFF" />`)
    .join("");

  return composeFramedIcon({
    id: `dice-${n}`,
    name: `Dice ${n}`,
    frame: "square",
    category: "sports-games",
    hue: "violet",
    tags: ["dice", "die", "game", "random", String(n)],
    purpose: `Six-sided die showing ${n}`,
    innerLine: pips,
    innerWhite: pipsWhite,
  });
}

/**
 * Helper for creating crisp line-and-fill geometric object icons in a single concise call.
 */
export function makeCircleGlyph(
  id: string,
  name: string,
  category: IconCategory,
  hue: ColourHue,
  tags: string[],
  purpose: string,
  innerLine: string,
): IconDefinition {
  return composeFramedIcon({ id, name, frame: "circle", category, hue, tags, purpose, innerLine });
}

export function makeSquareGlyph(
  id: string,
  name: string,
  category: IconCategory,
  hue: ColourHue,
  tags: string[],
  purpose: string,
  innerLine: string,
): IconDefinition {
  return composeFramedIcon({ id, name, frame: "square", category, hue, tags, purpose, innerLine });
}
