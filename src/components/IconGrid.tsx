import type { CSSProperties } from "react";
import type { ColorMode, IconDefinition, IconVariant } from "../types/icon";
import { PebbleGlyph } from "./PebbleGlyph";

export function resolveDisplayColor(
  icon: IconDefinition,
  colorMode: ColorMode,
  accentHex: string,
  darkMode: boolean,
): string {
  if (colorMode === "brand" && icon.brandColor) {
    if (darkMode && icon.brandColor.toLowerCase() === "#0f172a") return "#F8FAFC";
    if (darkMode && icon.brandColor.toLowerCase() === "#181717") return "#F0F6FC";
    return icon.brandColor;
  }
  if (colorMode === "accent") {
    return accentHex;
  }
  if (colorMode === "multi") {
    return darkMode ? icon.multiColor.dark : icon.multiColor.light;
  }
  return darkMode ? "#F8FAFC" : "#0F172A";
}

/**
 * Returns inline CSS custom properties enabling true multi-color brand marks
 * (Google, Figma, Slack, Instagram) when Brand or Multi color mode is active.
 */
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
    if (darkMode && value.toLowerCase() === "#0f172a") {
      vars[key] = "#F8FAFC";
    } else if (darkMode && value.toLowerCase() === "#181717") {
      vars[key] = "#F0F6FC";
    } else {
      vars[key] = value;
    }
  }
  return vars as CSSProperties;
}

interface IconGridProps {
  icons: IconDefinition[];
  variant: IconVariant;
  colorMode: ColorMode;
  accentHex: string;
  darkMode: boolean;
  size: number;
  showGrid: boolean;
  pinnedIds: Set<string>;
  onSelectIcon: (icon: IconDefinition, trigger: HTMLButtonElement) => void;
  onTogglePin: (iconId: string) => void;
  onClearFilters: () => void;
}

export function IconGrid({
  icons,
  variant,
  colorMode,
  accentHex,
  darkMode,
  size,
  showGrid,
  pinnedIds,
  onSelectIcon,
  onTogglePin,
  onClearFilters,
}: IconGridProps) {
  if (icons.length === 0) {
    return (
      <div
        className="rounded-md border border-dashed p-12 text-center space-y-2"
        style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--surface)" }}
      >
        <p className="text-sm font-semibold">No matching icons</p>
        <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
          Try a broader keyword or clear the active category filter.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-2 min-h-[36px] rounded border px-3 text-xs font-medium cursor-pointer"
          style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
        >
          Reset filters
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-7 gap-2.5">
      {icons.map((icon) => {
        const iconColor = resolveDisplayColor(icon, colorMode, accentHex, darkMode);
        const isPinned = pinnedIds.has(icon.id);
        return (
          <div key={icon.id} className="group relative">
            <button
              type="button"
              onClick={(e) => onSelectIcon(icon, e.currentTarget)}
              className="icon-card w-full flex flex-col items-center justify-center gap-2.5 rounded-md border px-3 pt-6 pb-3 min-h-[106px] transition-colors cursor-pointer"
              style={{
                borderColor: isPinned ? "var(--accent)" : "var(--line)",
                backgroundColor: "var(--surface)",
              }}
              aria-label={`Inspect ${icon.name} icon`}
            >
              <span
                className={`pebble-svg inline-flex items-center justify-center ${showGrid ? "grid-overlay-24" : ""}`}
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  color: iconColor,
                  ...resolveIconVars(icon, colorMode, darkMode),
                }}
              >
                <PebbleGlyph markup={icon.variants[variant]} />
              </span>
              <span
                className="font-mono text-xs truncate max-w-full"
                style={{ color: "var(--ink-secondary)" }}
              >
                {icon.name}
              </span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(icon.id);
              }}
              aria-pressed={isPinned}
              title={isPinned ? "Unpin from UI Stress Tester" : "Pin to UI Stress Tester"}
              className={`absolute top-1.5 right-1.5 rounded border px-1.5 py-0.5 font-mono text-xs transition-opacity cursor-pointer ${isPinned ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"}`}
              style={{
                borderColor: isPinned ? "var(--accent)" : "var(--line)",
                backgroundColor: isPinned ? "var(--accent)" : "var(--surface)",
                color: isPinned ? "var(--accent-ink)" : "var(--ink-muted)",
              }}
            >
              {isPinned ? "Pinned" : "Pin"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
