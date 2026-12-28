export type IconVariant = "solid" | "hybrid" | "bulk" | "line";

export type IconCategory =
  | "interface"
  | "communication"
  | "files-media"
  | "security-people"
  | "world-status"
  | "commerce-dev"
  | "brands"
  | "custom";

export type ColorMode = "mono" | "accent" | "multi" | "brand";

export interface IconDefinition {
  id: string;
  name: string;
  category: IconCategory;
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
  variants: Record<IconVariant, string>;
}

export interface CategoryMeta {
  id: IconCategory;
  label: string;
  description: string;
}

export const ICON_VARIANTS: ReadonlyArray<{
  id: IconVariant;
  label: string;
  shortDesc: string;
}> = [
  { id: "solid", label: "Solid", shortDesc: "Pure Pebble Ink-Trap (100% fill + carved cuts)" },
  { id: "hybrid", label: "Hybrid", shortDesc: "75% solid silhouette + 25% soft bulk accent" },
  { id: "bulk", label: "Bulk", shortDesc: "65% tonal bulk base + 35% solid focal anchor" },
  { id: "line", label: "Line", shortDesc: "Pebble superellipse stroke with ink-trap gaps" },
];

export const CATEGORY_META: ReadonlyArray<CategoryMeta> = [
  { id: "interface", label: "Interface & Nav", description: "Navigation, search, layout, and core controls" },
  { id: "communication", label: "Communication", description: "Alerts, messages, mail, and sharing" },
  { id: "files-media", label: "Files & Media", description: "Documents, audio, video, and editing tools" },
  { id: "security-people", label: "Security & People", description: "Protection, auth, accounts, and system status" },
  { id: "world-status", label: "Time & Status", description: "Weather, schedules, location, and highlights" },
  { id: "commerce-dev", label: "Commerce & Dev", description: "Payments, charts, cloud, and engineering" },
  { id: "brands", label: "Socials & Brands", description: "Common social networks, tools, and web platforms" },
  { id: "custom", label: "Custom Studio", description: "Icons authored or imported via Create Icon Studio" },
];
