import type { IconCategory } from "../types/icon";

export interface BlueprintInput {
  name: string;
  id: string;
  category: IconCategory;
  purpose: string;
  tags: string;
  hints: string;
  hasReferenceImage: boolean;
}

export function buildFoundryBlueprintPrompt(input: BlueprintInput): string {
  const name = input.name.trim() || "New Icon";
  const id = input.id.trim() || "new-icon";
  const tags = input.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return `You are designing a single cohesive icon for the **Pebblicons** 6-style design system.

## Target Icon
- Name: ${name}
- Slug: ${id}
- Category: ${input.category}
- Purpose / UI Context: ${input.purpose.trim() || "General interface action"}
- Tags: ${tags.length ? tags.join(", ") : id}
- Extra Style Hints: ${input.hints.trim() || "Keep plump, circular-y, and immediately readable at 16px."}
${input.hasReferenceImage ? "- Reference Image: Attached. Match the core metaphor and silhouette balance while translating it into Pebblicons geometry." : ""}

## Strict Pebblicons Geometry Contract
1. ViewBox: \`0 0 24 24\`. Keep all artwork strictly inside the optical live area \`[2.5, 21.5]\`.
2. Superellipse / Pebble Roundness: Generous rounded corners everywhere (no sharp 90-degree rects without \`rx\`, no spiky triangles or thin wireframe hairlines).
3. Ink-Trap Negative Space: Separate overlapping sub-parts with crisp \`1.6px\` to \`2.0px\` gaps or \`fill-rule="evenodd" clip-rule="evenodd"\` cutouts.
4. Color Discipline: Use \`currentColor\` for \`line\`, \`solid\`, \`two-tone\`, \`hybrid\`, and \`bulk\`. Use explicit semantic hex fills (e.g. \`#3B82F6\`, \`#93C5FD\`, \`#FFFFFF\`) ONLY in \`colour\`. Never include \`<svg>\` wrappers, \`<script>\`, filters, or gradient IDs.
5. All 6 Variants (return INNER SVG markup only):
   - \`line\`: Rounded outline drawn with \`stroke="currentColor" stroke-width="var(--pebble-stroke, 1.75)" stroke-linecap="round" stroke-linejoin="round"\`.
   - \`solid\`: 100% solid \`currentColor\` silhouette with crisp negative-space cutouts.
   - \`two-tone\`: Soft \`fill-opacity="0.18"\` fill paired with the \`line\` outline stroke.
   - \`colour\`: Opaque vibrant multi-shade semantic colour palette using explicit hex fills.
   - \`hybrid\`: 75% solid primary form + 25% secondary element at \`fill-opacity="0.34"\`.
   - \`bulk\`: 65% base mass at \`fill-opacity="0.30"\` + 35% solid focal anchor.

## Output Format
Return ONLY valid JSON matching this exact schema (no markdown fences or commentary):
{
  "id": "${id}",
  "name": "${name}",
  "category": "${input.category}",
  "tags": ${JSON.stringify(tags.length ? tags : [id])},
  "purpose": ${JSON.stringify(input.purpose.trim() || `${name} icon`)},
  "multiColor": { "light": "#0B7A6E", "dark": "#2DD4BF" },
  "variants": {
    "line": "<path stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linecap=\\"round\\" stroke-linejoin=\\"round\\" fill=\\"none\\" d=\\"...\\" />",
    "solid": "<path fill=\\"currentColor\\" d=\\"...\\" />",
    "two-tone": "<path fill=\\"currentColor\\" fill-opacity=\\"0.18\\" d=\\"...\\" /><path stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linecap=\\"round\\" fill=\\"none\\" d=\\"...\\" />",
    "colour": "<path fill=\\"#14B8A6\\" d=\\"...\\" /><path fill=\\"#FFFFFF\\" d=\\"...\\" />",
    "hybrid": "<path fill=\\"currentColor\\" d=\\"...\\" />",
    "bulk": "<path fill=\\"currentColor\\" fill-opacity=\\"0.30\\" d=\\"...\\" />"
  }
}`;
}

export const STARTER_CUSTOM_JSON = `{
  "id": "spark-badge",
  "name": "Spark Badge",
  "category": "custom",
  "tags": ["spark", "featured", "badge", "ai", "new"],
  "purpose": "Highlight featured actions or smart presets",
  "multiColor": { "light": "#D97706", "dark": "#FBBF24" },
  "variants": {
    "line": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"8.5\\" stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linecap=\\"round\\" fill=\\"none\\" /><path d=\\"M12 7.6C12.3 9.9 14.1 11.7 16.4 12C14.1 12.3 12.3 14.1 12 16.4C11.7 14.1 9.9 12.3 7.6 12C9.9 11.7 11.7 9.9 12 7.6Z\\" stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linejoin=\\"round\\" fill=\\"none\\" />",
    "solid": "<path fill-rule=\\"evenodd\\" clip-rule=\\"evenodd\\" fill=\\"currentColor\\" d=\\"M12 2.8C17.08 2.8 21.2 6.92 21.2 12C21.2 17.08 17.08 21.2 12 21.2C6.92 21.2 2.8 17.08 2.8 12C2.8 6.92 6.92 2.8 12 2.8Z M12 7.2C12.35 9.95 14.05 11.65 16.8 12C14.05 12.35 12.35 14.05 12 16.8C11.65 14.05 9.95 12.35 7.2 12C9.95 11.65 11.65 9.95 12 7.2Z\\" />",
    "two-tone": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"8.8\\" fill=\\"currentColor\\" fill-opacity=\\"0.18\\" /><circle cx=\\"12\\" cy=\\"12\\" r=\\"8.5\\" stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linecap=\\"round\\" fill=\\"none\\" /><path d=\\"M12 7.6C12.3 9.9 14.1 11.7 16.4 12C14.1 12.3 12.3 14.1 12 16.4C11.7 14.1 9.9 12.3 7.6 12C9.9 11.7 11.7 9.9 12 7.6Z\\" stroke=\\"currentColor\\" stroke-width=\\"var(--pebble-stroke, 1.75)\\" stroke-linejoin=\\"round\\" fill=\\"none\\" />",
    "colour": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"9\\" fill=\\"#FDE68A\\" /><path fill=\\"#D97706\\" d=\\"M12 6.6C12.45 9.75 14.25 11.55 17.4 12C14.25 12.45 12.45 14.25 12 17.4C11.55 14.25 9.75 12.45 6.6 12C9.75 11.55 11.55 9.75 12 6.6Z\\" />",
    "hybrid": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"9\\" fill=\\"currentColor\\" fill-opacity=\\"0.34\\" /><path fill=\\"currentColor\\" d=\\"M12 6.6C12.45 9.75 14.25 11.55 17.4 12C14.25 12.45 12.45 14.25 12 17.4C11.55 14.25 9.75 12.45 6.6 12C9.75 11.55 11.55 9.75 12 6.6Z\\" />",
    "bulk": "<circle cx=\\"12\\" cy=\\"12\\" r=\\"9\\" fill=\\"currentColor\\" fill-opacity=\\"0.30\\" /><path fill=\\"currentColor\\" d=\\"M12 7.4C12.35 9.95 14.05 11.65 16.6 12C14.05 12.35 12.35 14.05 12 16.6C11.65 14.05 9.95 12.35 7.4 12C9.95 11.65 11.65 9.95 12 7.4Z\\" />"
  }
}`;
