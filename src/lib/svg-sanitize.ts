const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const FORBIDDEN_PATTERNS: ReadonlyArray<{ re: RegExp; reason: string }> = [
  { re: /<script\b/i, reason: "Contains forbidden <script> element" },
  { re: /<foreignObject\b/i, reason: "Contains forbidden <foreignObject> element" },
  { re: /<iframe\b/i, reason: "Contains forbidden <iframe> element" },
  { re: /<embed\b/i, reason: "Contains forbidden <embed> element" },
  { re: /<object\b/i, reason: "Contains forbidden <object> element" },
  { re: /\bon[a-z]+\s*=/i, reason: "Contains forbidden inline event handler attribute" },
  { re: /javascript\s*:/i, reason: "Contains forbidden javascript: URI" },
  { re: /\b(?:xlink:)?href\s*=\s*["']\s*(?:https?:|\/\/|data:)/i, reason: "Contains forbidden external href" },
];

export function isValidIconSlug(slug: string): boolean {
  return SLUG_RE.test(slug) && slug.length <= 48;
}

export function slugifyIconName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * Strips any wrapping <svg> element and validates markup against XSS vectors.
 * Returns normalized inner SVG primitives.
 */
export function sanitizeSvgInner(rawInput: string): {
  ok: boolean;
  inner: string;
  error?: string;
} {
  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return { ok: false, inner: "", error: "SVG markup is empty" };
  }

  const trimmed = rawInput.trim();
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.re.test(trimmed)) {
      return { ok: false, inner: "", error: rule.reason };
    }
  }

  const stripped = trimmed
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/^<svg\b[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    .trim();

  if (!stripped) {
    return { ok: false, inner: "", error: "SVG contains no drawing primitives" };
  }

  return { ok: true, inner: stripped };
}

export function hasUnsafeSvgContent(svgMarkup: string): string | null {
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.re.test(svgMarkup)) {
      return rule.reason;
    }
  }
  return null;
}
