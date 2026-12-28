import type { IconCategory, IconDefinition } from "../../types/icon";
import { upgradeLegacyIcon, type LegacyIcon4 } from "../../lib/colour-palettes";
import { SQUIRCLE_CARD } from "../../lib/pebble-primitives";

const S =
  'stroke="currentColor" stroke-width="var(--pebble-stroke, 1.75)" stroke-linecap="round" stroke-linejoin="round" fill="none"';

const GITHUB_PATH =
  "M12 2.4C6.7 2.4 2.4 6.7 2.4 12C2.4 16.25 5.15 19.85 8.97 21.12C9.45 21.2 9.63 20.91 9.63 20.66V18.88C6.96 19.46 6.4 17.75 6.4 17.75C5.96 16.64 5.33 16.34 5.33 16.34C4.46 15.74 5.4 15.75 5.4 15.75C6.36 15.82 6.87 16.74 6.87 16.74C7.72 18.2 9.11 17.78 9.66 17.54C9.75 16.92 10 16.5 10.27 16.26C8.14 16.02 5.9 15.19 5.9 11.5C5.9 10.45 6.27 9.6 6.89 8.92C6.79 8.68 6.46 7.7 6.98 6.38C6.98 6.38 7.79 6.12 9.62 7.36C10.39 7.15 11.2 7.04 12.01 7.04C12.82 7.04 13.63 7.15 14.4 7.36C16.23 6.12 17.04 6.38 17.04 6.38C17.56 7.7 17.23 8.68 17.13 8.92C17.75 9.6 18.12 10.45 18.12 11.5C18.12 15.2 15.88 16.02 13.74 16.25C14.08 16.55 14.39 17.13 14.39 18.03V20.66C14.39 20.91 14.57 21.21 15.06 21.12C18.86 19.85 21.6 16.25 21.6 12C21.6 6.7 17.3 2.4 12 2.4Z";

const GOOGLE_SEGMENTS = (secondaryOpacityAttr: string) =>
  `<path fill="var(--b1, currentColor)" d="M21.6 12.23C21.6 11.52 21.54 10.84 21.42 10.18H12V14.05H17.38C17.15 15.3 16.44 16.36 15.38 17.07V19.58H18.62C20.52 17.83 21.6 15.26 21.6 12.23Z" />` +
  `<path fill="var(--b2, currentColor)"${secondaryOpacityAttr} d="M12 22C14.7 22 16.96 21.1 18.62 19.58L15.38 17.07C14.48 17.67 13.34 18.03 12 18.03C9.4 18.03 7.2 16.27 6.41 13.91H3.07V16.5C4.72 19.77 8.1 22 12 22Z" />` +
  `<path fill="var(--b3, currentColor)"${secondaryOpacityAttr} d="M6.41 13.91C6.21 13.31 6.1 12.67 6.1 12C6.1 11.33 6.21 10.69 6.41 10.09V7.5H3.07C2.39 8.85 2 10.38 2 12C2 13.62 2.39 15.15 3.07 16.5L6.41 13.91Z" />` +
  `<path fill="var(--b4, currentColor)" d="M12 5.97C13.47 5.97 14.79 6.47 15.82 7.46L18.69 4.59C16.95 2.97 14.7 2 12 2C8.1 2 4.72 4.23 3.07 7.5L6.41 10.09C7.2 7.73 9.4 5.97 12 5.97Z" />`;

const SLACK_PATHS = (secondaryOpacityAttr: string) =>
  `<path fill="var(--b1, currentColor)" d="M5.6 15.1A1.8 1.8 0 1 1 3.8 13.3H5.6V15.1ZM6.5 15.1A1.8 1.8 0 1 1 10.1 15.1V19.6A1.8 1.8 0 1 1 6.5 19.6V15.1Z" />` +
  `<path fill="var(--b2, currentColor)"${secondaryOpacityAttr} d="M8.9 5.6A1.8 1.8 0 1 1 10.7 3.8V5.6H8.9ZM8.9 6.5A1.8 1.8 0 1 1 8.9 10.1H4.4A1.8 1.8 0 1 1 4.4 6.5H8.9Z" />` +
  `<path fill="var(--b3, currentColor)" d="M18.4 8.9A1.8 1.8 0 1 1 20.2 10.7H18.4V8.9ZM17.5 8.9A1.8 1.8 0 1 1 13.9 8.9V4.4A1.8 1.8 0 1 1 17.5 4.4V8.9Z" />` +
  `<path fill="var(--b4, currentColor)"${secondaryOpacityAttr} d="M15.1 18.4A1.8 1.8 0 1 1 13.3 20.2V18.4H15.1ZM15.1 17.5A1.8 1.8 0 1 1 15.1 13.9H19.6A1.8 1.8 0 1 1 19.6 17.5H15.1Z" />`;

const FIGMA_PATHS = (secondaryOpacityAttr: string) =>
  `<path fill="var(--b1, currentColor)" d="M8.9 2.8H12V9H8.9A3.1 3.1 0 1 1 8.9 2.8Z" />` +
  `<path fill="var(--b2, currentColor)"${secondaryOpacityAttr} d="M12 2.8H15.1A3.1 3.1 0 1 1 15.1 9H12V2.8Z" />` +
  `<path fill="var(--b3, currentColor)"${secondaryOpacityAttr} d="M8.9 9H12V15.2H8.9A3.1 3.1 0 1 1 8.9 9Z" />` +
  `<circle cx="15.1" cy="12.1" r="3.1" fill="var(--b4, currentColor)" />` +
  `<path fill="var(--b5, currentColor)" d="M8.9 15.2H12V18.3A3.1 3.1 0 1 1 8.9 15.2Z" />`;

const DISCORD_PATH =
  "M18.9 6.2C17.6 5.6 16.2 5.1 14.8 4.9C14.6 5.2 14.4 5.7 14.3 6C12.8 5.8 11.2 5.8 9.7 6C9.6 5.7 9.4 5.2 9.2 4.9C7.8 5.1 6.4 5.6 5.1 6.2C2.5 10.1 1.8 13.9 2.2 17.6C3.9 18.9 5.6 19.7 7.3 20.2C7.7 19.6 8.1 19 8.4 18.3C7.8 18.1 7.2 17.8 6.7 17.5C6.8 17.4 7 17.3 7.1 17.2C10.3 18.7 13.7 18.7 16.9 17.2C17 17.3 17.2 17.4 17.3 17.5C16.8 17.8 16.2 18.1 15.6 18.3C15.9 19 16.3 19.6 16.7 20.2C18.4 19.7 20.1 18.9 21.8 17.6C22.3 13.3 21 9.5 18.9 6.2Z M8.9 15.1C7.9 15.1 7.1 14.2 7.1 13.1C7.1 12 7.9 11.1 8.9 11.1C9.9 11.1 10.7 12 10.7 13.1C10.7 14.2 9.9 15.1 8.9 15.1Z M15.1 15.1C14.1 15.1 13.3 14.2 13.3 13.1C13.3 12 14.1 11.1 15.1 11.1C16.1 11.1 16.9 12 16.9 13.1C16.9 14.2 16.1 15.1 15.1 15.1Z";

const BLUESKY_PATH =
  "M6.4 4.8C8.9 6.7 11.5 10.5 12 12.1C12.5 10.5 15.1 6.7 17.6 4.8C19.4 3.4 21.8 2.4 21.8 5.2C21.8 5.8 21.4 10.3 21.2 11C20.5 13.4 18 14 15.7 13.6C19.7 14.3 20.7 16.6 18.5 18.8C14.3 21.8 12.4 17.7 12 16.4C12 16.2 12 16.2 12 16.4C11.6 17.7 9.7 21.8 5.5 18.8C3.3 16.6 4.3 14.3 8.3 13.6C6 14 3.5 13.4 2.8 11C2.6 10.3 2.2 5.8 2.2 5.2C2.2 2.4 4.6 3.4 6.4 4.8Z";

const X_PATH =
  "M17.5 3.6H20.3L14.2 10.6L21.4 20.4H15.8L11.4 14.6L6.3 20.4H3.5L10 12.9L3.1 3.6H8.8L12.8 8.9L17.5 3.6ZM16.5 18.7H18.1L8.1 5.2H6.4L16.5 18.7Z";

const APPLE_BODY =
  "M16.4 12.7C16.4 10.6 18.1 9.5 18.2 9.4C17.2 8 15.6 7.8 15.1 7.7C13.8 7.6 12.5 8.5 11.8 8.5C11.1 8.5 10.1 7.7 8.9 7.7C7.4 7.7 6 8.6 5.2 10C3.6 12.7 4.8 16.8 6.4 19C7.2 20.1 8.1 21.3 9.3 21.3C10.5 21.2 10.9 20.5 12.3 20.5C13.7 20.5 14.1 21.3 15.4 21.3C16.6 21.3 17.4 20.2 18.2 19.1C19.1 17.8 19.5 16.5 19.5 16.4C19.4 16.3 16.4 15.2 16.4 12.7Z";
const APPLE_LEAF =
  "M14.2 6C14.9 5.2 15.3 4.1 15.2 3C14.2 3 13.1 3.6 12.4 4.4C11.8 5.1 11.3 6.2 11.4 7.3C12.5 7.4 13.5 6.8 14.2 6Z";

/**
 * Common social networks and web platform brand marks.
 * Multi-color brands (Google, Figma, Slack, Instagram) use CSS custom properties
 * so they render faithfully in Brand/Multi mode and cleanly single-tone in Mono/Accent.
 */
const RAW_BRAND_ICONS: LegacyIcon4[] = [
  {
    id: "github",
    name: "GitHub",
    category: "brands",
    isBrand: true,
    brandColor: "#181717",
    tags: ["git", "repo", "code", "open source", "social"],
    purpose: "Link to GitHub repository or developer profile",
    multiColor: { light: "#181717", dark: "#F0F6FC" },
    variants: {
      solid: `<path fill="currentColor" d="${GITHUB_PATH}" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.18" /><g transform="translate(2.6 2.8) scale(0.78)"><path fill="currentColor" d="${GITHUB_PATH}" /></g>`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.2 4.2) scale(0.65)"><path fill="currentColor" d="${GITHUB_PATH}" /></g>`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><path d="M9.6 20.4V17.4C7 17.9 6.4 16.2 6.4 16.2M14.4 20.4V17.2C14.4 16.4 14.1 15.8 13.7 15.5C15.7 15.3 17.5 14.5 17.5 11.4C17.5 10.4 17.1 9.5 16.5 8.9C16.7 8.2 16.6 7.3 16.3 6.7C16.3 6.7 15.4 6.5 13.8 7.6C13.2 7.4 12.6 7.3 12 7.3C11.4 7.3 10.8 7.4 10.2 7.6C8.6 6.5 7.7 6.7 7.7 6.7C7.4 7.3 7.3 8.2 7.5 8.9C6.9 9.5 6.5 10.4 6.5 11.4C6.5 14.5 8.3 15.3 10.3 15.5C9.9 15.8 9.6 16.4 9.6 17.2" ${S} />`,
    },
  },
  {
    id: "x",
    name: "X (Twitter)",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["twitter", "social", "post", "feed"],
    purpose: "Link to X / Twitter account",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path fill="currentColor" d="${X_PATH}" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.34" d="M6.4 5.2H8.1L18.1 18.7H16.5L6.4 5.2Z" /><path fill="currentColor" d="${X_PATH}" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill="currentColor" d="${X_PATH}" /></g>`,
      line: `<path d="M4.2 4H8.6L19.8 20H15.4L4.2 4Z" ${S} /><path d="M19.2 4L13.1 11.1M10.9 12.9L4.8 20" ${S} />`,
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    category: "brands",
    isBrand: true,
    brandColor: "#0A66C2",
    tags: ["career", "network", "social", "work"],
    purpose: "Link to LinkedIn company page or personal profile",
    multiColor: { light: "#0A66C2", dark: "#60A5FA" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${SQUIRCLE_CARD} M6.4 9.8H8.9V17.4H6.4V9.8Z M7.65 6.2A1.45 1.45 0 1 0 7.65 9.1A1.45 1.45 0 1 0 7.65 6.2Z M10.6 9.8H13V10.9C13.4 10.2 14.3 9.6 15.6 9.6C17.8 9.6 18.6 11 18.6 13.2V17.4H16.1V13.6C16.1 12.5 15.8 11.8 14.7 11.8C13.5 11.8 13.1 12.6 13.1 13.6V17.4H10.6V9.8Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="${SQUIRCLE_CARD}" /><circle cx="7.65" cy="7.65" r="1.45" fill="currentColor" /><rect x="6.4" y="10" width="2.5" height="7.4" rx="0.9" fill="currentColor" /><path fill="currentColor" d="M10.6 10H13V11C13.4 10.3 14.3 9.8 15.5 9.8C17.6 9.8 18.5 11.1 18.5 13.2V17.4H16V13.6C16 12.5 15.7 11.9 14.7 11.9C13.6 11.9 13.1 12.7 13.1 13.6V17.4H10.6V10Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><circle cx="7.65" cy="7.65" r="1.45" fill="currentColor" /><rect x="6.4" y="10" width="2.5" height="7.4" rx="0.9" fill="currentColor" /><path fill="currentColor" d="M10.6 10H13V11C13.4 10.3 14.3 9.8 15.5 9.8C17.6 9.8 18.5 11.1 18.5 13.2V17.4H16V13.6C16 12.5 15.7 11.9 14.7 11.9C13.6 11.9 13.1 12.7 13.1 13.6V17.4H10.6V10Z" />`,
      line: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.6" ${S} /><path d="M7.8 10.6V16.6M11.6 16.6V10.6M11.6 12.8C11.6 11.2 12.9 10.4 14.3 10.4C15.9 10.4 16.6 11.4 16.6 13.1V16.6" ${S} /><circle cx="7.8" cy="7.7" r="1" fill="currentColor" />`,
    },
  },
  {
    id: "youtube",
    name: "YouTube",
    category: "brands",
    isBrand: true,
    brandColor: "#FF0000",
    tags: ["video", "channel", "stream", "social"],
    purpose: "Link to YouTube channel or video demo",
    multiColor: { light: "#DC2626", dark: "#F87171" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M21.1 7.6C20.9 6.7 20.2 6 19.3 5.8C17.7 5.4 12 5.4 12 5.4C12 5.4 6.3 5.4 4.7 5.8C3.8 6 3.1 6.7 2.9 7.6C2.5 9.2 2.5 12 2.5 12C2.5 12 2.5 14.8 2.9 16.4C3.1 17.3 3.8 18 4.7 18.2C6.3 18.6 12 18.6 12 18.6C12 18.6 17.7 18.6 19.3 18.2C20.2 18 20.9 17.3 21.1 16.4C21.5 14.8 21.5 12 21.5 12C21.5 12 21.5 9.2 21.1 7.6Z M10.1 9.2L15.1 12L10.1 14.8V9.2Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="M21.1 7.6C20.9 6.7 20.2 6 19.3 5.8C17.7 5.4 12 5.4 12 5.4C12 5.4 6.3 5.4 4.7 5.8C3.8 6 3.1 6.7 2.9 7.6C2.5 9.2 2.5 12 2.5 12C2.5 12 2.5 14.8 2.9 16.4C3.1 17.3 3.8 18 4.7 18.2C6.3 18.6 12 18.6 12 18.6C12 18.6 17.7 18.6 19.3 18.2C20.2 18 20.9 17.3 21.1 16.4C21.5 14.8 21.5 12 21.5 12C21.5 12 21.5 9.2 21.1 7.6Z" /><path fill="currentColor" d="M9.8 8.8L15.6 12L9.8 15.2V8.8Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M17.8 9.2C17.6 8.6 17.2 8.1 16.6 8C15.5 7.7 12 7.7 12 7.7C12 7.7 8.5 7.7 7.4 8C6.8 8.1 6.4 8.6 6.2 9.2C6 10.2 6 12 6 12C6 12 6 13.8 6.2 14.8C6.4 15.4 6.8 15.9 7.4 16C8.5 16.3 12 16.3 12 16.3C12 16.3 15.5 16.3 16.6 16C17.2 15.9 17.6 15.4 17.8 14.8C18 13.8 18 12 18 12C18 12 18 10.2 17.8 9.2Z M10.6 10.1L14 12L10.6 13.9V10.1Z" />`,
      line: `<rect x="2.8" y="5.6" width="18.4" height="12.8" rx="4.2" ${S} /><path d="M10.2 9.2L15 12L10.2 14.8V9.2Z" ${S} />`,
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    category: "brands",
    isBrand: true,
    brandColor: "#E1306C",
    brandPalette: {
      "--b1": "#E1306C",
      "--b2": "#F77737",
      "--b-sec-op": "1",
    },
    tags: ["photo", "social", "reels", "meta"],
    purpose: "Link to Instagram profile",
    multiColor: { light: "#E1306C", dark: "#F472B6" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="var(--b1, currentColor)" d="${SQUIRCLE_CARD} M12 7.8A4.2 4.2 0 1 0 12 16.2A4.2 4.2 0 1 0 12 7.8Z M16.9 6.2A1.1 1.1 0 1 0 16.9 8.4A1.1 1.1 0 1 0 16.9 6.2Z" />`,
      hybrid: `<path fill="var(--b2, currentColor)" fill-opacity="0.24" d="${SQUIRCLE_CARD}" /><circle cx="12" cy="12" r="4.1" fill="none" stroke="var(--b1, currentColor)" stroke-width="2.2" /><circle cx="16.9" cy="7.1" r="1.25" fill="var(--b2, currentColor)" />`,
      bulk: `<path fill="var(--b1, currentColor)" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><rect x="6.4" y="6.4" width="11.2" height="11.2" rx="3.5" fill="none" stroke="var(--b1, currentColor)" stroke-width="1.9" /><circle cx="12" cy="12" r="2.6" fill="none" stroke="var(--b2, currentColor)" stroke-width="1.9" /><circle cx="15" cy="9" r="0.85" fill="var(--b2, currentColor)" />`,
      line: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" ${S} /><circle cx="12" cy="12" r="3.8" ${S} /><circle cx="17" cy="7" r="1" fill="currentColor" />`,
    },
  },
  {
    id: "discord",
    name: "Discord",
    category: "brands",
    isBrand: true,
    brandColor: "#5865F2",
    tags: ["community", "chat", "server", "social"],
    purpose: "Link to Discord community server",
    multiColor: { light: "#5865F2", dark: "#818CF8" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${DISCORD_PATH}" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.18" d="${SQUIRCLE_CARD}" /><g transform="translate(3.6 3.6) scale(0.7)"><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${DISCORD_PATH}" /></g>`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.2 4.2) scale(0.65)"><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${DISCORD_PATH}" /></g>`,
      line: `<path d="M18.4 6.6C17.1 6 15.8 5.6 14.5 5.4L14.1 6.4C12.7 6.2 11.3 6.2 9.9 6.4L9.5 5.4C8.2 5.6 6.9 6 5.6 6.6C3.3 10.1 2.7 13.6 3.1 17C4.7 18.1 6.2 18.8 7.7 19.3L8.7 17.5C10.8 18.1 13.2 18.1 15.3 17.5L16.3 19.3C17.8 18.8 19.3 18.1 20.9 17C21.3 13.3 20.2 9.7 18.4 6.6Z" ${S} /><circle cx="9.1" cy="13" r="1.4" fill="currentColor" /><circle cx="14.9" cy="13" r="1.4" fill="currentColor" />`,
    },
  },
  {
    id: "tiktok",
    name: "TikTok",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["video", "short", "social", "music"],
    purpose: "Link to TikTok creator profile",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path fill="currentColor" d="M16.2 3.2C16.6 5.5 18 7.1 20.2 7.5V10.6C18.7 10.5 17.3 10 16.2 9.2V14.8C16.2 18.2 13.4 20.8 10 20.8C6.6 20.8 3.8 18.2 3.8 14.8C3.8 11.4 6.6 8.8 10 8.8C10.4 8.8 10.8 8.8 11.2 8.9V12.1C10.8 11.9 10.4 11.8 10 11.8C8.3 11.8 6.9 13.1 6.9 14.8C6.9 16.5 8.3 17.8 10 17.8C11.7 17.8 13.1 16.5 13.1 14.8V3.2H16.2Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.42" d="M16.2 3.2C16.6 5.5 18 7.1 20.2 7.5V10.6C18.7 10.5 17.3 10 16.2 9.2V3.2Z" /><path fill="currentColor" d="M16.2 3.2V14.8C16.2 18.2 13.4 20.8 10 20.8C6.6 20.8 3.8 18.2 3.8 14.8C3.8 11.4 6.6 8.8 10 8.8C10.4 8.8 10.8 8.8 11.2 8.9V12.1C10.8 11.9 10.4 11.8 10 11.8C8.3 11.8 6.9 13.1 6.9 14.8C6.9 16.5 8.3 17.8 10 17.8C11.7 17.8 13.1 16.5 13.1 14.8V3.2H16.2Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path fill="currentColor" d="M14.7 6C15 7.6 16.1 8.8 17.6 9.1V11.3C16.5 11.2 15.5 10.9 14.7 10.3V14.4C14.7 16.8 12.7 18.6 10.3 18.6C7.9 18.6 6 16.8 6 14.4C6 12 7.9 10.2 10.3 10.2H11.2V12.5H10.3C9.2 12.5 8.3 13.3 8.3 14.4C8.3 15.5 9.2 16.3 10.3 16.3C11.4 16.3 12.3 15.5 12.3 14.4V6H14.7Z" />`,
      line: `<path d="M14.4 3.6V14.8A4.4 4.4 0 1 1 10.8 10.5M14.4 3.6C14.9 6.2 16.6 8 19.2 8.4" ${S} />`,
    },
  },
  {
    id: "facebook",
    name: "Facebook",
    category: "brands",
    isBrand: true,
    brandColor: "#1877F2",
    tags: ["meta", "social", "page"],
    purpose: "Link to Facebook page",
    multiColor: { light: "#1877F2", dark: "#60A5FA" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 2.4C6.7 2.4 2.4 6.7 2.4 12C2.4 16.8 5.9 20.8 10.5 21.5V14.8H8.1V12H10.5V9.9C10.5 7.5 11.9 6.2 14.1 6.2C15.1 6.2 16.2 6.4 16.2 6.4V8.8H15C13.8 8.8 13.4 9.5 13.4 10.3V12H16.1L15.7 14.8H13.4V21.5C18.1 20.8 21.6 16.8 21.6 12C21.6 6.7 17.3 2.4 12 2.4Z" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.22" /><path fill="currentColor" d="M10.5 20.6V14.4H8.3V11.8H10.5V9.9C10.5 7.6 11.9 6.4 14 6.4C15 6.4 16 6.6 16 6.6V8.9H14.8C13.6 8.9 13.3 9.6 13.3 10.4V11.8H15.8L15.4 14.4H13.3V20.6H10.5Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path fill="currentColor" d="M13.3 19.4V14.1H15.5L15.9 11.5H13.3V10C13.3 9.2 13.6 8.6 14.8 8.6H16V6.3C15.6 6.2 14.7 6.1 13.9 6.1C11.8 6.1 10.5 7.4 10.5 9.7V11.5H8.2V14.1H10.5V19.4H13.3Z" />`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><path d="M13 20.6V12.4M13 12.4V9.8C13 8.4 13.9 7.6 15.2 7.6H16.2M10.2 12.4H15.6" ${S} />`,
    },
  },
  {
    id: "threads",
    name: "Threads",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["meta", "social", "posts", "microblog"],
    purpose: "Link to Threads social profile",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path d="M16.2 11.4C16 7.8 14 6 11.4 6C8.6 6 7 7.7 7 9.6M16 12.5C15.2 15.8 13.1 17.6 10.5 17.6C8 17.6 6.6 16 6.6 14.1C6.6 12 8.2 10.6 11.2 10.6C14.1 10.6 16.8 12.2 16.8 15.4C16.8 18.8 14.1 20.8 10.6 20.8C5.9 20.8 3.2 17.3 3.2 12C3.2 6.6 6.2 3.2 11.6 3.2C15.9 3.2 19.2 5.7 20.2 9.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />`,
      hybrid: `<path d="M16 12.5C15.2 15.8 13.1 17.6 10.5 17.6C8 17.6 6.6 16 6.6 14.1C6.6 12 8.2 10.6 11.2 10.6" fill="none" stroke="currentColor" stroke-opacity="0.38" stroke-width="2.1" stroke-linecap="round" /><path d="M16.2 11.4C16 7.8 14 6 11.4 6C8.6 6 7 7.7 7 9.6M11.2 10.6C14.1 10.6 16.8 12.2 16.8 15.4C16.8 18.8 14.1 20.8 10.6 20.8C5.9 20.8 3.2 17.3 3.2 12C3.2 6.6 6.2 3.2 11.6 3.2C15.9 3.2 19.2 5.7 20.2 9.4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path d="M14.6 11.7C14.4 9.4 13.1 8.4 11.5 8.4C9.8 8.4 8.8 9.5 8.8 10.8M14.5 12.4C14.1 14.3 12.8 15.4 11.1 15.4C9.6 15.4 8.8 14.5 8.8 13.4C8.8 12.1 9.8 11.3 11.6 11.3C13.5 11.3 15.1 12.3 15.1 14.3C15.1 16.4 13.3 17.6 11 17.6C7.9 17.6 6.2 15.4 6.2 12C6.2 8.6 8.1 6.4 11.6 6.4C14.2 6.4 16.2 7.8 17 10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />`,
      line: `<path d="M16 11.5C15.8 8.2 13.9 6.5 11.4 6.5C8.8 6.5 7.4 8 7.4 9.8M15.8 12.4C15.1 15.4 13.1 17 10.6 17C8.2 17 6.9 15.6 6.9 13.9C6.9 12 8.4 10.8 11.2 10.8C13.9 10.8 16.5 12.2 16.5 15.1C16.5 18.2 14 20.2 10.7 20.2C6.4 20.2 3.8 16.9 3.8 12C3.8 7 6.6 3.8 11.6 3.8C15.6 3.8 18.6 6.1 19.6 9.5" ${S} />`,
    },
  },
  {
    id: "bluesky",
    name: "Bluesky",
    category: "brands",
    isBrand: true,
    brandColor: "#0085FF",
    tags: ["butterfly", "social", "atproto", "bsky"],
    purpose: "Link to Bluesky social handle",
    multiColor: { light: "#0085FF", dark: "#38BDF8" },
    variants: {
      solid: `<path fill="currentColor" d="${BLUESKY_PATH}" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.42" d="M8.3 13.6C6 14 3.5 13.4 2.8 11C4.3 14.3 3.3 16.6 5.5 18.8C9.7 21.8 11.6 17.7 12 16.4C12.4 17.7 14.3 21.8 18.5 18.8C20.7 16.6 19.7 14.3 15.7 13.6C14 13.8 12.6 13.4 12 12.1C11.4 13.4 10 13.8 8.3 13.6Z" /><path fill="currentColor" d="M6.4 4.8C8.9 6.7 11.5 10.5 12 12.1C12.5 10.5 15.1 6.7 17.6 4.8C19.4 3.4 21.8 2.4 21.8 5.2C21.8 5.8 21.4 10.3 21.2 11C20.5 13.4 18 14 15.7 13.6C14.1 13.3 12.8 12.8 12 12.1C11.2 12.8 9.9 13.3 8.3 13.6C6 14 3.5 13.4 2.8 11C2.6 10.3 2.2 5.8 2.2 5.2C2.2 2.4 4.6 3.4 6.4 4.8Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill="currentColor" d="${BLUESKY_PATH}" /></g>`,
      line: `<path d="M6.8 5.4C9.2 7.2 11.5 10.7 12 12.2C12.5 10.7 14.8 7.2 17.2 5.4C18.9 4.1 21 3.2 21 5.7C21 6.2 20.6 10.3 20.4 11C19.8 13.1 17.6 13.7 15.4 13.3C19 14 19.9 16 17.9 18C14.1 21.8 12.4 17.1 12 15.9C11.6 17.1 9.9 21.8 6.1 18C4.1 16 5 14 8.6 13.3C6.4 13.7 4.2 13.1 3.6 11C3.4 10.3 3 6.2 3 5.7C3 3.2 5.1 4.1 6.8 5.4Z" ${S} />`,
    },
  },
  {
    id: "reddit",
    name: "Reddit",
    category: "brands",
    isBrand: true,
    brandColor: "#FF4500",
    tags: ["forum", "community", "social", "snoo"],
    purpose: "Link to subreddit or Reddit profile",
    multiColor: { light: "#EA580C", dark: "#FB923C" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 2.4C6.7 2.4 2.4 6.7 2.4 12C2.4 17.3 6.7 21.6 12 21.6C17.3 21.6 21.6 17.3 21.6 12C21.6 6.7 17.3 2.4 12 2.4Z M16.4 13.4C16.4 15.5 14.4 17.1 12 17.1C9.6 17.1 7.6 15.5 7.6 13.4C7.6 11.4 9.6 9.8 12 9.8C14.4 9.8 16.4 11.4 16.4 13.4Z M10.2 12.9A1.1 1.1 0 1 0 10.2 12.89Z M13.8 12.9A1.1 1.1 0 1 0 13.8 12.89Z" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.22" /><path d="M12 9.4L13.1 6.4L16.1 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><circle cx="16.8" cy="7.2" r="1.4" fill="currentColor" /><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 9.6C8.9 9.6 6.4 11.3 6.4 13.4C6.4 15.5 8.9 17.2 12 17.2C15.1 17.2 17.6 15.5 17.6 13.4C17.6 11.3 15.1 9.6 12 9.6Z M10 13.1A1.05 1.05 0 1 0 10 13.09Z M14 13.1A1.05 1.05 0 1 0 14 13.09Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path d="M12 9.8L12.9 7.2L15.6 7.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /><circle cx="16.2" cy="7.8" r="1.2" fill="currentColor" /><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 10C9.2 10 7 11.5 7 13.4C7 15.3 9.2 16.8 12 16.8C14.8 16.8 17 15.3 17 13.4C17 11.5 14.8 10 12 10Z M10.2 13.2A0.95 0.95 0 1 0 10.2 13.19Z M13.8 13.2A0.95 0.95 0 1 0 13.8 13.19Z" />`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><ellipse cx="12" cy="13.6" rx="5" ry="3.5" ${S} /><path d="M12 10L13 7.2L15.6 7.8" ${S} /><circle cx="10.2" cy="13.2" r="0.9" fill="currentColor" /><circle cx="13.8" cy="13.2" r="0.9" fill="currentColor" />`,
    },
  },
  {
    id: "twitch",
    name: "Twitch",
    category: "brands",
    isBrand: true,
    brandColor: "#9146FF",
    tags: ["stream", "live", "gaming", "video"],
    purpose: "Link to Twitch live stream channel",
    multiColor: { light: "#7C3AED", dark: "#A78BFA" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M4.8 3L3.4 6.6V18.4H7.6V21.2L10.4 18.4H13.8L20.6 11.6V3H4.8Z M18.6 10.8L15.8 13.6H12.2L9.8 16V13.6H6.2V5H18.6V10.8Z" /><rect x="11.4" y="7.6" width="2" height="4.2" rx="0.8" fill="currentColor" /><rect x="15" y="7.6" width="2" height="4.2" rx="0.8" fill="currentColor" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="M4.8 3L3.4 6.6V18.4H7.6V21.2L10.4 18.4H13.8L20.6 11.6V3H4.8Z" /><path fill="currentColor" d="M6.4 5V13.4H9.8V15.8L12.2 13.4H15.6L18.6 10.4V5H6.4ZM13.4 11.6H11.4V7.4H13.4V11.6ZM16.8 11.6H14.8V7.4H16.8V11.6Z" fill-rule="evenodd" clip-rule="evenodd" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M4.8 3L3.4 6.6V18.4H7.6V21.2L10.4 18.4H13.8L20.6 11.6V3H4.8Z M18.6 10.8L15.8 13.6H12.2L9.8 16V13.6H6.2V5H18.6V10.8Z" /><rect x="11.4" y="7.6" width="2" height="4.2" rx="0.8" fill="currentColor" /><rect x="15" y="7.6" width="2" height="4.2" rx="0.8" fill="currentColor" /></g>`,
      line: `<path d="M5.2 3.6L3.8 7V17.8H7.8V20.4L10.4 17.8H13.8L20.2 11.4V3.6H5.2Z" ${S} /><path d="M11.6 7.8V11.8M15.4 7.8V11.8" ${S} />`,
    },
  },
  {
    id: "slack",
    name: "Slack",
    category: "brands",
    isBrand: true,
    brandColor: "#4A154B",
    brandPalette: {
      "--b1": "#36C5F0",
      "--b2": "#2EB67D",
      "--b3": "#ECB22E",
      "--b4": "#E01E5A",
      "--b-sec-op": "1",
    },
    tags: ["workspace", "chat", "team", "work"],
    purpose: "Link to Slack workspace or integration",
    multiColor: { light: "#E01E5A", dark: "#C084FC" },
    variants: {
      solid: SLACK_PATHS(""),
      hybrid: SLACK_PATHS(' fill-opacity="var(--b-sec-op, 0.45)"'),
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)">${SLACK_PATHS("")}</g>`,
      line: `<rect x="8.8" y="3.4" width="3" height="7.6" rx="1.5" ${S} /><rect x="3.4" y="13" width="7.6" height="3" rx="1.5" ${S} /><rect x="12.2" y="13" width="3" height="7.6" rx="1.5" ${S} /><rect x="13" y="8" width="7.6" height="3" rx="1.5" ${S} />`,
    },
  },
  {
    id: "figma",
    name: "Figma",
    category: "brands",
    isBrand: true,
    brandColor: "#F24E1E",
    brandPalette: {
      "--b1": "#F24E1E",
      "--b2": "#FF7262",
      "--b3": "#A259FF",
      "--b4": "#1ABCFE",
      "--b5": "#0ACF83",
      "--b-sec-op": "1",
    },
    tags: ["design", "ui", "vector", "prototype"],
    purpose: "Link to Figma library or design file",
    multiColor: { light: "#F24E1E", dark: "#FB7185" },
    variants: {
      solid: FIGMA_PATHS(""),
      hybrid: FIGMA_PATHS(' fill-opacity="var(--b-sec-op, 0.45)"'),
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.5 4.5) scale(0.62)">${FIGMA_PATHS("")}</g>`,
      line: `<path d="M9 3.4H12V9.1H9A2.85 2.85 0 1 1 9 3.4Z M12 3.4H15A2.85 2.85 0 1 1 15 9.1H12V3.4Z M9 9.1H12V14.8H9A2.85 2.85 0 1 1 9 9.1Z M9 14.8H12V17.7A2.85 2.85 0 1 1 9 14.8Z" ${S} /><circle cx="15" cy="12" r="2.8" ${S} />`,
    },
  },
  {
    id: "dribbble",
    name: "Dribbble",
    category: "brands",
    isBrand: true,
    brandColor: "#EA4C89",
    tags: ["design", "portfolio", "shots", "social"],
    purpose: "Link to Dribbble design portfolio",
    multiColor: { light: "#DB2777", dark: "#F472B6" },
    variants: {
      solid: `<circle cx="12" cy="12" r="9.2" fill="currentColor" /><path d="M8.5 3.6C11.4 7.3 13.6 12 14.8 20.6M3.2 10.6C8.6 10.6 14.2 9.4 18.6 5.8M5.8 18.8C9.2 14.2 14.2 12.4 21 13.2" fill="none" stroke="var(--bg, #ffffff)" stroke-width="1.8" />`,
      hybrid: `<circle cx="12" cy="12" r="9.2" fill="currentColor" fill-opacity="0.22" /><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="2" /><path d="M8.5 3.8C11.4 7.3 13.6 12 14.8 20.4M3.6 10.6C8.6 10.6 14.2 9.4 18.4 6M5.8 18.6C9.2 14.2 14.2 12.4 20.6 13.2" fill="none" stroke="currentColor" stroke-width="2" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M9.6 6.5C11.6 9 13 12 13.8 17.6M6.2 11.1C9.8 11.1 13.4 10.3 16.3 7.9M7.9 16.3C10.1 13.4 13.4 12.2 17.8 12.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />`,
      line: `<circle cx="12" cy="12" r="8.6" ${S} /><path d="M8.6 4.1C11.4 7.4 13.6 12 14.8 20M3.8 10.6C8.8 10.6 14.1 9.5 18.2 6.1M6.1 18.2C9.3 14.1 14 12.4 20.4 13.2" ${S} />`,
    },
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "brands",
    isBrand: true,
    brandColor: "#1DB954",
    tags: ["music", "audio", "podcast", "stream"],
    purpose: "Link to Spotify playlist or podcast",
    multiColor: { light: "#16A34A", dark: "#4ADE80" },
    variants: {
      solid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" /><path d="M7.2 9.3C10.5 8.3 14.2 8.6 17.2 10.3M8 12.5C10.7 11.8 13.7 12.1 16.2 13.4M8.7 15.5C10.8 15 13.1 15.2 15.1 16.2" fill="none" stroke="var(--bg, #ffffff)" stroke-width="1.9" stroke-linecap="round" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.22" /><path d="M7.2 9.3C10.5 8.3 14.2 8.6 17.2 10.3M8 12.5C10.7 11.8 13.7 12.1 16.2 13.4M8.7 15.5C10.8 15 13.1 15.2 15.1 16.2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path d="M7.4 9.5C10.5 8.5 14 8.8 16.8 10.4M8.2 12.6C10.7 11.9 13.5 12.2 15.8 13.4M8.9 15.5C10.8 15 12.9 15.2 14.8 16.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><path d="M7.4 9.5C10.6 8.5 14 8.8 16.8 10.4M8.2 12.6C10.8 11.9 13.5 12.2 15.9 13.4M8.9 15.5C10.9 15 13 15.2 14.9 16.1" ${S} />`,
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    category: "brands",
    isBrand: true,
    brandColor: "#25D366",
    tags: ["chat", "messaging", "meta", "phone"],
    purpose: "Link to WhatsApp direct message",
    multiColor: { light: "#16A34A", dark: "#4ADE80" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 2.6C6.8 2.6 2.6 6.8 2.6 12C2.6 13.8 3.1 15.4 4 16.8L2.8 21.2L7.3 20C8.7 20.9 10.3 21.4 12 21.4C17.2 21.4 21.4 17.2 21.4 12C21.4 6.8 17.2 2.6 12 2.6Z M16.1 14.9C15.9 15.4 15.1 15.8 14.5 15.9C14.1 16 13.5 16 12.8 15.8C10.9 15.1 9.2 13.4 8.3 11.5C7.8 10.5 7.9 9.5 8.5 8.8C8.8 8.4 9.2 8.2 9.6 8.2C9.9 8.2 10.1 8.3 10.2 8.6L10.9 10.2C11 10.4 10.9 10.7 10.7 10.9L10.2 11.4C10.7 12.3 11.5 13.1 12.4 13.6L12.9 13.1C13.1 12.9 13.4 12.8 13.7 12.9L15.3 13.7C15.8 13.9 16.2 14.3 16.1 14.9Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="M12 2.6C6.8 2.6 2.6 6.8 2.6 12C2.6 13.8 3.1 15.4 4 16.8L2.8 21.2L7.3 20C8.7 20.9 10.3 21.4 12 21.4C17.2 21.4 21.4 17.2 21.4 12C21.4 6.8 17.2 2.6 12 2.6Z" /><path fill="currentColor" d="M16.1 14.9C15.9 15.4 15.1 15.8 14.5 15.9C14.1 16 13.5 16 12.8 15.8C10.9 15.1 9.2 13.4 8.3 11.5C7.8 10.5 7.9 9.5 8.5 8.8C8.8 8.4 9.2 8.2 9.6 8.2C9.9 8.2 10.1 8.3 10.2 8.6L10.9 10.2C11 10.4 10.9 10.7 10.7 10.9L10.2 11.4C10.7 12.3 11.5 13.1 12.4 13.6L12.9 13.1C13.1 12.9 13.4 12.8 13.7 12.9L15.3 13.7C15.8 13.9 16.2 14.3 16.1 14.9Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 2.6C6.8 2.6 2.6 6.8 2.6 12C2.6 13.8 3.1 15.4 4 16.8L2.8 21.2L7.3 20C8.7 20.9 10.3 21.4 12 21.4C17.2 21.4 21.4 17.2 21.4 12C21.4 6.8 17.2 2.6 12 2.6Z M16.1 14.9C15.9 15.4 15.1 15.8 14.5 15.9C14.1 16 13.5 16 12.8 15.8C10.9 15.1 9.2 13.4 8.3 11.5C7.8 10.5 7.9 9.5 8.5 8.8C8.8 8.4 9.2 8.2 9.6 8.2C9.9 8.2 10.1 8.3 10.2 8.6L10.9 10.2C11 10.4 10.9 10.7 10.7 10.9L10.2 11.4C10.7 12.3 11.5 13.1 12.4 13.6L12.9 13.1C13.1 12.9 13.4 12.8 13.7 12.9L15.3 13.7C15.8 13.9 16.2 14.3 16.1 14.9Z" /></g>`,
      line: `<path d="M12 3.2C7.1 3.2 3.2 7.1 3.2 12C3.2 13.7 3.7 15.3 4.6 16.6L3.6 20.4L7.5 19.4C8.8 20.3 10.4 20.8 12 20.8C16.9 20.8 20.8 16.9 20.8 12C20.8 7.1 16.9 3.2 12 3.2Z" ${S} /><path d="M9.6 8.8C9.1 9.2 8.8 10 9.1 10.9C9.8 12.7 11.3 14.2 13.1 14.9C14 15.2 14.8 14.9 15.2 14.4" ${S} />`,
    },
  },
  {
    id: "telegram",
    name: "Telegram",
    category: "brands",
    isBrand: true,
    brandColor: "#26A5E4",
    tags: ["chat", "channel", "messaging", "social"],
    purpose: "Link to Telegram channel or bot",
    multiColor: { light: "#0284C7", dark: "#38BDF8" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="M12 2.4C6.7 2.4 2.4 6.7 2.4 12C2.4 17.3 6.7 21.6 12 21.6C17.3 21.6 21.6 17.3 21.6 12C21.6 6.7 17.3 2.4 12 2.4Z M16.9 8.2L15.1 16.6C15 17.2 14.6 17.4 14.1 17.1L11.4 15.1L10.1 16.3C10 16.5 9.8 16.6 9.5 16.6L9.7 13.9L14.7 9.4C14.9 9.2 14.6 9.1 14.3 9.3L8.2 13.2L5.5 12.3C4.9 12.1 4.9 11.7 5.6 11.4L16 7.4C16.5 7.2 17 7.5 16.9 8.2Z" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.22" /><path fill="currentColor" d="M16.9 8.2L15.1 16.6C15 17.2 14.6 17.4 14.1 17.1L11.4 15.1L10.1 16.3C10 16.5 9.8 16.6 9.5 16.6L9.7 13.9L14.7 9.4C14.9 9.2 14.6 9.1 14.3 9.3L8.2 13.2L5.5 12.3C4.9 12.1 4.9 11.7 5.6 11.4L16 7.4C16.5 7.2 17 7.5 16.9 8.2Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill="currentColor" d="M18.2 6.8L15.8 17.8C15.6 18.6 15.1 18.8 14.5 18.4L10.8 15.7L9 17.4C8.8 17.6 8.5 17.7 8.1 17.7L8.4 14L15 8C15.3 7.7 14.9 7.6 14.5 7.9L6.4 13L2.8 11.9C2 11.6 2 11.1 2.9 10.7L17 5.3C17.7 5.1 18.4 5.5 18.2 6.8Z" /></g>`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><path d="M16.2 8.8L14.4 16L11.2 13.6L9.4 15.2V12.6L16.2 8.8L6.8 11.9L9.4 12.6" ${S} />`,
    },
  },
  {
    id: "apple",
    name: "Apple",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["macos", "ios", "app store", "brand"],
    purpose: "Indicate macOS / iOS download or Sign in with Apple",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path fill="currentColor" d="${APPLE_BODY} ${APPLE_LEAF}" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.42" d="${APPLE_LEAF}" /><path fill="currentColor" d="${APPLE_BODY}" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.4) scale(0.6)"><path fill="currentColor" d="${APPLE_BODY} ${APPLE_LEAF}" /></g>`,
      line: `<path d="M16.1 12.6C16.1 10.8 17.5 9.8 17.8 9.6C16.9 8.4 15.5 8.1 14.8 8.1C13.6 8.1 12.5 8.8 11.9 8.8C11.2 8.8 10.3 8.1 9.1 8.1C7.6 8.1 6.3 9 5.6 10.3C4.2 12.8 5.2 16.6 6.7 18.6C7.4 19.6 8.3 20.6 9.4 20.6C10.5 20.6 10.9 19.9 12.2 19.9C13.5 19.9 13.9 20.6 15.1 20.6C16.2 20.6 17 19.7 17.7 18.7C18.4 17.6 18.8 16.6 18.9 16.2C18.1 15.8 16.1 14.8 16.1 12.6Z" ${S} /><path d="M12.1 6.6C12.2 5 13.3 3.7 14.8 3.6C14.7 5.2 13.6 6.5 12.1 6.6Z" ${S} />`,
    },
  },
  {
    id: "google",
    name: "Google",
    category: "brands",
    isBrand: true,
    brandColor: "#4285F4",
    brandPalette: {
      "--b1": "#4285F4",
      "--b2": "#34A853",
      "--b3": "#FBBC05",
      "--b4": "#EA4335",
      "--b-sec-op": "1",
    },
    tags: ["auth", "sso", "search", "sign in"],
    purpose: "Sign in with Google or link to Google services",
    multiColor: { light: "#4285F4", dark: "#60A5FA" },
    variants: {
      solid: `<g transform="translate(1.2 1.2) scale(0.9)">${GOOGLE_SEGMENTS("")}</g>`,
      hybrid: `<g transform="translate(1.2 1.2) scale(0.9)">${GOOGLE_SEGMENTS(' fill-opacity="var(--b-sec-op, 0.45)"')}</g>`,
      bulk: `<path fill="var(--b1, currentColor)" fill-opacity="0.14" d="${SQUIRCLE_CARD}" /><g transform="translate(5.04 5.04) scale(0.58)">${GOOGLE_SEGMENTS("")}</g>`,
      line: `<path d="M12 10.6H20.3C20.4 11.2 20.5 11.7 20.5 12.3C20.5 17 17.2 20.5 12 20.5C7.3 20.5 3.5 16.7 3.5 12C3.5 7.3 7.3 3.5 12 3.5C14.4 3.5 16.4 4.4 17.8 5.7L15.4 8.1C14.5 7.3 13.4 6.8 12 6.8C9.1 6.8 6.8 9.1 6.8 12C6.8 14.9 9.1 17.2 12 17.2C14.7 17.2 16.4 15.8 16.8 13.7H12V10.6Z" ${S} />`,
    },
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["hosting", "deploy", "nextjs", "triangle"],
    purpose: "Indicate Vercel deployment or hosting",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path fill="currentColor" d="M12 3.8L21.2 19.8H2.8L12 3.8Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.24" d="M12 3.8L21.2 19.8H2.8L12 3.8Z" /><path fill="currentColor" d="M12 9.4L16.4 17.1H7.6L12 9.4Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path fill="currentColor" d="M12 7.2L17.4 16.6H6.6L12 7.2Z" />`,
      line: `<path d="M12 4.4L20.4 19.2H3.6L12 4.4Z" ${S} />`,
    },
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "brands",
    isBrand: true,
    brandColor: "#635BFF",
    tags: ["payments", "billing", "checkout", "saas"],
    purpose: "Indicate Stripe billing or payment integration",
    multiColor: { light: "#635BFF", dark: "#A5B4FC" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${SQUIRCLE_CARD} M11.4 9.7C11.4 9 12 8.7 13 8.7C14.4 8.7 16.1 9.1 17.5 9.9V6.5C16 5.9 14.5 5.6 13 5.6C9.3 5.6 6.8 7.5 6.8 10.7C6.8 15.6 13.6 14.8 13.6 16.9C13.6 17.7 12.9 18 11.9 18C10.4 18 8.4 17.4 6.9 16.5V20C8.5 20.7 10.2 21 11.9 21C15.7 21 18.3 19.1 18.3 15.9C18.3 10.6 11.4 11.6 11.4 9.7Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="${SQUIRCLE_CARD}" /><path fill="currentColor" d="M11.6 10C11.6 9.4 12.1 9.1 12.9 9.1C14 9.1 15.4 9.5 16.5 10.1V7.3C15.3 6.8 14.1 6.6 12.9 6.6C9.9 6.6 7.9 8.2 7.9 10.8C7.9 14.8 13.4 14.1 13.4 15.8C13.4 16.5 12.8 16.8 12 16.8C10.8 16.8 9.2 16.3 8 15.6V18.4C9.3 19 10.6 19.2 12 19.2C15.1 19.2 17.2 17.6 17.2 15C17.2 10.7 11.6 11.5 11.6 10Z" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path fill="currentColor" d="M11.6 10C11.6 9.4 12.1 9.1 12.9 9.1C14 9.1 15.4 9.5 16.5 10.1V7.3C15.3 6.8 14.1 6.6 12.9 6.6C9.9 6.6 7.9 8.2 7.9 10.8C7.9 14.8 13.4 14.1 13.4 15.8C13.4 16.5 12.8 16.8 12 16.8C10.8 16.8 9.2 16.3 8 15.6V18.4C9.3 19 10.6 19.2 12 19.2C15.1 19.2 17.2 17.6 17.2 15C17.2 10.7 11.6 11.5 11.6 10Z" />`,
      line: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.6" ${S} /><path d="M15.4 8.6C14.3 7.8 12.8 7.5 11.6 7.6C9.9 7.8 8.8 8.8 8.8 10.2C8.8 12.6 15.2 12 15.2 14.5C15.2 16 13.9 17 12.1 17.1C10.6 17.2 9.3 16.8 8.4 16.1" ${S} />`,
    },
  },
  {
    id: "notion",
    name: "Notion",
    category: "brands",
    isBrand: true,
    brandColor: "#0F172A",
    tags: ["docs", "wiki", "notes", "workspace"],
    purpose: "Link to Notion docs or workspace",
    multiColor: { light: "#0F172A", dark: "#F8FAFC" },
    variants: {
      solid: `<path fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" d="${SQUIRCLE_CARD} M7.8 7.6H10.6L14.4 13.6V7.6H16.6V16.8H14L10 10.4V16.8H7.8V7.6Z" />`,
      hybrid: `<path fill="currentColor" fill-opacity="0.22" d="${SQUIRCLE_CARD}" /><path d="M8.4 16.8V7.8L15.6 16.8V7.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><path d="M8.6 16.6V8L15.4 16.6V8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />`,
      line: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.4" ${S} /><path d="M8.4 16.6V7.8L15.6 16.6V7.8" ${S} />`,
    },
  },
  {
    id: "linear",
    name: "Linear",
    category: "brands",
    isBrand: true,
    brandColor: "#5E6AD2",
    tags: ["issues", "tasks", "roadmap", "tracker"],
    purpose: "Link to Linear issue tracker or roadmap",
    multiColor: { light: "#5E6AD2", dark: "#818CF8" },
    variants: {
      solid: `<path fill="currentColor" d="M3.1 13.4C3.5 17 6.4 20 10 20.8L3.1 13.4Z M2.9 10.4L13.6 21.1C14.7 20.9 15.7 20.5 16.6 19.9L4.1 7.4C3.5 8.3 3.1 9.3 2.9 10.4Z M5.4 5.9L18.1 18.6C21.1 15.4 21.8 10.5 19.4 6.6C16.9 2.6 11.7 1.3 7.6 3.7C6.7 4.3 6 5 5.4 5.9Z" />`,
      hybrid: `<circle cx="12" cy="12" r="9.4" fill="currentColor" fill-opacity="0.22" /><path d="M5.4 15.4L8.6 18.6M4.8 11.6L12.4 19.2M6.2 8.2L15.8 17.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />`,
      bulk: `<path fill="currentColor" fill-opacity="0.16" d="${SQUIRCLE_CARD}" /><g transform="translate(4.8 4.8) scale(0.6)"><path fill="currentColor" d="M3.1 13.4C3.5 17 6.4 20 10 20.8L3.1 13.4Z M2.9 10.4L13.6 21.1C14.7 20.9 15.7 20.5 16.6 19.9L4.1 7.4C3.5 8.3 3.1 9.3 2.9 10.4Z M5.4 5.9L18.1 18.6C21.1 15.4 21.8 10.5 19.4 6.6C16.9 2.6 11.7 1.3 7.6 3.7C6.7 4.3 6 5 5.4 5.9Z" /></g>`,
      line: `<circle cx="12" cy="12" r="8.8" ${S} /><path d="M5.6 14.8L9.2 18.4M4.8 10.8L13.2 19.2M7.2 7.4L16.6 16.8" ${S} />`,
    },
  },
];

const LEGACY_CATEGORY_MAP: Partial<Record<string, IconCategory>> = {
  home: "interface",
  search: "interface",
  menu: "interface",
  grid: "interface",
  list: "interface",
  "more-horizontal": "interface",
  sidebar: "interface",
  command: "interface",
  filter: "interface",
  sliders: "interface",
  maximize: "interface",
  close: "actions",
  plus: "actions",
  minus: "actions",
  check: "actions",
  refresh: "actions",
  "chevron-right": "arrows",
  "chevron-down": "arrows",
  "arrow-right": "arrows",
  "arrow-up-right": "arrows",
  folder: "files",
  "file-text": "files",
  copy: "actions",
  trash: "actions",
  edit: "actions",
  link: "actions",
  paperclip: "actions",
  download: "actions",
  upload: "actions",
  image: "media",
  video: "media",
  music: "media",
  camera: "media",
  play: "media",
  pause: "media",
  volume: "media",
  user: "people",
  users: "people",
  settings: "interface",
  "check-circle": "actions",
  "alert-triangle": "security",
  info: "interface",
  "help-circle": "interface",
  sun: "weather-nature",
  moon: "weather-nature",
  flame: "weather-nature",
  globe: "maps-travel",
  "map-pin": "maps-travel",
  clock: "time",
  calendar: "time",
  bookmark: "files",
  tag: "commerce",
  heart: "health-science",
  star: "sports-games",
  sparkles: "actions",
  "shopping-bag": "commerce",
  "shopping-cart": "commerce",
  package: "commerce",
  "credit-card": "finance",
  wallet: "finance",
  "chart-bar": "finance",
  "trending-up": "finance",
  bolt: "weather-nature",
  rocket: "maps-travel",
  layers: "interface",
  code: "development",
  terminal: "development",
  database: "development",
  cloud: "development",
  cpu: "devices",
  "git-branch": "development",
};

export const BRAND_ICONS: IconDefinition[] = RAW_BRAND_ICONS.map((icon) =>
  upgradeLegacyIcon(icon, LEGACY_CATEGORY_MAP[icon.id] ?? "brands"),
);
