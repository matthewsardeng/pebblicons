import type { IconDefinition } from "../types/icon";
import { PebbleGlyph } from "./PebbleGlyph";

export type AppView = "catalog" | "compare" | "stress-tester";

interface CatalogHeaderProps {
  view: AppView;
  onViewChange: (view: AppView) => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenCreate: () => void;
  sunIcon: IconDefinition;
  moonIcon: IconDefinition;
  pinnedCount: number;
}

export function CatalogHeader({
  view,
  onViewChange,
  darkMode,
  onToggleTheme,
  onOpenCreate,
  sunIcon,
  moonIcon,
  pinnedCount,
}: CatalogHeaderProps) {
  const navBtnClass = (active: boolean) =>
    `min-h-[34px] rounded-full px-3 text-[13px] sm:text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
      active
        ? "text-[var(--ink)] bg-[var(--card)]"
        : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--card)]"
    }`;

  return (
    <header className="wrap py-3 sm:py-0 sm:h-16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onViewChange("catalog")}
          className="brand-mark-btn flex items-center gap-[9px] text-[15px] font-semibold tracking-tight cursor-pointer shrink-0"
          style={{ color: "var(--ink)" }}
        >
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            className="brand-mark h-[26px] w-[26px] rounded-[8px] shrink-0"
          />
          <span>Pebblicons</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="sm:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all cursor-pointer active:scale-92"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--ink)",
          }}
        >
          <span className="pebble-svg inline-flex h-[18px] w-[18px]">
            <PebbleGlyph markup={darkMode ? sunIcon.variants.line : moonIcon.variants.line} />
          </span>
        </button>
      </div>

      <nav
        className="no-scrollbar flex items-center justify-between sm:justify-end gap-0.5 overflow-x-auto"
        aria-label="Site"
      >
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onViewChange("catalog")}
            aria-current={view === "catalog" ? "page" : undefined}
            className={navBtnClass(view === "catalog")}
          >
            Icons
          </button>
          <button
            type="button"
            onClick={() => onViewChange("compare")}
            aria-current={view === "compare" ? "page" : undefined}
            className={navBtnClass(view === "compare")}
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => onViewChange("stress-tester")}
            aria-current={view === "stress-tester" ? "page" : undefined}
            className={`${navBtnClass(view === "stress-tester")} inline-flex items-center gap-1`}
          >
            <span>Stress Tester</span>
            {pinnedCount > 0 && (
              <span className="font-mono text-[11px] opacity-65 tabular-nums">{pinnedCount}</span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenCreate}
            className={navBtnClass(false)}
          >
            Studio
          </button>
          <a
            href="https://github.com/matthewsardeng/Pebblicons"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center min-h-[34px] rounded-full px-3 text-[14px] font-medium text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--card)] transition-colors"
          >
            GitHub
          </a>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="hidden sm:inline-flex ml-1.5 h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all cursor-pointer active:scale-92"
          style={{
            backgroundColor: "var(--card)",
            color: "var(--ink)",
          }}
        >
          <span className="pebble-svg inline-flex h-[18px] w-[18px]">
            <PebbleGlyph markup={darkMode ? sunIcon.variants.line : moonIcon.variants.line} />
          </span>
        </button>
      </nav>
    </header>
  );
}
