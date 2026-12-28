import { memo, type CSSProperties } from "react";
import type { ColorMode, IconDefinition, IconVariant } from "../types/icon";
import { PebbleGlyph } from "./PebbleGlyph";

export function resolveDisplayColor(
  icon: IconDefinition,
  colorMode: ColorMode,
  accentHex: string,
  darkMode: boolean,
): string {
  if (colorMode === "brand" && icon.brandColor) {
    if (darkMode && icon.brandColor.toLowerCase() === "#0f172a") return "#F2F2EF";
    if (darkMode && icon.brandColor.toLowerCase() === "#181717") return "#F2F2EF";
    return icon.brandColor;
  }
  if (colorMode === "accent") {
    return accentHex;
  }
  if (colorMode === "multi") {
    return darkMode ? icon.multiColor.dark : icon.multiColor.light;
  }
  return darkMode ? "#F2F2EF" : "#0B0B0B";
}

export function resolveIconVars(
  icon: IconDefinition,
  colorMode: ColorMode,
  darkMode: boolean,
  forceBrand = false,
): CSSProperties {
  if (!icon.brandPalette) return {};
  if (colorMode !== "brand" && colorMode !== "multi" && !forceBrand) return {};
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(icon.brandPalette)) {
    if (darkMode && (value.toLowerCase() === "#0f172a" || value.toLowerCase() === "#181717")) {
      vars[key] = "#F2F2EF";
    } else {
      vars[key] = value;
    }
  }
  return vars as CSSProperties;
}

interface IconGridProps {
  icons: IconDefinition[];
  variant: IconVariant;
  darkMode: boolean;
  searchQuery: string;
  onSelectIcon: (icon: IconDefinition, trigger: HTMLButtonElement) => void;
  onClearFilters: () => void;
}

export const IconGrid = memo(function IconGrid({
  icons,
  variant,
  darkMode,
  searchQuery,
  onSelectIcon,
  onClearFilters,
}: IconGridProps) {
  if (icons.length === 0) {
    return (
      <div className="py-20 text-center space-y-3">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-[16px]"
          style={{ backgroundColor: "var(--card)", color: "var(--muted)" }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5L20.5 20.5" />
          </svg>
        </div>
        <p className="text-[16px] font-semibold">
          {searchQuery ? `No icons match "${searchQuery}"` : "No icons in this category"}
        </p>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Try a simpler word, like "clock", "mail", or "arrow".
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="pill pill-soft mt-2 h-10 px-4"
        >
          Clear search
        </button>
      </div>
    );
  }

  const isColour = variant === "colour";
  const defaultInk = darkMode ? "#F2F2EF" : "#0B0B0B";

  return (
    <div
      className="icon-grid mt-2.5"
      role="list"
      style={{ color: isColour ? defaultInk : `var(--pebble-icon-color, ${defaultInk})` }}
    >
      {icons.map((icon) => {
        const needsOverride = icon.isBrand && isColour && Boolean(icon.brandPalette);
        return (
          <button
            key={icon.id}
            type="button"
            role="listitem"
            onClick={(e) => onSelectIcon(icon, e.currentTarget)}
            className="cell"
            aria-label={`Inspect ${icon.name} icon`}
          >
            <span
              className="pebble-svg inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center"
              style={needsOverride ? resolveIconVars(icon, "brand", darkMode) : undefined}
            >
              <PebbleGlyph markup={icon.variants[variant]} />
            </span>
            <span className="cell-label">{icon.id}</span>
          </button>
        );
      })}
    </div>
  );
});
