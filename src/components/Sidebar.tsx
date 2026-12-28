import type { RefObject } from "react";
import {
  CATEGORY_META,
  ICON_VARIANTS,
  type ColorMode,
  type IconCategory,
  type IconDefinition,
  type IconVariant,
} from "../types/icon";
import { PebbleGlyph } from "./PebbleGlyph";

const ACCENT_SWATCHES = [
  { label: "Teal", hex: "#0B7A6E" },
  { label: "Cobalt", hex: "#2563EB" },
  { label: "Indigo", hex: "#4F46E5" },
  { label: "Amber", hex: "#D97706" },
  { label: "Rose", hex: "#E11D48" },
  { label: "Slate", hex: "#475569" },
];

interface SidebarProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  variant: IconVariant;
  onVariantChange: (v: IconVariant) => void;
  colorMode: ColorMode;
  onColorModeChange: (m: ColorMode) => void;
  accentHex: string;
  onAccentHexChange: (hex: string) => void;
  size: number;
  onSizeChange: (s: number) => void;
  strokeWidth: number;
  onStrokeWidthChange: (w: number) => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  activeCategory: IconCategory | "all";
  onCategoryChange: (cat: IconCategory | "all") => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
  homeIcon: IconDefinition;
  searchIcon: IconDefinition;
}

export function Sidebar({
  search,
  onSearchChange,
  searchInputRef,
  variant,
  onVariantChange,
  colorMode,
  onColorModeChange,
  accentHex,
  onAccentHexChange,
  size,
  onSizeChange,
  strokeWidth,
  onStrokeWidthChange,
  showGrid,
  onToggleGrid,
  activeCategory,
  onCategoryChange,
  categoryCounts,
  totalCount,
  homeIcon,
  searchIcon,
}: SidebarProps) {
  return (
    <aside
      className="w-full lg:w-[272px] shrink-0 border-b lg:border-b-0 lg:border-r p-4 space-y-5"
      style={{
        borderColor: "var(--line)",
        backgroundColor: "var(--surface-subtle)",
      }}
      aria-label="Catalog filters and style controls"
    >
      {/* Search */}
      <div className="space-y-1.5">
        <label htmlFor="icon-search" className="font-mono text-xs uppercase tracking-wider block" style={{ color: "var(--ink-muted)" }}>
          Find an icon
        </label>
        <div
          className="flex items-center gap-2 rounded border px-2.5 min-h-[40px]"
          style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--surface)" }}
        >
          <span className="pebble-svg inline-flex h-4 w-4 shrink-0" style={{ color: "var(--ink-muted)" }}>
            <PebbleGlyph markup={searchIcon.variants.line} />
          </span>
          <input
            ref={searchInputRef}
            id="icon-search"
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Name, tag, or /"
            className="w-full bg-transparent text-xs outline-none"
            style={{ color: "var(--ink)" }}
          />
        </div>
      </div>

      {/* 4-Style Switcher */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Style
          </span>
          <span className="font-mono text-xs capitalize" style={{ color: "var(--ink)" }}>
            {variant}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Icon style variant">
          {ICON_VARIANTS.map((v) => {
            const active = variant === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onVariantChange(v.id)}
                aria-pressed={active}
                title={v.shortDesc}
                className="flex flex-col items-center justify-center gap-1 rounded border py-2 px-1 transition-colors cursor-pointer min-h-[54px]"
                style={{
                  borderColor: active ? "var(--ink)" : "var(--line)",
                  backgroundColor: active ? "var(--surface)" : "transparent",
                  color: active ? "var(--ink)" : "var(--ink-muted)",
                }}
              >
                <span className="pebble-svg inline-flex h-5 w-5">
                  <PebbleGlyph markup={homeIcon.variants[v.id]} />
                </span>
                <span className="font-mono text-xs leading-none">{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Mode */}
      <div className="space-y-2">
        <span className="font-mono text-xs uppercase tracking-wider block" style={{ color: "var(--ink-muted)" }}>
          Color
        </span>
        <div className="grid grid-cols-4 gap-1" role="group" aria-label="Icon color mode">
          {(["mono", "accent", "multi", "brand"] as const).map((mode) => {
            const active = colorMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onColorModeChange(mode)}
                aria-pressed={active}
                className="min-h-[32px] rounded border text-xs font-mono capitalize transition-colors cursor-pointer"
                style={{
                  borderColor: active ? "var(--ink)" : "var(--line)",
                  backgroundColor: active ? "var(--ink)" : "var(--surface)",
                  color: active ? "var(--bg)" : "var(--ink-secondary)",
                }}
              >
                {mode}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {ACCENT_SWATCHES.map((swatch) => {
            const selected =
              colorMode === "accent" &&
              accentHex.toUpperCase() === swatch.hex.toUpperCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => {
                  onAccentHexChange(swatch.hex);
                  onColorModeChange("accent");
                }}
                aria-label={`Use ${swatch.label} accent`}
                title={swatch.label}
                className="h-6 w-6 rounded-sm border transition-transform cursor-pointer"
                style={{
                  backgroundColor: swatch.hex,
                  borderColor: selected ? "var(--ink)" : "rgba(0,0,0,0.18)",
                  transform: selected ? "scale(1.1)" : "none",
                }}
              />
            );
          })}
          <input
            type="color"
            value={accentHex}
            onChange={(e) => {
              onAccentHexChange(e.target.value.toUpperCase());
              onColorModeChange("accent");
            }}
            aria-label="Custom accent color"
            className="swatch-picker h-6 w-6"
          />
          <span className="font-mono text-xs tabular-nums" style={{ color: "var(--ink-muted)" }}>
            {colorMode === "accent" ? accentHex.toUpperCase() : colorMode.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Size, Weight, Grid */}
      <div className="space-y-3 border-t pt-4" style={{ borderColor: "var(--line)" }}>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <label htmlFor="size-slider" style={{ color: "var(--ink-muted)" }}>Size</label>
            <span className="tabular-nums">{size}px</span>
          </div>
          <input
            id="size-slider"
            type="range"
            min={16}
            max={64}
            step={4}
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            className="w-full accent-[#0b7a6e] cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono text-xs">
            <label htmlFor="stroke-slider" style={{ color: "var(--ink-muted)" }}>
              Line weight
            </label>
            <span className="tabular-nums">{strokeWidth.toFixed(2)}px</span>
          </div>
          <input
            id="stroke-slider"
            type="range"
            min={1.25}
            max={2.25}
            step={0.125}
            value={strokeWidth}
            onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
            className="w-full accent-[#0b7a6e] cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={onToggleGrid}
          aria-pressed={showGrid}
          className="w-full min-h-[34px] rounded border text-xs font-mono transition-colors cursor-pointer"
          style={{
            borderColor: showGrid ? "var(--accent)" : "var(--line)",
            backgroundColor: showGrid ? "var(--surface)" : "transparent",
            color: showGrid ? "var(--accent)" : "var(--ink-secondary)",
          }}
        >
          24x24 Grid overlay: {showGrid ? "On" : "Off"}
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-1 border-t pt-4" style={{ borderColor: "var(--line)" }}>
        <span className="font-mono text-xs uppercase tracking-wider block mb-2" style={{ color: "var(--ink-muted)" }}>
          Categories
        </span>
        <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className="flex items-center justify-between gap-2 rounded px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer min-h-[34px]"
            style={{
              backgroundColor: activeCategory === "all" ? "var(--surface)" : "transparent",
              color: activeCategory === "all" ? "var(--ink)" : "var(--ink-secondary)",
              border: activeCategory === "all" ? "1px solid var(--line)" : "1px solid transparent",
            }}
          >
            <span>All icons</span>
            <span className="font-mono text-xs tabular-nums" style={{ color: "var(--ink-muted)" }}>
              {totalCount}
            </span>
          </button>
          {CATEGORY_META.map((cat) => {
            const count = categoryCounts[cat.id] ?? 0;
            if (cat.id === "custom" && count === 0) return null;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className="flex items-center justify-between gap-2 rounded px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer min-h-[34px]"
                style={{
                  backgroundColor: active ? "var(--surface)" : "transparent",
                  color: active ? "var(--ink)" : "var(--ink-secondary)",
                  border: active ? "1px solid var(--line)" : "1px solid transparent",
                }}
              >
                <span>{cat.label}</span>
                <span className="font-mono text-xs tabular-nums" style={{ color: "var(--ink-muted)" }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
