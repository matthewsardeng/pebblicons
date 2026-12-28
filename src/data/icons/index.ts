import type { IconDefinition } from "../../types/icon";
import { INTERFACE_ICONS } from "./interface";
import { COMMUNICATION_ICONS } from "./communication";
import { FILES_MEDIA_ICONS } from "./files-media";
import { SECURITY_PEOPLE_ICONS } from "./security-people";
import { WORLD_STATUS_ICONS } from "./world-status";
import { COMMERCE_DEV_ICONS } from "./commerce-dev";
import { BRAND_ICONS } from "./socials-brands";
import { ACTIONS_ARROWS_ICONS } from "./catalog/actions-arrows";
import { INTERFACE_EDITOR_ICONS } from "./catalog/interface-editor";
import { COMMUNICATION_PEOPLE_ICONS } from "./catalog/communication-people";
import { FILES_MEDIA_EXT_ICONS } from "./catalog/files-media";
import { SECURITY_DEV_ICONS } from "./catalog/security-dev";
import { COMMERCE_FINANCE_ICONS } from "./catalog/commerce-finance";
import { DEVICES_TIME_ICONS } from "./catalog/devices-time";
import { MAPS_WEATHER_NATURE_ICONS } from "./catalog/maps-weather-nature";
import { LIFE_HEALTH_SCIENCE_ICONS } from "./catalog/life-health-science";
import { SPORTS_ANIMALS_BRANDS_ICONS } from "./catalog/sports-animals-brands";
import customRaw from "./custom.json";

function dedupeIcons(list: IconDefinition[]): IconDefinition[] {
  const seen = new Set<string>();
  const out: IconDefinition[] = [];
  for (const icon of list) {
    if (seen.has(icon.id)) continue;
    seen.add(icon.id);
    out.push(icon);
  }
  return out;
}

export const CORE_ICONS: IconDefinition[] = dedupeIcons([
  ...INTERFACE_ICONS,
  ...COMMUNICATION_ICONS,
  ...FILES_MEDIA_ICONS,
  ...SECURITY_PEOPLE_ICONS,
  ...WORLD_STATUS_ICONS,
  ...COMMERCE_DEV_ICONS,
  ...BRAND_ICONS,
  ...ACTIONS_ARROWS_ICONS,
  ...INTERFACE_EDITOR_ICONS,
  ...COMMUNICATION_PEOPLE_ICONS,
  ...FILES_MEDIA_EXT_ICONS,
  ...SECURITY_DEV_ICONS,
  ...COMMERCE_FINANCE_ICONS,
  ...DEVICES_TIME_ICONS,
  ...MAPS_WEATHER_NATURE_ICONS,
  ...LIFE_HEALTH_SCIENCE_ICONS,
  ...SPORTS_ANIMALS_BRANDS_ICONS,
]);

export const CUSTOM_ICONS: IconDefinition[] = (customRaw as IconDefinition[]).map(
  (icon) => ({
    ...icon,
    isCustom: true,
  }),
);

export const ALL_ICONS: IconDefinition[] = dedupeIcons([
  ...CORE_ICONS,
  ...CUSTOM_ICONS,
]);
