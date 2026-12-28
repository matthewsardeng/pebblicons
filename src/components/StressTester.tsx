import { useState } from "react";
import type { ColorMode, IconDefinition, IconVariant } from "../types/icon";
import { resolveDisplayColor, resolveIconVars } from "./IconGrid";
import { PebbleGlyph } from "./PebbleGlyph";

interface StressTesterProps {
  icons: IconDefinition[];
  pinnedIds: Set<string>;
  variant: IconVariant;
  colorMode: ColorMode;
  accentHex: string;
  onVariantChange: (v: IconVariant) => void;
  onTogglePin: (id: string) => void;
  onSelectIcon: (icon: IconDefinition) => void;
}

function ShellPreview({
  theme,
  icons,
  pinnedIcons,
  variant,
  colorMode,
  accentHex,
  previewSize,
  onSelectIcon,
}: {
  theme: "light" | "dark";
  icons: IconDefinition[];
  pinnedIcons: IconDefinition[];
  variant: IconVariant;
  colorMode: ColorMode;
  accentHex: string;
  previewSize: 16 | 18 | 20;
  onSelectIcon: (icon: IconDefinition) => void;
}) {
  const isDark = theme === "dark";
  const bg = isDark ? "#0D1117" : "#FFFFFF";
  const subtle = isDark ? "#141B23" : "#F7F8FA";
  const border = isDark ? "#263241" : "#E2E8F0";
  const ink = isDark ? "#F8FAFC" : "#0F172A";
  const muted = isDark ? "#94A3B8" : "#64748B";

  const byId = (id: string) => icons.find((i) => i.id === id) ?? icons[0];
  const colorOf = (icon: IconDefinition) =>
    resolveDisplayColor(icon, colorMode, accentHex, isDark);

  const navIds = ["home", "folder", "mail", "shield", "lock", "settings"];
  const socialIds = ["github", "x", "linkedin", "youtube", "discord", "figma"];

  const renderGlyph = (id: string, px: number = previewSize) => {
    const icon = byId(id);
    return (
      <span
        className="pebble-svg inline-flex shrink-0"
        style={{
          width: `${px}px`,
          height: `${px}px`,
          color: colorOf(icon),
          ...resolveIconVars(icon, colorMode, isDark),
        }}
      >
        <PebbleGlyph markup={icon.variants[variant]} />
      </span>
    );
  };

  return (
    <div
      className="rounded-md border overflow-hidden"
      style={{ backgroundColor: bg, borderColor: border, color: ink }}
    >
      {/* Top Navbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{ borderColor: border, backgroundColor: subtle }}
      >
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-sm inline-block" style={{ backgroundColor: accentHex }} />
          <span className="text-sm font-bold tracking-tight">Northwind App</span>
          <span className="font-mono text-xs pl-2 border-l" style={{ borderColor: border, color: muted }}>
            {isDark ? "Dark" : "Light"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-2 rounded border px-2.5 py-1.5 text-xs min-w-[140px]"
            style={{ borderColor: border, backgroundColor: bg, color: muted }}
          >
            {renderGlyph("search", Math.min(previewSize, 16))}
            <span>Search...</span>
          </div>
          <button
            type="button"
            onClick={() => onSelectIcon(byId("bell"))}
            className="rounded border px-2 py-1.5 inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer"
            style={{ borderColor: border, backgroundColor: bg, color: ink }}
          >
            {renderGlyph("bell", previewSize)}
            <span className="tabular-nums">4</span>
          </button>
        </div>
      </div>

      {/* Body: Sidebar + Content */}
      <div className="grid grid-cols-1 sm:grid-cols-[164px_1fr]">
        <div className="border-b sm:border-b-0 sm:border-r p-2.5 space-y-1" style={{ borderColor: border, backgroundColor: subtle }}>
          {navIds.map((id, idx) => {
            const icon = byId(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectIcon(icon)}
                className="w-full flex items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: idx === 0 ? (isDark ? "#1F2A37" : "#E2E8F0") : "transparent",
                  color: ink,
                }}
              >
                {renderGlyph(id, previewSize)}
                <span>{icon.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 space-y-4">
          {/* Buttons & Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectIcon(byId("plus"))}
              className="rounded px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: accentHex, color: "#FFFFFF" }}
            >
              <span
                className="pebble-svg inline-flex"
                style={{ width: `${Math.min(previewSize, 18)}px`, height: `${Math.min(previewSize, 18)}px`, color: "#FFFFFF" }}
              >
                <PebbleGlyph markup={byId("plus").variants[variant]} />
              </span>
              <span>New project</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectIcon(byId("download"))}
              className="rounded border px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: border, color: ink }}
            >
              {renderGlyph("download", previewSize)}
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectIcon(byId("filter"))}
              className="rounded border px-3 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: border, color: ink }}
            >
              {renderGlyph("filter", previewSize)}
              <span>Filter</span>
            </button>
          </div>

          {/* Alert Banners */}
          <div className="grid grid-cols-1 gap-2">
            <div
              className="flex items-center gap-2.5 rounded border px-3 py-2 text-xs"
              style={{ borderColor: border, backgroundColor: subtle }}
            >
              {renderGlyph("check-circle", previewSize)}
              <span>All 4 style variants passed optical contrast checks.</span>
            </div>
            <div
              className="flex items-center gap-2.5 rounded border px-3 py-2 text-xs"
              style={{ borderColor: border, backgroundColor: subtle }}
            >
              {renderGlyph("alert-triangle", previewSize)}
              <span>Review 16px rendering for thin stroke icons before shipping.</span>
            </div>
          </div>

          {/* Pinned Icons Strip */}
          {pinnedIcons.length > 0 && (
            <div className="border-t pt-3 space-y-2" style={{ borderColor: border }}>
              <span className="font-mono text-xs uppercase tracking-wider block" style={{ color: muted }}>
                Pinned test icons ({pinnedIcons.length} at {previewSize}px)
              </span>
              <div className="flex flex-wrap gap-2">
                {pinnedIcons.map((icon) => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => onSelectIcon(icon)}
                    className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs cursor-pointer"
                    style={{ borderColor: border, color: ink }}
                  >
                    <span
                      className="pebble-svg inline-flex"
                      style={{
                        width: `${previewSize}px`,
                        height: `${previewSize}px`,
                        color: colorOf(icon),
                        ...resolveIconVars(icon, colorMode, isDark),
                      }}
                    >
                      <PebbleGlyph markup={icon.variants[variant]} />
                    </span>
                    <span>{icon.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer with Socials & Brands */}
          <div
            className="border-t pt-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ borderColor: border, color: muted }}
          >
            <span className="font-mono">Footer social bar ({previewSize}px)</span>
            <div className="flex items-center gap-3">
              {socialIds.map((id) => {
                const icon = byId(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectIcon(icon)}
                    title={icon.name}
                    className="cursor-pointer hover:opacity-80"
                  >
                    {renderGlyph(id, previewSize)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StressTester({
  icons,
  pinnedIds,
  variant,
  colorMode,
  accentHex,
  onVariantChange,
  onTogglePin,
  onSelectIcon,
}: StressTesterProps) {
  const [previewSize, setPreviewSize] = useState<16 | 18 | 20>(18);
  const [dropIconId, setDropIconId] = useState("rocket");
  const [cliCopied, setCliCopied] = useState(false);

  const pinnedIcons = icons.filter((i) => pinnedIds.has(i.id));
  const pinnedList = pinnedIcons.map((i) => i.id).join(" ") || "home search bell shield";
  const cliCmd = `npx pebblicons add ${pinnedList} --variant ${variant} --format tsx`;

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCmd);
      setCliCopied(true);
      setTimeout(() => setCliCopied(false), 1400);
    } catch {
      setCliCopied(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1440px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--line)" }}>
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
            Real Context QA / Simultaneous Light &amp; Dark
          </p>
          <h1 className="text-xl font-bold tracking-tight">UI Stress Tester</h1>
          <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
            Test navbar, sidebar, button, banner, and social footer legibility at 16px, 18px, and 20px before exporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Size Switcher: 16 / 18 / 20 */}
          <div className="flex items-center gap-1" role="group" aria-label="Stress tester icon size">
            <span className="font-mono text-xs mr-1" style={{ color: "var(--ink-muted)" }}>Size</span>
            {([16, 18, 20] as const).map((px) => {
              const active = previewSize === px;
              return (
                <button
                  key={px}
                  type="button"
                  onClick={() => setPreviewSize(px)}
                  aria-pressed={active}
                  className="min-h-[34px] rounded border px-2.5 font-mono text-xs tabular-nums cursor-pointer"
                  style={{
                    borderColor: active ? "var(--accent)" : "var(--line)",
                    backgroundColor: active ? "var(--accent)" : "var(--surface)",
                    color: active ? "var(--accent-ink)" : "var(--ink-secondary)",
                  }}
                >
                  {px}px
                </button>
              );
            })}
          </div>

          {/* Style Switcher */}
          <div className="flex items-center gap-1" role="group" aria-label="Stress tester style switcher">
            {(["solid", "hybrid", "bulk", "line"] as const).map((v) => {
              const active = variant === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => onVariantChange(v)}
                  className="min-h-[34px] rounded border px-3 font-mono text-xs capitalize cursor-pointer"
                  style={{
                    borderColor: active ? "var(--ink)" : "var(--line)",
                    backgroundColor: active ? "var(--ink)" : "var(--surface)",
                    color: active ? "var(--bg)" : "var(--ink-secondary)",
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Icon Dropper + CLI Copy Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5"
        style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-subtle)" }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="stress-drop-select" className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
            Drop icon:
          </label>
          <select
            id="stress-drop-select"
            value={dropIconId}
            onChange={(e) => setDropIconId(e.target.value)}
            className="min-h-[34px] rounded border px-2.5 text-xs font-mono"
            style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            {icons.map((ic) => (
              <option key={ic.id} value={ic.id}>
                {ic.name} ({ic.id})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onTogglePin(dropIconId)}
            className="min-h-[34px] rounded border px-3 text-xs font-medium cursor-pointer"
            style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--surface)", color: "var(--ink)" }}
          >
            {pinnedIds.has(dropIconId) ? "Unpin" : "Pin to Sandbox"}
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyCli}
          className="min-h-[34px] rounded px-3.5 text-xs font-mono font-medium cursor-pointer"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
          title={cliCmd}
        >
          {cliCopied ? "Copied CLI command" : "Copy CLI for pinned"}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ShellPreview
          theme="light"
          icons={icons}
          pinnedIcons={pinnedIcons}
          variant={variant}
          colorMode={colorMode}
          accentHex={accentHex}
          previewSize={previewSize}
          onSelectIcon={onSelectIcon}
        />
        <ShellPreview
          theme="dark"
          icons={icons}
          pinnedIcons={pinnedIcons}
          variant={variant}
          colorMode={colorMode}
          accentHex={accentHex}
          previewSize={previewSize}
          onSelectIcon={onSelectIcon}
        />
      </div>
    </div>
  );
}
