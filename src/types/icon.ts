export type IconVariant = "line" | "solid" | "two-tone" | "colour" | "hybrid" | "bulk";

export type IconCategory =
  | "actions"
  | "arrows"
  | "interface"
  | "communication"
  | "files"
  | "media"
  | "security"
  | "people"
  | "commerce"
  | "finance"
  | "development"
  | "devices"
  | "editor"
  | "time"
  | "maps-travel"
  | "weather-nature"
  | "food-drink"
  | "health-science"
  | "home-office"
  | "buildings"
  | "sports-games"
  | "animals"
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

export const ALL_VARIANTS: readonly IconVariant[] = [
  "line",
  "solid",
  "two-tone",
  "colour",
  "hybrid",
  "bulk",
];

export const ICON_VARIANTS: ReadonlyArray<{
  id: IconVariant;
  label: string;
  shortDesc: string;
}> = [
  { id: "line", label: "Line", shortDesc: "Rounded pebble outline stroke" },
  { id: "solid", label: "Solid", shortDesc: "100% filled silhouette with crisp ink-trap cuts" },
  { id: "two-tone", label: "Two-tone", shortDesc: "Soft translucent fill paired with rounded outline" },
  { id: "colour", label: "Colour", shortDesc: "Vibrant multi-shade semantic colour palette" },
  { id: "hybrid", label: "Hybrid", shortDesc: "75% solid body with 25% tonal accent" },
  { id: "bulk", label: "Bulk", shortDesc: "65% tonal base anchored by solid focal shape" },
];

export const CATEGORY_META: ReadonlyArray<CategoryMeta> = [
  { id: "actions", label: "Actions", description: "Editing, clipboard, controls, and quick actions" },
  { id: "arrows", label: "Arrows", description: "Directions, navigation arrows, chevrons, and flow" },
  { id: "interface", label: "Interface", description: "Layouts, navigation chrome, grids, and UI controls" },
  { id: "communication", label: "Communication", description: "Alerts, messages, mail, calls, and sharing" },
  { id: "files", label: "Files", description: "Documents, folders, books, and archives" },
  { id: "media", label: "Media", description: "Audio, video, photography, and design tools" },
  { id: "security", label: "Security", description: "Protection, authentication, privacy, and keys" },
  { id: "people", label: "People", description: "Users, teams, identities, and characters" },
  { id: "commerce", label: "Commerce", description: "Shopping, logistics, tags, and storefronts" },
  { id: "finance", label: "Finance", description: "Payments, wallets, currencies, and charts" },
  { id: "development", label: "Development", description: "Code, cloud, databases, git, and infrastructure" },
  { id: "devices", label: "Devices", description: "Hardware, connectivity, power, and displays" },
  { id: "editor", label: "Editor", description: "Typography, formatting, tables, and counters" },
  { id: "time", label: "Time", description: "Clocks, calendars, timers, and schedules" },
  { id: "maps-travel", label: "Maps & Travel", description: "Locations, routes, vehicles, and exploration" },
  { id: "weather-nature", label: "Weather & Nature", description: "Sky, climate, plants, and elements" },
  { id: "food-drink", label: "Food & Drink", description: "Beverages, produce, meals, and kitchenware" },
  { id: "health-science", label: "Health & Science", description: "Medicine, lab tools, energy, and anatomy" },
  { id: "home-office", label: "Home & Office", description: "Furniture, tools, workspaces, and essentials" },
  { id: "buildings", label: "Buildings", description: "Homes, civic structures, and architecture" },
  { id: "sports-games", label: "Sports & Games", description: "Athletics, awards, tabletop, and celebration" },
  { id: "animals", label: "Animals", description: "Wildlife, pets, insects, and marine creatures" },
  { id: "brands", label: "Brands", description: "Social networks, developer tools, and platforms" },
  { id: "custom", label: "Custom Studio", description: "Icons authored or imported via Create Icon Studio" },
];
