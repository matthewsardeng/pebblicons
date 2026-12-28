import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ALL_ICONS } from "./data/icons";
import {
  ALL_VARIANTS,
  CATEGORY_META,
  ICON_VARIANTS,
  type IconCategory,
  type IconDefinition,
  type IconVariant,
} from "./types/icon";
import { CatalogHeader, type AppView } from "./components/CatalogHeader";
import { ColourPopover } from "./components/ColourPopover";
import { CategoryChips } from "./components/CategoryChips";
import { IconGrid } from "./components/IconGrid";
import { IconModal } from "./components/IconModal";
import { CompareStyles } from "./components/CompareStyles";
import { StressTester } from "./components/StressTester";
import { CreateIconModal } from "./components/CreateIconModal";

function readInitialParams(): {
  view: AppView;
  themeDark: boolean;
  iconId: string | null;
  q: string;
  cat: IconCategory | "all";
  style: IconVariant;
  color: string | null;
} {
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get("view") ?? "catalog";
  const view: AppView =
    rawView === "compare" || rawView === "stress-tester" ? rawView : "catalog";
  const themeDark = params.get("theme") === "dark";
  const iconId = params.get("icon");
  const q = params.get("q") ?? "";
  const rawCat = params.get("cat") ?? "all";
  const validCat =
    rawCat === "all" || CATEGORY_META.some((c) => c.id === rawCat)
      ? (rawCat as IconCategory | "all")
      : "all";
  const rawStyle = params.get("style") ?? "line";
  const validStyle = ALL_VARIANTS.includes(rawStyle as IconVariant)
    ? (rawStyle as IconVariant)
    : "line";
  const rawColor = params.get("color");
  const validColor =
    rawColor && /^[0-9a-fA-F]{6}$/.test(rawColor) ? `#${rawColor.toUpperCase()}` : null;
  return { view, themeDark, iconId, q, cat: validCat, style: validStyle, color: validColor };
}

export default function App() {
  const initial = useMemo(() => readInitialParams(), []);
  const [icons, setIcons] = useState<IconDefinition[]>(ALL_ICONS);
  const [view, setView] = useState<AppView>(initial.view);
  const [darkMode, setDarkMode] = useState(initial.themeDark);
  const [variant, setVariant] = useState<IconVariant>(initial.style);
  const [customColor, setCustomColor] = useState<string | null>(initial.color);
  const [search, setSearch] = useState(initial.q);
  const deferredSearch = useDeferredValue(search);
  const [activeCategory, setActiveCategory] = useState<IconCategory | "all">(initial.cat);
  const [selectedIcon, setSelectedIcon] = useState<IconDefinition | null>(() =>
    initial.iconId ? (ALL_ICONS.find((i) => i.id === initial.iconId) ?? null) : null,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(
    () => new Set(["home", "search", "bell", "shield"]),
  );
  const [foundryStatus, setFoundryStatus] = useState({
    localWriteEnabled: false,
    providers: { gemini: false, openai: false },
  });

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("theme-dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (customColor) {
      document.documentElement.style.setProperty("--pebble-icon-color", customColor);
    } else {
      document.documentElement.style.removeProperty("--pebble-icon-color");
    }
  }, [customColor]);

  // Persist browse state in URL query parameters for shareable links.
  useEffect(() => {
    const params = new URLSearchParams();
    if (view !== "catalog") params.set("view", view);
    if (darkMode) params.set("theme", "dark");
    if (search.trim()) params.set("q", search.trim());
    if (activeCategory !== "all") params.set("cat", activeCategory);
    if (variant !== "line") params.set("style", variant);
    if (customColor) params.set("color", customColor.replace(/^#/, "").toLowerCase());
    if (selectedIcon) params.set("icon", selectedIcon.id);
    const qs = params.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", target);
  }, [view, darkMode, search, activeCategory, variant, customColor, selectedIcon]);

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
      const targetTag = (document.activeElement?.tagName ?? "").toUpperCase();
      const inInput = targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT";
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setView("catalog");
        requestAnimationFrame(() => searchInputRef.current?.focus());
        return;
      }
      if (e.key === "/" && !createOpen && !selectedIcon && !inInput) {
        e.preventDefault();
        setView("catalog");
        requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [createOpen, selectedIcon]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  };

  const byId = (id: string) => icons.find((i) => i.id === id) ?? icons[0];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const icon of icons) {
      counts[icon.category] = (counts[icon.category] ?? 0) + 1;
    }
    return counts;
  }, [icons]);

  const filteredIcons = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return icons.filter((icon) => {
      if (activeCategory !== "all" && icon.category !== activeCategory) return false;
      if (!q) return true;
      const hay = `${icon.name} ${icon.id} ${icon.category} ${icon.tags.join(" ")} ${icon.purpose}`.toLowerCase();
      return hay.includes(q);
    });
  }, [icons, activeCategory, deferredSearch]);

  const handleTogglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectIcon = useCallback((
    icon: IconDefinition,
    trigger?: HTMLButtonElement,
    presetVariant?: IconVariant,
  ) => {
    if (trigger) lastTriggerRef.current = trigger;
    if (presetVariant) setVariant(presetVariant);
    setSelectedIcon(icon);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setActiveCategory("all");
  }, []);

  const handleCloseModal = () => {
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
    showToast(`Saved ${saved.id}`);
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
        showToast(`Deleted ${id}`);
      }
    } catch {
      // Ignore if dev middleware is unavailable.
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <CatalogHeader
        view={view}
        onViewChange={setView}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onOpenCreate={() => setCreateOpen(true)}
        sunIcon={byId("sun")}
        moonIcon={byId("moon")}
        pinnedCount={pinnedIds.size}
      />

      {view === "catalog" && (
        <main className="wrap flex-1 pt-5 pb-12">
          {/* Icons Header Row */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-[26px] font-semibold tracking-[-0.02em] leading-tight">
                Icons
              </h1>
              <p className="mt-0.5 text-[13px] tabular-nums" style={{ color: "var(--muted)" }}>
                {filteredIcons.length.toLocaleString()} {filteredIcons.length === 1 ? "icon" : "icons"} · {variant}
              </p>
            </div>

            <div className="flex w-full sm:w-auto flex-wrap items-center gap-2">
              <div
                role="radiogroup"
                aria-label="Style"
                className="grid grid-cols-3 w-full sm:w-auto sm:flex sm:flex-nowrap items-center gap-0.5 rounded-[18px] sm:rounded-full p-[3px]"
                style={{ backgroundColor: "var(--card)" }}
              >
                {ICON_VARIANTS.map((v) => {
                  const active = variant === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setVariant(v.id)}
                      title={v.shortDesc}
                      className="rounded-full px-3 py-2 text-[13px] font-medium leading-none transition-all cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: active ? "var(--bg)" : "transparent",
                        color: active ? "var(--ink)" : "var(--muted)",
                        boxShadow: active ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                      }}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>

              <ColourPopover value={customColor} onChange={setCustomColor} />
            </div>
          </div>

          {/* Sticky Pill Search Bar */}
          <div className="sticky top-2.5 z-20 mt-[18px]">
            <label
              htmlFor="pebble-search"
              className="flex h-12 items-center gap-2.5 rounded-full pl-4 pr-3"
              style={{
                backgroundColor: "var(--card)",
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
                className="shrink-0"
                style={{ color: "var(--muted)" }}
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M16.5 16.5L20.5 20.5" />
              </svg>
              <input
                ref={searchInputRef}
                id="pebble-search"
                type="search"
                maxLength={80}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${icons.length.toLocaleString()} icons`}
                className="w-full bg-transparent text-[15px] font-normal outline-none"
                style={{ color: "var(--ink)" }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full cursor-pointer"
                  style={{ color: "var(--muted)" }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M7 7L17 17M17 7L7 17" />
                  </svg>
                </button>
              )}
              <kbd
                className="hidden lg:inline-flex shrink-0 items-center rounded-[6px] px-[7px] py-[3px] font-mono text-[12px] font-medium whitespace-nowrap"
                style={{ backgroundColor: "var(--bg)", color: "var(--muted)" }}
              >
                Ctrl K
              </kbd>
            </label>
          </div>

          <CategoryChips
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            categoryCounts={categoryCounts}
            totalCount={icons.length}
          />

          <IconGrid
            icons={filteredIcons}
            variant={variant}
            darkMode={darkMode}
            searchQuery={deferredSearch}
            onSelectIcon={handleSelectIcon}
            onClearFilters={handleClearFilters}
          />
        </main>
      )}

      {view === "compare" && (
        <main className="flex-1">
          <CompareStyles
            icons={icons}
            darkMode={darkMode}
            onSelectIcon={(icon, v) => handleSelectIcon(icon, undefined, v)}
            onBrowseAll={() => setView("catalog")}
          />
        </main>
      )}

      {view === "stress-tester" && (
        <main className="flex-1">
          <StressTester
            icons={icons}
            pinnedIds={pinnedIds}
            variant={variant}
            colorMode={variant === "colour" ? "brand" : customColor ? "accent" : "mono"}
            accentHex={customColor ?? "#0B7A6E"}
            onVariantChange={setVariant}
            onTogglePin={handleTogglePin}
            onSelectIcon={(icon) => handleSelectIcon(icon)}
          />
        </main>
      )}

      <footer
        className="wrap py-10 flex flex-wrap items-center justify-between gap-4 text-[13px]"
        style={{ color: "var(--muted)" }}
      >
        <p className="m-0">
          © 2026 Pebblicons · {icons.length.toLocaleString()} rounded icons in 6 synchronized styles
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => setView("catalog")} className="cursor-pointer hover:text-[var(--ink)]">
            Icons
          </button>
          <button type="button" onClick={() => setView("compare")} className="cursor-pointer hover:text-[var(--ink)]">
            Compare
          </button>
          <button type="button" onClick={() => setView("stress-tester")} className="cursor-pointer hover:text-[var(--ink)]">
            Stress Tester
          </button>
          <button type="button" onClick={() => setCreateOpen(true)} className="cursor-pointer hover:text-[var(--ink)]">
            Studio
          </button>
        </div>
      </footer>

      <IconModal
        icon={selectedIcon}
        activeVariant={variant}
        onVariantChange={setVariant}
        customColor={customColor}
        darkMode={darkMode}
        isPinned={selectedIcon ? pinnedIds.has(selectedIcon.id) : false}
        onTogglePin={handleTogglePin}
        onDeleteCustom={handleDeleteCustom}
        localWriteEnabled={foundryStatus.localWriteEnabled}
        onToast={showToast}
        onClose={handleCloseModal}
      />

      <CreateIconModal
        open={createOpen}
        foundryStatus={foundryStatus}
        onClose={() => setCreateOpen(false)}
        onSaved={handleSavedCustom}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-7 -translate-x-1/2 z-[70] rounded-full px-4 py-2 text-[13px] font-medium shadow-lg"
          style={{ backgroundColor: "var(--pill)", color: "var(--pill-ink)" }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
