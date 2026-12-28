import { ALL_VARIANTS, type IconDefinition, type IconVariant } from "../types/icon";
import { hasUnsafeSvgContent, isValidIconSlug } from "./svg-sanitize";

export interface LintIssue {
  severity: "error" | "warn";
  variant: IconVariant | "meta";
  message: string;
}

export interface LintReport {
  passed: boolean;
  score: number;
  issues: LintIssue[];
  metrics: {
    maxElements: number;
    boundsOk: boolean;
    roundedGeometryOk: boolean;
  };
}

const VOID_TAGS = new Set([
  "path",
  "circle",
  "rect",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "stop",
  "use",
]);

function checkXmlBalance(inner: string): string | null {
  const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${inner}</svg>`;
  const stack: string[] = [];
  const tokenRe = /<(\/)?([a-zA-Z][\w:-]*)([^>]*?)(\/)?>/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(wrapped)) !== null) {
    const isClosing = Boolean(match[1]);
    const tag = match[2];
    const isSelfClosing = Boolean(match[4]);
    if (isClosing) {
      const top = stack.pop();
      if (top !== tag) {
        return `Mismatched closing tag </${tag}> (expected </${top ?? "none"}>)`;
      }
    } else if (!isSelfClosing) {
      stack.push(tag);
    } else if (!VOID_TAGS.has(tag) && tag !== "g" && tag !== "defs") {
      // Allow valid self-closing SVG elements.
    }
  }
  if (stack.length > 0) {
    return `Unclosed tag <${stack[stack.length - 1]}>`;
  }
  return null;
}

function estimateCoordBounds(inner: string): {
  min: number;
  max: number;
  found: boolean;
} {
  let min = Infinity;
  let max = -Infinity;
  let found = false;

  const track = (v: number) => {
    if (!Number.isFinite(v)) return;
    found = true;
    if (v < min) min = v;
    if (v > max) max = v;
  };

  for (const m of inner.matchAll(/<circle\b([^>]*)\/?>/gi)) {
    const attrs = m[1];
    const cx = Number(attrs.match(/\bcx="([^"]+)"/)?.[1]);
    const cy = Number(attrs.match(/\bcy="([^"]+)"/)?.[1]);
    const r = Number(attrs.match(/\br="([^"]+)"/)?.[1]);
    if (Number.isFinite(cx) && Number.isFinite(r)) {
      track(cx - r);
      track(cx + r);
    }
    if (Number.isFinite(cy) && Number.isFinite(r)) {
      track(cy - r);
      track(cy + r);
    }
  }

  for (const m of inner.matchAll(/<rect\b([^>]*)\/?>/gi)) {
    const attrs = m[1];
    const x = Number(attrs.match(/\bx="([^"]+)"/)?.[1] ?? 0);
    const y = Number(attrs.match(/\by="([^"]+)"/)?.[1] ?? 0);
    const w = Number(attrs.match(/\bwidth="([^"]+)"/)?.[1]);
    const h = Number(attrs.match(/\bheight="([^"]+)"/)?.[1]);
    if (Number.isFinite(w)) {
      track(x);
      track(x + w);
    }
    if (Number.isFinite(h)) {
      track(y);
      track(y + h);
    }
  }

  for (const m of inner.matchAll(/<line\b([^>]*)\/?>/gi)) {
    const attrs = m[1];
    for (const k of ["x1", "y1", "x2", "y2"]) {
      const val = Number(attrs.match(new RegExp(`\\b${k}="([^"]+)"`))?.[1]);
      if (Number.isFinite(val)) track(val);
    }
  }

  for (const m of inner.matchAll(/\bd="([^"]+)"/gi)) {
    const d = m[1];
    if (/[a-z]/.test(d)) continue;
    const nums = d.match(/-?\d+(?:\.\d+)?/g);
    if (!nums) continue;
    if (/A/.test(d)) continue;
    for (const raw of nums) {
      const n = Number(raw);
      if (Number.isFinite(n)) track(n);
    }
  }

  return { min, max, found };
}

/**
 * Deterministic Optical QA Linter run across all 6 variants of an icon.
 */
export function lintIconDefinition(icon: IconDefinition): LintReport {
  const issues: LintIssue[] = [];

  if (!isValidIconSlug(icon.id)) {
    issues.push({
      severity: "error",
      variant: "meta",
      message: `Invalid slug "${icon.id}". Use lowercase kebab-case.`,
    });
  }

  if (!icon.name || !icon.name.trim()) {
    issues.push({
      severity: "error",
      variant: "meta",
      message: "Icon name is required.",
    });
  }

  if (!icon.purpose || icon.purpose.trim().length < 4) {
    issues.push({
      severity: "warn",
      variant: "meta",
      message: "Add a short purpose description for better catalog search.",
    });
  }

  let maxElements = 0;
  let boundsOk = true;
  let roundedGeometryOk = true;

  for (const variant of ALL_VARIANTS) {
    const inner = icon.variants?.[variant];
    if (typeof inner !== "string" || !inner.trim()) {
      issues.push({
        severity: "error",
        variant,
        message: `Missing "${variant}" SVG variant.`,
      });
      continue;
    }

    const unsafe = hasUnsafeSvgContent(inner);
    if (unsafe) {
      issues.push({
        severity: "error",
        variant,
        message: unsafe,
      });
      continue;
    }

    const xmlErr = checkXmlBalance(inner);
    if (xmlErr) {
      issues.push({
        severity: "error",
        variant,
        message: xmlErr,
      });
      continue;
    }

    const elCount = (inner.match(/<(?:path|circle|rect|ellipse|line|polyline|polygon)\b/gi) || []).length;
    if (elCount > maxElements) maxElements = elCount;
    if (elCount > 16) {
      issues.push({
        severity: "warn",
        variant,
        message: `High primitive count (${elCount}). Simplify paths for crisp 16px legibility.`,
      });
    }

    for (const swMatch of inner.matchAll(/stroke-width="([\d.]+)"/gi)) {
      const sw = Number(swMatch[1]);
      if (Number.isFinite(sw) && sw < 1.0) {
        issues.push({
          severity: "warn",
          variant,
          message: `Thin stroke-width (${sw}px) may wash out at 16px on Light or Dark.`,
        });
      }
    }

    const bounds = estimateCoordBounds(inner);
    if (bounds.found) {
      if (bounds.min < -0.5 || bounds.max > 24.5) {
        boundsOk = false;
        issues.push({
          severity: "error",
          variant,
          message: `Artwork exceeds 24x24 viewBox (range ${bounds.min.toFixed(1)} to ${bounds.max.toFixed(1)}).`,
        });
      } else if (bounds.min < 1.2 || bounds.max > 22.8) {
        issues.push({
          severity: "warn",
          variant,
          message: `Close to 24x24 edge (range ${bounds.min.toFixed(1)} to ${bounds.max.toFixed(1)}). Prefer [2, 22] live box.`,
        });
      }
    }

    if (variant === "two-tone") {
      if (!/(?:fill-opacity|stroke-opacity|opacity)=/.test(inner)) {
        issues.push({
          severity: "warn",
          variant,
          message: "Two-tone variant should include a soft translucent layer.",
        });
      }
      if (!/(?:stroke=|stroke-width=)/.test(inner)) {
        issues.push({
          severity: "warn",
          variant,
          message: "Two-tone variant should include an outline stroke.",
        });
      }
    }

    if (variant === "colour") {
      if (!/#[0-9a-fA-F]{3,6}\b/.test(inner)) {
        issues.push({
          severity: "error",
          variant,
          message: "Colour variant must declare explicit hex colour fills or strokes.",
        });
      }
    }

    if (variant === "hybrid") {
      if (!/(?:fill-opacity|stroke-opacity|opacity)=/.test(inner)) {
        issues.push({
          severity: "warn",
          variant,
          message: "Hybrid variant should include a tonal secondary layer (fill-opacity=\"0.34\").",
        });
      }
    }

    if (variant === "bulk") {
      if (!/(?:fill-opacity|stroke-opacity|opacity)=/.test(inner)) {
        issues.push({
          severity: "warn",
          variant,
          message: "Bulk variant should include a soft translucent base (fill-opacity=\"0.30\").",
        });
      }
    }

    if (variant === "line") {
      if (!/(?:stroke=|stroke-width=)/.test(inner)) {
        issues.push({
          severity: "warn",
          variant,
          message: "Line variant should use stroked paths for adjustable weight.",
        });
      } else if (!/stroke-linecap="round"/.test(inner)) {
        roundedGeometryOk = false;
        issues.push({
          severity: "warn",
          variant,
          message: "Line variant should use stroke-linecap=\"round\" for pebble continuity.",
        });
      }
    }

    if (!icon.isBrand) {
      for (const rectMatch of inner.matchAll(/<rect\b([^>]*)\/?>/gi)) {
        const attrs = rectMatch[1];
        const w = Number(attrs.match(/\bwidth="([^"]+)"/)?.[1] ?? 0);
        const h = Number(attrs.match(/\bheight="([^"]+)"/)?.[1] ?? 0);
        const hasRx = /\brx="/.test(attrs);
        if (!hasRx && w >= 4 && h >= 4) {
          roundedGeometryOk = false;
          issues.push({
            severity: "warn",
            variant,
            message: `Unrounded <rect> (${w}x${h}) detected. Add rx for pebble cohesion.`,
          });
        }
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warn").length;
  const score = Math.max(0, 100 - errorCount * 30 - warnCount * 6);

  return {
    passed: errorCount === 0,
    score,
    issues,
    metrics: {
      maxElements,
      boundsOk,
      roundedGeometryOk,
    },
  };
}
