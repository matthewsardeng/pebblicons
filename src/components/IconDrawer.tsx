import { useEffect, useState } from "react";
import { ICON_VARIANTS, type ColorMode, type IconDefinition, type IconVariant } from "../types/icon";
import {
  buildCliCommand,
  buildCssToken,
  buildFullSvg,
  buildReactTsx,
  buildVueSfc,
  renderSvgToPngBlob,
} from "../lib/exporters";
import { lintIconDefinition } from "../lib/optical-linter";
import { resolveDisplayColor, resolveIconVars } from "./IconGrid";
import { PebbleGlyph } from "./PebbleGlyph";

type ExportTab = "svg" | "tsx" | "vue" | "css" | "cli";

interface IconDrawerProps {
  icon: IconDefinition | null;
  activeVariant: IconVariant;
  onVariantChange: (v: IconVariant) => void;
  colorMode: ColorMode;
  accentHex: string;
  darkMode: boolean;
  strokeWidth: number;
  showGrid: boolean;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onDeleteCustom: (id: string) => void;
  localWriteEnabled: boolean;
  onClose: () => void;
}

export function IconDrawer({
  icon,
  activeVariant,
  onVariantChange,
  colorMode,
  accentHex,
  darkMode,
  strokeWidth,
  showGrid,
  isPinned,
  onTogglePin,
  onDeleteCustom,
  localWriteEnabled,
  onClose,
}: IconDrawerProps) {
  const [exportTab, setExportTab] = useState<ExportTab>("svg");
  const [includeAllVariants, setIncludeAllVariants] = useState(true);
  const [pngSize, setPngSize] = useState(256);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!icon) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [icon, onClose]);

  if (!icon) return null;

  const lint = lintIconDefinition(icon);
  const activeColorLight = resolveDisplayColor(icon, colorMode, accentHex, false);
  const activeColorDark = resolveDisplayColor(icon, colorMode, accentHex, true);
  const exportColor =
    colorMode === "brand" && icon.brandColor
      ? icon.brandColor
      : colorMode === "accent"
        ? accentHex
        : "currentColor";

  const activePalette =
    (colorMode === "brand" || colorMode === "multi") && icon.brandPalette
      ? icon.brandPalette
      : undefined;

  const code =
    exportTab === "svg"
      ? buildFullSvg(icon, activeVariant, {
          size: 24,
          strokeWidth,
          color: exportColor,
          brandPalette: activePalette,
        })
      : exportTab === "tsx"
        ? buildReactTsx(icon, includeAllVariants ? "all" : activeVariant, { strokeWidth })
        : exportTab === "vue"
          ? buildVueSfc(icon, includeAllVariants ? "all" : activeVariant, { strokeWidth })
          : exportTab === "css"
            ? buildCssToken(icon, activeVariant, { size: 24, strokeWidth })
            : buildCliCommand(icon.id, includeAllVariants ? "all" : activeVariant);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSvg = () => {
    const svg = buildFullSvg(icon, activeVariant, {
      size: 24,
      strokeWidth,
      color: exportColor === "currentColor" ? activeColorLight : exportColor,
      brandPalette: activePalette,
    });
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${icon.id}-${activeVariant}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = async () => {
    const svg = buildFullSvg(icon, activeVariant, {
      size: pngSize,
      strokeWidth,
      color: exportColor === "currentColor" ? (darkMode ? activeColorDark : activeColorLight) : exportColor,
      brandPalette: activePalette,
    });
    const blob = await renderSvgToPngBlob(svg, pngSize);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${icon.id}-${activeVariant}-${pngSize}px.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="w-full max-w-xl h-full overflow-y-auto border-l p-5 sm:p-6 space-y-5 shadow-2xl"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--line)" }}>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
              <span>{icon.category}</span>
              <span>/</span>
              <span>{icon.id}</span>
              {icon.isBrand && <span>/ brand</span>}
              {icon.isCustom && <span>/ custom</span>}
            </div>
            <h2 id="drawer-title" className="text-xl font-bold tracking-tight">{icon.name}</h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>{icon.purpose}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[44px] rounded border font-mono text-xs cursor-pointer"
            style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
            aria-label="Close inspector"
          >
            Esc
          </button>
        </div>

        {/* All 4 Styles on Light & Dark */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              4-Style Family (Light &amp; Dark)
            </span>
            <span className="font-mono text-xs tabular-nums" style={{ color: lint.passed ? "#0B7A6E" : "#DC2626" }}>
              QA Score {lint.score}/100
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ICON_VARIANTS.map((v) => {
              const selected = activeVariant === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onVariantChange(v.id)}
                  className="rounded-md border overflow-hidden cursor-pointer transition-colors"
                  style={{ borderColor: selected ? "var(--accent)" : "var(--line)" }}
                >
                  <div className="grid grid-cols-2">
                    <div className="flex items-center justify-center p-3" style={{ backgroundColor: "#FFFFFF", color: activeColorLight, ...resolveIconVars(icon, colorMode, false) }}>
                      <span className={`pebble-svg inline-flex h-8 w-8 ${showGrid ? "grid-overlay-24" : ""}`}>
                        <PebbleGlyph markup={icon.variants[v.id]} />
                      </span>
                    </div>
                    <div className="flex items-center justify-center p-3" style={{ backgroundColor: "#0D1117", color: activeColorDark, ...resolveIconVars(icon, colorMode, true) }}>
                      <span className={`pebble-svg inline-flex h-8 w-8 ${showGrid ? "grid-overlay-24" : ""}`}>
                        <PebbleGlyph markup={icon.variants[v.id]} />
                      </span>
                    </div>
                  </div>
                  <div
                    className="py-1.5 text-center font-mono text-xs border-t"
                    style={{
                      borderColor: "var(--line)",
                      backgroundColor: selected ? "var(--ink)" : "var(--surface-subtle)",
                      color: selected ? "var(--bg)" : "var(--ink-secondary)",
                    }}
                  >
                    {v.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scale Check */}
        <div className="space-y-2 border-t pt-4" style={{ borderColor: "var(--line)" }}>
          <span className="font-mono text-xs uppercase tracking-wider block" style={{ color: "var(--ink-muted)" }}>
            Optical Scale Check ({activeVariant})
          </span>
          <div
            className="grid grid-cols-4 gap-2 rounded-md border p-3"
            style={{
              borderColor: "var(--line)",
              backgroundColor: darkMode ? "#0D1117" : "#FFFFFF",
              color: darkMode ? activeColorDark : activeColorLight,
              ...resolveIconVars(icon, colorMode, darkMode),
            }}
          >
            {[64, 32, 24, 16].map((px) => (
              <div key={px} className="flex flex-col items-center justify-between gap-2 min-h-[88px]">
                <div className="flex-1 flex items-center justify-center">
                  <span
                    className={`pebble-svg inline-flex ${showGrid ? "grid-overlay-24" : ""}`}
                    style={{ width: `${px}px`, height: `${px}px` }}
                  >
                    <PebbleGlyph markup={icon.variants[activeVariant]} />
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums" style={{ color: darkMode ? "#94A3B8" : "#64748B" }}>
                  {px}px
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions Row */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTogglePin(icon.id)}
            className="min-h-[36px] rounded border px-3 text-xs font-medium cursor-pointer"
            style={{
              borderColor: isPinned ? "var(--accent)" : "var(--line-strong)",
              backgroundColor: isPinned ? "var(--accent)" : "transparent",
              color: isPinned ? "var(--accent-ink)" : "var(--ink)",
            }}
          >
            {isPinned ? "Pinned in Stress Tester" : "Pin to Stress Tester"}
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="min-h-[36px] rounded border px-3 text-xs font-medium cursor-pointer"
            style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          >
            Download SVG
          </button>
          <div className="inline-flex items-center gap-1">
            <select
              value={pngSize}
              onChange={(e) => setPngSize(Number(e.target.value))}
              aria-label="PNG export size"
              className="min-h-[36px] rounded border px-2 text-xs font-mono"
              style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
            >
              <option value={64}>64px</option>
              <option value={128}>128px</option>
              <option value={256}>256px</option>
              <option value={512}>512px</option>
            </select>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-[36px] rounded border px-3 text-xs font-medium cursor-pointer"
              style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
            >
              PNG
            </button>
          </div>
          {icon.isCustom && localWriteEnabled && (
            <button
              type="button"
              onClick={() => onDeleteCustom(icon.id)}
              className="min-h-[36px] rounded border px-3 text-xs font-medium cursor-pointer ml-auto"
              style={{ borderColor: "#DC2626", color: "#DC2626" }}
            >
              Delete
            </button>
          )}
        </div>

        {/* Export Tabs */}
        <div className="space-y-2.5 border-t pt-4" style={{ borderColor: "var(--line)" }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="tablist" aria-label="Code export format">
              {(["svg", "tsx", "vue", "css", "cli"] as const).map((tab) => {
                const active = exportTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setExportTab(tab)}
                    className="min-h-[32px] rounded px-2.5 font-mono text-xs uppercase cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "transparent",
                      color: active ? "var(--bg)" : "var(--ink-secondary)",
                    }}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {exportTab !== "svg" && exportTab !== "css" && (
              <label className="inline-flex items-center gap-1.5 font-mono text-xs cursor-pointer" style={{ color: "var(--ink-secondary)" }}>
                <input
                  type="checkbox"
                  checked={includeAllVariants}
                  onChange={(e) => setIncludeAllVariants(e.target.checked)}
                  className="accent-[#0b7a6e]"
                />
                All 4 variants
              </label>
            )}
          </div>

          <div className="relative">
            <pre
              className="rounded-md border p-3.5 text-xs font-mono overflow-x-auto max-h-64 leading-relaxed select-text"
              style={{
                backgroundColor: "var(--bg)",
                borderColor: "var(--line)",
                color: "var(--ink)",
              }}
            >
              <code>{code}</code>
            </pre>
            <button
              type="button"
              onClick={handleCopy}
              className="mt-2 min-h-[36px] rounded px-4 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
            >
              {copied ? "Copied to clipboard" : `Copy ${exportTab.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
