#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const catalogPath = path.join(rootDir, "dist-catalog", "catalog.json");

function loadCatalog() {
  if (!fs.existsSync(catalogPath)) {
    execFileSync(process.execPath, [path.join(rootDir, "scripts", "compile-catalog.mjs")], {
      cwd: rootDir,
      stdio: "inherit",
    });
  }
  return JSON.parse(fs.readFileSync(catalogPath, "utf8"));
}

function pascalCase(slug) {
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("");
}

function toJsx(svg) {
  return svg
    .replace(/\bfill-rule=/g, "fillRule=")
    .replace(/\bclip-rule=/g, "clipRule=")
    .replace(/\bfill-opacity=/g, "fillOpacity=")
    .replace(/\bstroke-width=/g, "strokeWidth=")
    .replace(/\bstroke-linecap=/g, "strokeLinecap=")
    .replace(/\bstroke-linejoin=/g, "strokeLinejoin=")
    .replace(/\bstroke-opacity=/g, "strokeOpacity=")
    .replace(/\bstroke-dasharray=/g, "strokeDasharray=")
    .replace(/\bstroke-dashoffset=/g, "strokeDashoffset=");
}

function getFlag(args, name, fallback) {
  const idx = args.indexOf(name);
  if (idx === -1 || idx + 1 >= args.length) return fallback;
  return args[idx + 1];
}

function printHelp() {
  console.log(`Pebblicons CLI

Usage:
  pebblicons list [--category <cat>] [--search <query>]
  pebblicons add <id1> [id2...] [--variant solid|hybrid|bulk|line|all] [--format svg|tsx|vue|css] [--out <dir>]
  pebblicons lint
`);
}

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === "-h" || cmd === "--help") {
  printHelp();
  process.exit(0);
}

if (cmd === "lint") {
  execFileSync(process.execPath, [path.join(rootDir, "scripts", "verify-catalog.mjs")], {
    cwd: rootDir,
    stdio: "inherit",
  });
  process.exit(0);
}

const catalog = loadCatalog();

if (cmd === "list") {
  const category = getFlag(args, "--category", "");
  const search = getFlag(args, "--search", "").toLowerCase();
  const filtered = catalog.filter((icon) => {
    if (category && icon.category !== category) return false;
    if (search) {
      const hay = `${icon.id} ${icon.name} ${icon.tags.join(" ")} ${icon.purpose}`.toLowerCase();
      return hay.includes(search);
    }
    return true;
  });
  for (const icon of filtered) {
    console.log(`${icon.id.padEnd(20)} ${icon.category.padEnd(18)} ${icon.name}`);
  }
  console.log(`\nTotal: ${filtered.length} icons (${filtered.length * 4} style variants)`);
  process.exit(0);
}

if (cmd === "add") {
  const variant = getFlag(args, "--variant", "hybrid");
  const format = getFlag(args, "--format", "tsx");
  const outDir = path.resolve(process.cwd(), getFlag(args, "--out", "./src/components/icons"));

  const flagValues = new Set();
  for (let i = 1; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      flagValues.add(i);
      if (i + 1 < args.length && !args[i + 1].startsWith("--")) {
        flagValues.add(i + 1);
      }
    }
  }
  const ids = args.slice(1).filter((_, i) => !flagValues.has(i + 1));
  if (ids.length === 0) {
    console.error("Specify at least one icon slug, e.g.: pebblicons add home search");
    process.exit(1);
  }
  if (!["solid", "hybrid", "bulk", "line", "all"].includes(variant)) {
    console.error(`Invalid variant "${variant}". Use solid | hybrid | bulk | line | all.`);
    process.exit(1);
  }
  if (!["svg", "tsx", "vue", "css"].includes(format)) {
    console.error(`Invalid format "${format}". Use svg | tsx | vue | css.`);
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const exports = [];
  const cssTokens = [];
  const cssClasses = [];

  for (const id of ids) {
    const icon = catalog.find((item) => item.id === id);
    if (!icon) {
      console.error(`Icon "${id}" not found in catalog.`);
      process.exit(1);
    }

    if (format === "svg") {
      const variantsToWrite = variant === "all" ? ["solid", "hybrid", "bulk", "line"] : [variant];
      for (const v of variantsToWrite) {
        const inner = icon.variants[v].replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.75");
        const content = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none">\n  ${inner}\n</svg>\n`;
        const fileName = variant === "all" ? `${icon.id}-${v}.svg` : `${icon.id}.svg`;
        fs.writeFileSync(path.join(outDir, fileName), content, "utf8");
        console.log(`Wrote ${path.join(outDir, fileName)}`);
      }
    } else if (format === "tsx") {
      const compName = `${pascalCase(icon.id)}Icon`;
      let content = "";
      if (variant === "all") {
        const s = toJsx(icon.variants.solid).replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "{strokeWidth}");
        const h = toJsx(icon.variants.hybrid).replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "{strokeWidth}");
        const b = toJsx(icon.variants.bulk).replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "{strokeWidth}");
        const l = toJsx(icon.variants.line).replace(/strokeWidth="var\(--pebble-stroke(?:,\s*[\d.]+)?\)"/g, "strokeWidth={strokeWidth}");
        content = `import type { SVGProps } from "react";

export type PebbleVariant = "solid" | "hybrid" | "bulk" | "line";

export interface ${compName}Props extends SVGProps<SVGSVGElement> {
  variant?: PebbleVariant;
  size?: number | string;
  strokeWidth?: number;
}

export function ${compName}({
  variant = "hybrid",
  size = 24,
  strokeWidth = 1.75,
  color = "currentColor",
  ...props
}: ${compName}Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="none" color={color} aria-hidden="true" {...props}>
      {variant === "solid" && (<>${s}</>)}
      {variant === "hybrid" && (<>${h}</>)}
      {variant === "bulk" && (<>${b}</>)}
      {variant === "line" && (<>${l}</>)}
    </svg>
  );
}
`;
      } else if (format === "css") {
      const variantsToWrite = variant === "all" ? ["solid", "hybrid", "bulk", "line"] : [variant];
      for (const v of variantsToWrite) {
        const resolved = icon.variants[v]
          .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.75")
          .replace(/currentColor/g, "#000000")
          .replace(/\s+/g, " ")
          .trim();
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' color='#000000'>${resolved}</svg>`;
        const encoded = encodeURIComponent(svg)
          .replace(/'/g, "%27")
          .replace(/"/g, "%22")
          .replace(/%20/g, " ");
        const token = `--pebble-icon-${icon.id}${variant === "all" ? `-${v}` : ""}`;
        const cls = `.pebble-icon-${icon.id}${variant === "all" ? `-${v}` : ""}`;
        cssTokens.push(`  ${token}: url("data:image/svg+xml,${encoded}");`);
        cssClasses.push(`${cls} { -webkit-mask-image: var(${token}); mask-image: var(${token}); }`);
      }
    } else {
        const body = toJsx(icon.variants[variant]).replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.75");
        content = `import type { SVGProps } from "react";

export function ${compName}({ size = 24, color = "currentColor", ...props }: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="none" color={color} aria-hidden="true" {...props}>
      ${body}
    </svg>
  );
}
`;
      }
      const fileName = `${compName}.tsx`;
      fs.writeFileSync(path.join(outDir, fileName), content, "utf8");
      exports.push(`export { ${compName} } from "./${compName}";`);
      console.log(`Wrote ${path.join(outDir, fileName)}`);
    } else if (format === "css") {
      const variantsToWrite = variant === "all" ? ["solid", "hybrid", "bulk", "line"] : [variant];
      for (const v of variantsToWrite) {
        const resolved = icon.variants[v]
          .replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.75")
          .replace(/currentColor/g, "#000000")
          .replace(/\s+/g, " ")
          .trim();
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' color='#000000'>${resolved}</svg>`;
        const encoded = encodeURIComponent(svg)
          .replace(/'/g, "%27")
          .replace(/"/g, "%22")
          .replace(/%20/g, " ");
        const token = `--pebble-icon-${icon.id}${variant === "all" ? `-${v}` : ""}`;
        const cls = `.pebble-icon-${icon.id}${variant === "all" ? `-${v}` : ""}`;
        cssTokens.push(`  ${token}: url("data:image/svg+xml,${encoded}");`);
        cssClasses.push(`${cls} { -webkit-mask-image: var(${token}); mask-image: var(${token}); }`);
      }
    } else {
      const compName = `${pascalCase(icon.id)}Icon.vue`;
      const body =
        variant === "all"
          ? `<template v-if="variant === 'solid'">${icon.variants.solid}</template>
    <template v-else-if="variant === 'hybrid'">${icon.variants.hybrid}</template>
    <template v-else-if="variant === 'bulk'">${icon.variants.bulk}</template>
    <template v-else>${icon.variants.line}</template>`
          : icon.variants[variant].replace(/var\(--pebble-stroke(?:,\s*[\d.]+)?\)/g, "1.75");
      const content = `<script setup lang="ts">
withDefaults(defineProps<{ variant?: "solid" | "hybrid" | "bulk" | "line"; size?: number | string; strokeWidth?: number; color?: string }>(), {
  variant: "${variant === "all" ? "hybrid" : variant}",
  size: 24,
  strokeWidth: 1.75,
  color: "currentColor",
});
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" :width="size" :height="size" fill="none" :style="{ color, '--pebble-stroke': String(strokeWidth) }" aria-hidden="true">
    ${body}
  </svg>
</template>
`;
      fs.writeFileSync(path.join(outDir, compName), content, "utf8");
      console.log(`Wrote ${path.join(outDir, compName)}`);
    }
  }

  if (format === "tsx" && exports.length > 0) {
    const barrelPath = path.join(outDir, "index.ts");
    fs.writeFileSync(barrelPath, `${exports.join("\n")}\n`, "utf8");
    console.log(`Updated ${barrelPath}`);
  }
  if (format === "css" && cssTokens.length > 0) {
    const cssPath = path.join(outDir, "pebblicons.css");
    const content = `:root {\n${cssTokens.join("\n")}\n}\n\n.pebble-icon {\n  display: inline-block;\n  width: 24px;\n  height: 24px;\n  background-color: currentColor;\n  -webkit-mask-repeat: no-repeat;\n  mask-repeat: no-repeat;\n  -webkit-mask-size: contain;\n  mask-size: contain;\n  -webkit-mask-position: center;\n  mask-position: center;\n}\n${cssClasses.join("\n")}\n`;
    fs.writeFileSync(cssPath, content, "utf8");
    console.log(`Wrote ${cssPath}`);
  }
  process.exit(0);
}

console.error(`Unknown command: ${cmd}`);
printHelp();
process.exit(1);
