import type { IconCategory, IconDefinition } from "../types/icon";
import { COLOUR_PALETTES, type ColourHue } from "./colour-palettes";
import { isValidIconSlug, sanitizeSvgInner } from "./svg-sanitize";

/**
 * Canonical single-source definition for a Pebblicons icon.
 * Author once as structured geometry layers, then deterministically compile all 6 variants.
 */
export interface PebbleSpec {
  id: string;
  name: string;
  category: IconCategory;
  tags: string[];
  purpose: string;
  hue?: ColourHue;
  multiColor?: {
    light: string;
    dark: string;
  };
  silhouette: string;
  cutouts?: string[];
  secondary?: string;
  bulkAnchor?: string;
  outline: string;
}

export interface CompileSpecResult {
  ok: boolean;
  icon?: IconDefinition;
  error?: string;
}

function combineEvenOddPath(silhouette: string, cutouts: string[] = []): string {
  const cleanCutouts = cutouts.map((c) => c.trim()).filter(Boolean);
  if (cleanCutouts.length === 0) {
    return `<path fill="currentColor" d="${silhouette.trim()}" />`;
  }
  const combined = [silhouette.trim(), ...cleanCutouts].join(" ");
  return `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${combined}" />`;
}

function wrapTonalLayer(fragment: string, opacity: string): string {
  const cleaned = fragment.trim();
  if (!cleaned) return "";
  return `<g fill="currentColor" fill-opacity="${opacity}" stroke-opacity="${opacity}">${cleaned}</g>`;
}

export function compilePebbleSpec(spec: PebbleSpec): CompileSpecResult {
  const id = String(spec.id ?? "").trim();
  const name = String(spec.name ?? "").trim();
  if (!isValidIconSlug(id)) {
    return { ok: false, error: `Invalid slug "${id}". Use lowercase kebab-case.` };
  }
  if (!name) {
    return { ok: false, error: "Spec name is required." };
  }
  if (!spec.silhouette || !spec.silhouette.trim()) {
    return { ok: false, error: "Spec silhouette path d is required." };
  }
  if (!spec.outline || !spec.outline.trim()) {
    return { ok: false, error: "Spec outline SVG primitives are required." };
  }

  const secondaryRaw = spec.secondary?.trim() ?? "";
  const bulkAnchorRaw = spec.bulkAnchor?.trim() || secondaryRaw;
  const pal = COLOUR_PALETTES[spec.hue ?? "teal"];
  const cutouts = (spec.cutouts ?? []).map((c) => c.trim()).filter(Boolean);

  const solidParts = [combineEvenOddPath(spec.silhouette, spec.cutouts)];
  if (secondaryRaw) {
    solidParts.push(secondaryRaw);
  }

  const twoToneParts = [
    `<path fill="currentColor" fill-opacity="0.18" d="${spec.silhouette.trim()}" />`,
    spec.outline.trim(),
  ];

  const colourParts = [
    `<path fill="${cutouts.length > 0 ? pal.base : pal.soft}" d="${spec.silhouette.trim()}" />`,
  ];
  if (cutouts.length > 0) {
    colourParts.push(`<path fill="${pal.detail}" d="${cutouts.join(" ")}" />`);
  }
  if (secondaryRaw) {
    colourParts.push(
      secondaryRaw
        .replace(/currentColor/g, cutouts.length > 0 ? pal.soft : pal.base)
        .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.9"),
    );
  }
  if (cutouts.length === 0 && !secondaryRaw) {
    colourParts.push(
      spec.outline
        .trim()
        .replace(/currentColor/g, pal.deep)
        .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.9"),
    );
  }

  const hybridParts = [combineEvenOddPath(spec.silhouette, spec.cutouts)];
  if (secondaryRaw) {
    hybridParts.push(wrapTonalLayer(secondaryRaw, "0.34"));
  } else {
    hybridParts.push(wrapTonalLayer(spec.outline, "0.34"));
  }

  const bulkParts = [
    `<path fill="currentColor" fill-opacity="0.30" d="${spec.silhouette.trim()}" />`,
  ];
  if (bulkAnchorRaw) {
    bulkParts.push(bulkAnchorRaw);
  }

  const lineCheck = sanitizeSvgInner(spec.outline.trim());
  const solidCheck = sanitizeSvgInner(solidParts.join(""));
  const twoToneCheck = sanitizeSvgInner(twoToneParts.join(""));
  const colourCheck = sanitizeSvgInner(colourParts.join(""));
  const hybridCheck = sanitizeSvgInner(hybridParts.join(""));
  const bulkCheck = sanitizeSvgInner(bulkParts.join(""));

  if (!lineCheck.ok) return { ok: false, error: `Line: ${lineCheck.error}` };
  if (!solidCheck.ok) return { ok: false, error: `Solid: ${solidCheck.error}` };
  if (!twoToneCheck.ok) return { ok: false, error: `Two-tone: ${twoToneCheck.error}` };
  if (!colourCheck.ok) return { ok: false, error: `Colour: ${colourCheck.error}` };
  if (!hybridCheck.ok) return { ok: false, error: `Hybrid: ${hybridCheck.error}` };
  if (!bulkCheck.ok) return { ok: false, error: `Bulk: ${bulkCheck.error}` };

  const icon: IconDefinition = {
    id,
    name,
    category: spec.category || "custom",
    tags: spec.tags?.length ? spec.tags.map((t) => String(t).trim()).filter(Boolean) : [id],
    purpose: spec.purpose?.trim() || `${name} icon`,
    multiColor: {
      light: spec.multiColor?.light && /^#[0-9a-fA-F]{6}$/.test(spec.multiColor.light)
        ? spec.multiColor.light
        : pal.base,
      dark: spec.multiColor?.dark && /^#[0-9a-fA-F]{6}$/.test(spec.multiColor.dark)
        ? spec.multiColor.dark
        : "#2DD4BF",
    },
    isCustom: true,
    variants: {
      line: lineCheck.inner,
      solid: solidCheck.inner,
      "two-tone": twoToneCheck.inner,
      colour: colourCheck.inner,
      hybrid: hybridCheck.inner,
      bulk: bulkCheck.inner,
    },
  };

  return { ok: true, icon };
}

export const STARTER_PEBBLE_SPEC: PebbleSpec = {
  id: "badge-check-pill",
  name: "Verified Pill",
  category: "custom",
  hue: "teal",
  tags: ["verified", "badge", "trust", "check", "pill"],
  purpose: "Mark verified accounts, approved specs, or trusted plugins",
  multiColor: { light: "#0B7A6E", dark: "#2DD4BF" },
  silhouette:
    "M3.4 9.2C3.4 5.4 5.4 3.4 9.2 3.4H14.8C18.6 3.4 20.6 5.4 20.6 9.2V14.8C20.6 18.6 18.6 20.6 14.8 20.6H9.2C5.4 20.6 3.4 18.6 3.4 14.8V9.2Z",
  cutouts: [
    "M15.8 8.9C16.3 9.4 16.3 10.2 15.8 10.7L11.7 14.8C11.2 15.3 10.4 15.3 9.9 14.8L8 12.9C7.5 12.4 7.5 11.6 8 11.1C8.5 10.6 9.3 10.6 9.8 11.1L10.8 12.1L14 8.9C14.5 8.4 15.3 8.4 15.8 8.9Z",
  ],
  secondary:
    "<rect x=\"7.5\" y=\"16.6\" width=\"9\" height=\"1.8\" rx=\"0.9\" fill=\"currentColor\" />",
  bulkAnchor:
    "<path d=\"M8.6 12.1L10.9 14.4L15.6 9.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />",
  outline:
    "<rect x=\"3.6\" y=\"3.6\" width=\"16.8\" height=\"16.8\" rx=\"5.4\" stroke=\"currentColor\" stroke-width=\"var(--pebble-stroke, 1.75)\" stroke-linecap=\"round\" fill=\"none\" /><path d=\"M8.7 12.1L10.9 14.3L15.4 9.7\" stroke=\"currentColor\" stroke-width=\"var(--pebble-stroke, 1.75)\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\" />",
};
