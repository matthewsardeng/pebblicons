import type { IconDefinition } from "../types/icon";
import type { SoundPreset } from "../lib/sound-engine";
import { PebbleGlyph } from "./PebbleGlyph";

export type AppView = "catalog" | "stress-tester";

interface CatalogHeaderProps {
  view: AppView;
  onViewChange: (view: AppView) => void;
  totalIcons: number;
  darkMode: boolean;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  soundPreset: SoundPreset;
  onSoundPresetChange: (preset: SoundPreset) => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
  onOpenCreate: () => void;
  logoIcon: IconDefinition;
  sunIcon: IconDefinition;
  moonIcon: IconDefinition;
  volumeIcon: IconDefinition;
  plusIcon: IconDefinition;
  pinnedCount: number;
}

export function CatalogHeader({
  view,
  onViewChange,
  totalIcons,
  darkMode,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  soundPreset,
  onSoundPresetChange,
  motionEnabled,
  onToggleMotion,
  onOpenCreate,
  logoIcon,
  sunIcon,
  moonIcon,
  volumeIcon,
  plusIcon,
  pinnedCount,
}: CatalogHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-sm"
      style={{
        backgroundColor: "color-mix(in srgb, var(--surface) 94%, transparent)",
        borderColor: "var(--line)",
      }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand + Primary Tabs */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5 pr-4 border-r" style={{ borderColor: "var(--line)" }}>
            <span className="pebble-svg inline-flex h-6 w-6 shrink-0" style={{ color: "var(--accent)" }}>
              <PebbleGlyph markup={logoIcon.variants.hybrid} />
            </span>
            <div className="leading-tight">
              <span className="text-sm font-extrabold tracking-tight block">Pebblicons</span>
              <span
                className="font-mono text-xs tabular-nums block"
                style={{ color: "var(--ink-muted)" }}
              >
                {totalIcons} icons / {totalIcons * 4} styles
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => onViewChange("catalog")}
              className="min-h-[36px] rounded px-3 text-xs font-semibold transition-colors cursor-pointer"
              style={{
                backgroundColor: view === "catalog" ? "var(--ink)" : "transparent",
                color: view === "catalog" ? "var(--bg)" : "var(--ink-secondary)",
              }}
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => onViewChange("stress-tester")}
              className="min-h-[36px] rounded px-3 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
              style={{
                backgroundColor: view === "stress-tester" ? "var(--ink)" : "transparent",
                color: view === "stress-tester" ? "var(--bg)" : "var(--ink-secondary)",
              }}
            >
              <span>UI Stress Tester</span>
              {pinnedCount > 0 && (
                <span className="font-mono text-xs tabular-nums opacity-80">({pinnedCount})</span>
              )}
            </button>
          </nav>
        </div>

        {/* Utility Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMotion}
            aria-pressed={motionEnabled}
            className="min-h-[36px] rounded border px-2.5 text-xs font-mono transition-colors cursor-pointer"
            style={{
              borderColor: motionEnabled ? "var(--accent)" : "var(--line)",
              color: motionEnabled ? "var(--accent)" : "var(--ink-muted)",
              backgroundColor: "transparent",
            }}
            title="Toggle micro-hop icon motion"
          >
            Motion: {motionEnabled ? "On" : "Off"}
          </button>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="min-h-[36px] rounded border px-2.5 text-xs font-mono inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              style={{
                borderColor: soundEnabled ? "var(--accent)" : "var(--line)",
                color: soundEnabled ? "var(--accent)" : "var(--ink-muted)",
                backgroundColor: "transparent",
              }}
              title="Toggle subtle UI click sound"
            >
              <span className="pebble-svg inline-flex h-4 w-4">
                <PebbleGlyph markup={soundEnabled ? volumeIcon.variants.hybrid : volumeIcon.variants.line} />
              </span>
              <span>{soundEnabled ? "Sound" : "Muted"}</span>
            </button>
            {soundEnabled && (
              <select
                value={soundPreset}
                onChange={(e) => onSoundPresetChange(e.target.value as SoundPreset)}
                aria-label="Sound preset"
                className="min-h-[36px] rounded border px-2 text-xs font-mono cursor-pointer"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--surface)",
                  color: "var(--ink)",
                }}
              >
                <option value="drip">Drip</option>
                <option value="timber">Timber</option>
                <option value="latch">Latch</option>
                <option value="chime">Chime</option>
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[36px] rounded border px-2.5 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              borderColor: "var(--line)",
              color: "var(--ink)",
              backgroundColor: "transparent",
            }}
            aria-label={darkMode ? "Switch to Light theme" : "Switch to Dark theme"}
          >
            <span className="pebble-svg inline-flex h-4 w-4">
              <PebbleGlyph markup={darkMode ? sunIcon.variants.hybrid : moonIcon.variants.hybrid} />
            </span>
            <span>{darkMode ? "Light" : "Dark"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="min-h-[36px] rounded px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
          >
            <span className="pebble-svg inline-flex h-4 w-4">
              <PebbleGlyph markup={plusIcon.variants.line} />
            </span>
            <span>Create Icon</span>
          </button>
        </div>
      </div>
    </header>
  );
}
