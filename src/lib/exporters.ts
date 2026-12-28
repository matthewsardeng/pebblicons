import type { IconDefinition, IconVariant } from "../types/icon";

export interface ExportOptions {
  size?: number;
  strokeWidth?: number;
  color?: string;
  brandPalette?: Record<string, string>;
}

export function pascalCaseFromSlug(slug: string): string {
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function resolveVariantMarkup(
  inner: string,
  strokeWidth = 1.75,
  color?: string,
  brandPalette?: Record<string, string>,
): string {
  let out = inner.replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, String(strokeWidth));
  if (brandPalette) {
    out = out.replace(/var\((--[a-z0-9-]+)(?:,\s*([^)]+))?\)/gi, (_, varName: string, fallback: string) => {
      if (Object.prototype.hasOwnProperty.call(brandPalette, varName)) {
        return brandPalette[varName];
      }
      return fallback?.trim() || "currentColor";
    });
  } else {
    out = out.replace(/var\(--b-sec-op(?:,\s*([\d.]+))?\)/g, (_, fb: string) => fb || "0.45");
    out = out.replace(/var\(--b\d+(?:,\s*([^)]+))?\)/g, (_, fb: string) => fb?.trim() || "currentColor");
  }
  if (color && color !== "currentColor") {
    out = out.replace(/currentColor/g, color);
  }
  return out;
}

export function buildFullSvg(
  icon: IconDefinition,
  variant: IconVariant,
  opts: ExportOptions = {},
): string {
  const size = opts.size ?? 24;
  const strokeWidth = opts.strokeWidth ?? 1.75;
  const color = opts.color ?? "currentColor";
  const resolved = resolveVariantMarkup(
    icon.variants[variant],
    strokeWidth,
    color,
    opts.brandPalette,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" color="${color}">\n  ${resolved.replace(/\n/g, "\n  ")}\n</svg>`;
}

function toJsxAttributes(svgFragment: string): string {
  return svgFragment
    .replace(/\bfill-rule=/g, "fillRule=")
    .replace(/\bclip-rule=/g, "clipRule=")
    .replace(/\bfill-opacity=/g, "fillOpacity=")
    .replace(/\bstroke-width=/g, "strokeWidth=")
    .replace(/\bstroke-linecap=/g, "strokeLinecap=")
    .replace(/\bstroke-linejoin=/g, "strokeLinejoin=")
    .replace(/\bstroke-opacity=/g, "strokeOpacity=")
    .replace(/\bstroke-dasharray=/g, "strokeDasharray=")
    .replace(/\bstroke-dashoffset=/g, "strokeDashoffset=")
    .replace(/\bstroke-miterlimit=/g, "strokeMiterlimit=")
    .replace(/\bstop-color=/g, "stopColor=")
    .replace(/\bstop-opacity=/g, "stopOpacity=");
}

export function buildReactTsx(
  icon: IconDefinition,
  variant: IconVariant | "all",
  opts: ExportOptions = {},
): string {
  const compName = `${pascalCaseFromSlug(icon.id)}Icon`;
  const defaultSize = opts.size ?? 24;
  const defaultStroke = opts.strokeWidth ?? 1.75;

  if (variant === "all") {
    const jsxSolid = toJsxAttributes(icon.variants.solid).replace(
      /var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g,
      "{strokeWidth}",
    );
    const jsxHybrid = toJsxAttributes(icon.variants.hybrid).replace(
      /var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g,
      "{strokeWidth}",
    );
    const jsxBulk = toJsxAttributes(icon.variants.bulk).replace(
      /var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g,
      "{strokeWidth}",
    );
    const jsxLine = toJsxAttributes(icon.variants.line).replace(
      /strokeWidth="var\(--pebble-stroke(?:,\s*[\d.]+)?\)"/g,
      "strokeWidth={strokeWidth}",
    );

    return `import type { SVGProps } from "react";

export type PebbleVariant = "solid" | "hybrid" | "bulk" | "line";

export interface ${compName}Props extends SVGProps<SVGSVGElement> {
  variant?: PebbleVariant;
  size?: number | string;
  strokeWidth?: number;
}

export function ${compName}({
  variant = "hybrid",
  size = ${defaultSize},
  strokeWidth = ${defaultStroke},
  color = "currentColor",
  ...props
}: ${compName}Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      color={color}
      aria-hidden="true"
      {...props}
    >
      {variant === "solid" && (
        <>
          ${jsxSolid.replace(/\n/g, "\n          ")}
        </>
      )}
      {variant === "hybrid" && (
        <>
          ${jsxHybrid.replace(/\n/g, "\n          ")}
        </>
      )}
      {variant === "bulk" && (
        <>
          ${jsxBulk.replace(/\n/g, "\n          ")}
        </>
      )}
      {variant === "line" && (
        <>
          ${jsxLine.replace(/\n/g, "\n          ")}
        </>
      )}
    </svg>
  );
}
`;
  }

  const jsx = toJsxAttributes(
    resolveVariantMarkup(icon.variants[variant], defaultStroke),
  );
  return `import type { SVGProps } from "react";

export function ${compName}({
  size = ${defaultSize},
  color = "currentColor",
  ...props
}: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      color={color}
      aria-hidden="true"
      {...props}
    >
      ${jsx.replace(/\n/g, "\n      ")}
    </svg>
  );
}
`;
}

export function buildVueSfc(
  icon: IconDefinition,
  variant: IconVariant | "all",
  opts: ExportOptions = {},
): string {
  const defaultSize = opts.size ?? 24;
  const defaultStroke = opts.strokeWidth ?? 1.75;

  if (variant === "all") {
    return `<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "solid" | "hybrid" | "bulk" | "line";
    size?: number | string;
    strokeWidth?: number;
    color?: string;
  }>(),
  {
    variant: "hybrid",
    size: ${defaultSize},
    strokeWidth: ${defaultStroke},
    color: "currentColor",
  }
);
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="none"
    :style="{ color, '--pebble-stroke': String(strokeWidth) }"
    aria-hidden="true"
  >
    <template v-if="variant === 'solid'">
      ${icon.variants.solid.replace(/\n/g, "\n      ")}
    </template>
    <template v-else-if="variant === 'hybrid'">
      ${icon.variants.hybrid.replace(/\n/g, "\n      ")}
    </template>
    <template v-else-if="variant === 'bulk'">
      ${icon.variants.bulk.replace(/\n/g, "\n      ")}
    </template>
    <template v-else>
      ${icon.variants.line.replace(/\n/g, "\n      ")}
    </template>
  </svg>
</template>
`;
  }

  const resolved = resolveVariantMarkup(icon.variants[variant], defaultStroke);
  return `<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number | string;
    color?: string;
  }>(),
  {
    size: ${defaultSize},
    color: "currentColor",
  }
);
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    fill="none"
    :style="{ color }"
    aria-hidden="true"
  >
    ${resolved.replace(/\n/g, "\n    ")}
  </svg>
</template>
`;
}

export function buildCliCommand(iconId: string, variant: IconVariant | "all"): string {
  return `npx pebblicons add ${iconId} --variant ${variant} --format tsx`;
}

export function buildCssToken(
  icon: IconDefinition,
  variant: IconVariant,
  opts: ExportOptions = {},
): string {
  const strokeWidth = opts.strokeWidth ?? 1.75;
  const resolved = resolveVariantMarkup(icon.variants[variant], strokeWidth, "#000000")
    .replace(/\s+/g, " ")
    .trim();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' color='#000000'>${resolved}</svg>`;
  const encoded = encodeURIComponent(svg)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22")
    .replace(/%20/g, " ");
  const tokenName = `--pebble-icon-${icon.id}`;
  return `:root {
  ${tokenName}: url("data:image/svg+xml,${encoded}");
}

.pebble-icon-${icon.id} {
  display: inline-block;
  width: ${opts.size ?? 24}px;
  height: ${opts.size ?? 24}px;
  background-color: currentColor;
  -webkit-mask-image: var(${tokenName});
  mask-image: var(${tokenName});
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
  -webkit-mask-position: center;
  mask-position: center;
}`;
}

export function renderSvgToPngBlob(svgMarkup: string, pxSize: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const sized = svgMarkup
      .replace(/width="[^"]*"/, `width="${pxSize}"`)
      .replace(/height="[^"]*"/, `height="${pxSize}"`);
    const blob = new Blob([sized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = pxSize;
        canvas.height = pxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error("Canvas 2D context unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, pxSize, pxSize);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) resolve(pngBlob);
          else reject(new Error("PNG encoding failed"));
        }, "image/png");
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to rasterize SVG"));
    };
    img.src = url;
  });
}
