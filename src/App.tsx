import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_ICONS } from "./data/icons";
import type { ColorMode, IconCategory, IconDefinition, IconVariant } from "./types/icon";
import { playPebbleSound, type SoundPreset } from "./lib/sound-engine";
import { CatalogHeader, type AppView } from "./components/CatalogHeader";
import { Sidebar } from "./components/Sidebar";
import { IconGrid } from "./components/IconGrid";
import { IconDrawer } from "./components/IconDrawer";
import { StressTester } from "./components/StressTester";
import { CreateIconModal } from "./components/CreateIconModal";

export default function App() {
  const [icons, setIcons] = useState<IconDefinition[]>(ALL_ICONS);
  const [view, setView] = useState<AppView>("catalog");
  const [darkMode, setDarkMode] = useState(false);
  const [variant, setVariant] = useState<IconVariant>("hybrid");
  const [colorMode, setColorMode] = useState<ColorMode>("mono");
  const [accentHex, setAccentHex] = useState("#0B7A6E");
  const [size, setSize] = useState(32);
  const [strokeWidth, setStrokeWidth] = useState(1.75);
  const [showGrid, setShowGrid] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<IconCategory | "all">("all");
  const [selectedIcon, setSelectedIcon] = useState<IconDefinition | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundPreset, setSoundPreset] = useState<SoundPreset>("drip");
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(() => new Set(["home", "search", "bell", "shield"]));
  const [foundryStatus, setFoundryStatus] = useState({
    localWriteEnabled: false,
    providers: { gemini: false, openai: false },
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.style.setProperty("--pebble-stroke", String(strokeWidth));
  }, [strokeWidth]);

  useEffect(() => {
    fetch("/api/foundry/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.localWriteEnabled === "boolean") {
          setFoundryStatus(data);
        }
      })
      .catch(() => {
        // Static production preview runs cleanly without dev middleware.
      });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !createOpen && !selectedIcon && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [createOpen, selectedIcon]);

  const byId = (id: string) => icons.find((i) => i.id === id) ?? icons[0];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const icon of icons) {
      counts[icon.category] = (counts[icon.category] ?? 0) + 1;
    }
    return counts;
  }, [icons]);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return icons.filter((icon) => {
      if (activeCategory !== "all" && icon.category !== activeCategory) return false;
      if (!q) return true;
      const hay = `${icon.name} ${icon.id} ${icon.category} ${icon.tags.join(" ")} ${icon.purpose}`.toLowerCase();
      return hay.includes(q);
    });
  }, [icons, activeCategory, search]);

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (soundEnabled) playPebbleSound(soundPreset);
  };

  const handleSelectIcon = (icon: IconDefinition, trigger?: HTMLButtonElement) => {
    if (trigger) lastTriggerRef.current = trigger;
    setSelectedIcon(icon);
    if (soundEnabled) playPebbleSound(soundPreset);
  };

  const handleCloseDrawer = () => {
    setSelectedIcon(null);
    lastTriggerRef.current?.focus();
  };

  const handleSavedCustom = (saved: IconDefinition) => {
    setIcons((prev) => {
      const idx = prev.findIndex((i) => i.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    if (soundEnabled) playPebbleSound(soundPreset);
  };

  const handleDeleteCustom = async (id: string) => {
    try {
      const res = await fetch("/api/icons/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setIcons((prev) => prev.filter((i) => i.id !== id));
        setSelectedIcon(null);
      }
    } catch {
      // Ignore if dev middleware is unavailable.
    }
  };

  return (
    <div className={`min-h-dvh flex flex-col ${motionEnabled ? "motion-enabled" : ""}`}>
      <CatalogHeader
        view={view}
        onViewChange={setView}
        totalIcons={icons.length}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        soundPreset={soundPreset}
        onSoundPresetChange={setSoundPreset}
        motionEnabled={motionEnabled}
        onToggleMotion={() => setMotionEnabled((m) => !m)}
        onOpenCreate={() => setCreateOpen(true)}
        logoIcon={byId("sparkles")}
        sunIcon={byId("sun")}
        moonIcon={byId("moon")}
        volumeIcon={byId("volume")}
        plusIcon={byId("plus")}
        pinnedCount={pinnedIds.size}
      />

      {view === "catalog" ? (
        <div className="flex-1 flex flex-col lg:flex-row mx-auto w-full max-w-[1440px]">
          <Sidebar
            search={search}
            onSearchChange={setSearch}
            searchInputRef={searchInputRef}
            variant={variant}
            onVariantChange={(v) => {
              setVariant(v);
              if (soundEnabled) playPebbleSound(soundPreset);
            }}
            colorMode={colorMode}
            onColorModeChange={setColorMode}
            accentHex={accentHex}
            onAccentHexChange={setAccentHex}
            size={size}
            onSizeChange={setSize}
            strokeWidth={strokeWidth}
            onStrokeWidthChange={setStrokeWidth}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid((g) => !g)}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            categoryCounts={categoryCounts}
            totalCount={icons.length}
            homeIcon={byId("home")}
            searchIcon={byId("search")}
          />

          <main className="flex-1 p-4 sm:p-6 space-y-5 min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b pb-3.5" style={{ borderColor: "var(--line)" }}>
              <div className="space-y-0.5">
                <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  24x24 Pebble Superellipse &amp; Ink-Trap System
                </p>
                <h1 className="text-xl font-extrabold tracking-tight">
                  {activeCategory === "all"
                    ? "All Pebblicons"
                    : activeCategory.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </h1>
              </div>
              <p className="font-mono text-xs tabular-nums" style={{ color: "var(--ink-muted)" }}>
                Showing {filteredIcons.length} of {icons.length} ({variant})
              </p>
            </div>

            <IconGrid
              icons={filteredIcons}
              variant={variant}
              colorMode={colorMode}
              accentHex={accentHex}
              darkMode={darkMode}
              size={size}
              showGrid={showGrid}
              pinnedIds={pinnedIds}
              onSelectIcon={handleSelectIcon}
              onTogglePin={handleTogglePin}
              onClearFilters={() => {
                setSearch("");
                setActiveCategory("all");
              }}
            />
          </main>
        </div>
      ) : (
        <main className="flex-1">
          <StressTester
            icons={icons}
            pinnedIds={pinnedIds}
            variant={variant}
            colorMode={colorMode}
            accentHex={accentHex}
            onVariantChange={setVariant}
            onTogglePin={handleTogglePin}
            onSelectIcon={(icon) => handleSelectIcon(icon)}
          />
        </main>
      )}

      <IconDrawer
        icon={selectedIcon}
        activeVariant={variant}
        onVariantChange={setVariant}
        colorMode={colorMode}
        accentHex={accentHex}
        darkMode={darkMode}
        strokeWidth={strokeWidth}
        showGrid={showGrid}
        isPinned={selectedIcon ? pinnedIds.has(selectedIcon.id) : false}
        onTogglePin={handleTogglePin}
        onDeleteCustom={handleDeleteCustom}
        localWriteEnabled={foundryStatus.localWriteEnabled}
        onClose={handleCloseDrawer}
      />

      <CreateIconModal
        open={createOpen}
        foundryStatus={foundryStatus}
        onClose={() => setCreateOpen(false)}
        onSaved={handleSavedCustom}
      />
    </div>
  );
}
