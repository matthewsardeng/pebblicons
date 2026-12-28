import type { IconCategory, IconDefinition } from "../types/icon";

export type ColourHue =
  | "red"
  | "coral"
  | "orange"
  | "amber"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "pink"
  | "slate";

export interface SemanticPalette {
  base: string;
  soft: string;
  deep: string;
  detail: string;
}

export const COLOUR_PALETTES: Record<ColourHue, SemanticPalette> = {
  red: { base: "#EF4444", soft: "#FCA5A5", deep: "#B91C1C", detail: "#FFFFFF" },
  coral: { base: "#F43F5E", soft: "#FDA4AF", deep: "#BE123C", detail: "#FFFFFF" },
  orange: { base: "#F97316", soft: "#FDBA74", deep: "#C2410C", detail: "#FFFFFF" },
  amber: { base: "#F59E0B", soft: "#FDE68A", deep: "#B45309", detail: "#FFFFFF" },
  emerald: { base: "#22C55E", soft: "#86EFAC", deep: "#15803D", detail: "#FFFFFF" },
  teal: { base: "#14B8A6", soft: "#99F6E4", deep: "#0F766E", detail: "#FFFFFF" },
  cyan: { base: "#06B6D4", soft: "#A5F3FC", deep: "#0E7490", detail: "#FFFFFF" },
  sky: { base: "#0EA5E9", soft: "#BAE6FD", deep: "#0369A1", detail: "#FFFFFF" },
  blue: { base: "#3B82F6", soft: "#93C5FD", deep: "#1D4ED8", detail: "#FFFFFF" },
  indigo: { base: "#6366F1", soft: "#C7D2FE", deep: "#4338CA", detail: "#FFFFFF" },
  violet: { base: "#8B5CF6", soft: "#DDD6FE", deep: "#6D28D9", detail: "#FFFFFF" },
  pink: { base: "#EC4899", soft: "#F9A8D4", deep: "#BE185D", detail: "#FFFFFF" },
  slate: { base: "#64748B", soft: "#CBD5E1", deep: "#334155", detail: "#FFFFFF" },
};

export interface LegacyIcon4 {
  id: string;
  name: string;
  category: string;
  tags: string[];
  purpose: string;
  multiColor: {
    light: string;
    dark: string;
  };
  brandColor?: string;
  brandPalette?: Record<string, string>;
  isBrand?: boolean;
  isCustom?: boolean;
  variants: {
    solid: string;
    hybrid: string;
    bulk: string;
    line: string;
  };
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Mixes a hex colour toward white (ratio > 0) or black (ratio < 0).
 */
export function tintHex(hex: string, whiteRatio: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const target = whiteRatio >= 0 ? 255 : 15;
  const t = Math.abs(whiteRatio);
  return rgbToHex(
    rgb[0] + (target - rgb[0]) * t,
    rgb[1] + (target - rgb[1]) * t,
    rgb[2] + (target - rgb[2]) * t,
  );
}

/**
 * Maps any 6-digit hex colour to the nearest semantic ColourHue bucket.
 */
export function hueFromHex(hex: string): ColourHue {
  const rgb = hexToRgb(hex);
  if (!rgb) return "blue";
  const [r, g, b] = rgb.map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d < 0.14) return "slate";

  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;

  if (h < 14 || h >= 348) return "red";
  if (h < 28) return "orange";
  if (h < 52) return "amber";
  if (h < 148) return "emerald";
  if (h < 178) return "teal";
  if (h < 194) return "cyan";
  if (h < 212) return "sky";
  if (h < 236) return "blue";
  if (h < 260) return "indigo";
  if (h < 296) return "violet";
  if (h < 334) return "pink";
  return "coral";
}

function deriveTwoTone(bulkMarkup: string, lineMarkup: string): string {
  const fillMatches = [
    ...bulkMarkup.matchAll(
      /<(?:path|circle|rect|ellipse|polygon)\b[^>]*?(?:fill-opacity="[^"]+"|fill="currentColor")[^>]*?\/>/gi,
    ),
  ];

  const backdropParts: string[] = [];
  for (const m of fillMatches) {
    const el = m[0];
    if (/fill-opacity="/i.test(el)) {
      backdropParts.push(
        el.replace(/fill-opacity="[^"]+"/i, 'fill-opacity="0.18"'),
      );
    }
  }

  if (backdropParts.length > 0) {
    return `${backdropParts.join("")}${lineMarkup}`;
  }

  // Stroke-only glyphs receive a wide translucent under-stroke paired with the crisp outline.
  const underStroke = lineMarkup
    .replace(/stroke-width="[^"]+"/gi, 'stroke-width="4.2"')
    .replace(/stroke="currentColor"/gi, 'stroke="currentColor" stroke-opacity="0.20"');
  return `${underStroke}${lineMarkup}`;
}

function resolvePaletteVars(
  svg: string,
  palette: Record<string, string>,
): string {
  return svg
    .replace(/var\((--[a-z0-9-]+)(?:,\s*([^)]+))?\)/gi, (_, name: string, fb: string) => {
      if (Object.prototype.hasOwnProperty.call(palette, name)) {
        const val = palette[name];
        if (val.toLowerCase() === "#0f172a" || val.toLowerCase() === "#181717") {
          return "#334155";
        }
        return val;
      }
      return fb?.trim() || "#64748B";
    })
    .replace(/\bfill="currentColor"/gi, 'fill="#334155"')
    .replace(/\bstroke="currentColor"/gi, 'stroke="#334155"');
}

function deriveColourFromBulk(
  bulkMarkup: string,
  solidMarkup: string,
  palette: SemanticPalette,
): string {
  let out = bulkMarkup;
  // Convert translucent soft layers into opaque vibrant tints matching the Colour reference style.
  out = out.replace(
    /(<(?:path|circle|rect|ellipse|polygon)\b[^>]*?)fill="currentColor"([^>]*?)fill-opacity="0\.\d+"/gi,
    `$1fill="${palette.soft}"$2`,
  );
  out = out.replace(
    /(<(?:path|circle|rect|ellipse|polygon)\b[^>]*?)fill-opacity="0\.\d+"([^>]*?)fill="currentColor"/gi,
    `$1fill="${palette.soft}"$2`,
  );
  out = out.replace(
    /(<(?:path|circle|rect|ellipse|polygon)\b[^>]*?)stroke="currentColor"([^>]*?)stroke-opacity="0\.\d+"/gi,
    `$1stroke="${palette.soft}"$2`,
  );
  out = out.replace(/\bfill="currentColor"/gi, `fill="${palette.base}"`);
  out = out.replace(/\bstroke="currentColor"/gi, `stroke="${palette.deep}"`);

  // Promote primary solid colour icons when bulk only produced a single colour.
  const hexes = new Set(out.match(/#[0-9a-fA-F]{6}/g) ?? []);
  if (hexes.size === 0) {
    return solidMarkup
      .replace(/\bfill="currentColor"/gi, `fill="${palette.base}"`)
      .replace(/\bstroke="currentColor"/gi, `stroke="${palette.deep}"`);
  }
  return out;
}

/**
 * Upgrades a legacy 4-variant icon into a full 6-variant IconDefinition
 * while preserving the original line, solid, hybrid, and bulk artwork verbatim.
 */
export function upgradeLegacyIcon(
  legacy: LegacyIcon4,
  targetCategory: IconCategory,
  hueOverride?: ColourHue,
): IconDefinition {
  const twoTone = deriveTwoTone(legacy.variants.bulk, legacy.variants.line);

  let colour: string;
  if (legacy.brandPalette) {
    colour = resolvePaletteVars(legacy.variants.solid, legacy.brandPalette);
  } else if (legacy.isBrand && legacy.brandColor) {
    const rawBrand = legacy.brandColor;
    const isNearBlack =
      rawBrand.toLowerCase() === "#0f172a" || rawBrand.toLowerCase() === "#181717" || rawBrand.toLowerCase() === "#000000";
    const primaryHex = isNearBlack ? "#334155" : rawBrand;
    const softHex = isNearBlack ? "#CBD5E1" : tintHex(rawBrand, 0.62);
    const deepHex = isNearBlack ? "#0F172A" : tintHex(rawBrand, -0.22);
    colour = deriveColourFromBulk(legacy.variants.bulk, legacy.variants.solid, {
      base: primaryHex,
      soft: softHex,
      deep: deepHex,
      detail: "#FFFFFF",
    });
  } else {
    const hue = hueOverride ?? hueFromHex(legacy.multiColor.light);
    colour = deriveColourFromBulk(
      legacy.variants.bulk,
      legacy.variants.solid,
      COLOUR_PALETTES[hue],
    );
  }

  return {
    ...legacy,
    category: targetCategory,
    variants: {
      line: legacy.variants.line,
      solid: legacy.variants.solid,
      "two-tone": twoTone,
      colour,
      hybrid: legacy.variants.hybrid,
      bulk: legacy.variants.bulk,
    },
  };
}
