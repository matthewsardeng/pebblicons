import type { IconDefinition } from "../../types/icon";
import { INTERFACE_ICONS } from "./interface";
import { COMMUNICATION_ICONS } from "./communication";
import { FILES_MEDIA_ICONS } from "./files-media";
import { SECURITY_PEOPLE_ICONS } from "./security-people";
import { WORLD_STATUS_ICONS } from "./world-status";
import { COMMERCE_DEV_ICONS } from "./commerce-dev";
import { BRAND_ICONS } from "./socials-brands";
import customRaw from "./custom.json";

export const CORE_ICONS: IconDefinition[] = [
  ...INTERFACE_ICONS,
  ...COMMUNICATION_ICONS,
  ...FILES_MEDIA_ICONS,
  ...SECURITY_PEOPLE_ICONS,
  ...WORLD_STATUS_ICONS,
  ...COMMERCE_DEV_ICONS,
  ...BRAND_ICONS,
];

export const CUSTOM_ICONS: IconDefinition[] = (customRaw as IconDefinition[]).map(
  (icon) => ({
    ...icon,
    isCustom: true,
  }),
);

export const ALL_ICONS: IconDefinition[] = [...CORE_ICONS, ...CUSTOM_ICONS];
