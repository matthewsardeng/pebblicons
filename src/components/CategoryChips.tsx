import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORY_META, type IconCategory } from "../types/icon";

interface CategoryChipsProps {
  activeCategory: IconCategory | "all";
  onSelect: (category: IconCategory | "all") => void;
  categoryCounts: Record<string, number>;
  totalCount: number;
}

export function CategoryChips({
  activeCategory,
  onSelect,
  categoryCounts,
  totalCount,
}: CategoryChipsProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [hasStart, setHasStart] = useState(false);
  const [hasEnd, setHasEnd] = useState(false);

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setHasStart(el.scrollLeft > 4);
    setHasEnd(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateEdges, { passive: true });
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      ro.disconnect();
    };
  }, [updateEdges, totalCount]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.65), behavior: "smooth" });
  };

  const maskClass =
    hasStart && hasEnd ? "mask-both" : hasStart ? "mask-start" : hasEnd ? "mask-end" : "";

  const chipStyle = (active: boolean) => ({
    backgroundColor: active ? "var(--pill)" : "var(--card)",
    color: active ? "var(--pill-ink)" : "var(--muted)",
  });

  return (
    <div className="relative mt-3">
      {hasStart && (
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label="Scroll categories left"
          className="chip-arrow left-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18L9 12L15 6" />
          </svg>
        </button>
      )}

      <div
        ref={scrollerRef}
        role="tablist"
        aria-label="Categories"
        className={`chips-scroll ${maskClass}`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === "all"}
          onClick={() => onSelect("all")}
          className="pill shrink-0 px-3 py-[9px] text-[13px] font-medium whitespace-nowrap"
          style={chipStyle(activeCategory === "all")}
        >
          <span>All</span>
          <span className="ml-0.5 tabular-nums opacity-60">{totalCount.toLocaleString()}</span>
        </button>

        {CATEGORY_META.map((cat) => {
          const count = categoryCounts[cat.id] ?? 0;
          if (count === 0) return null;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(cat.id)}
              className="pill shrink-0 px-3 py-[9px] text-[13px] font-medium whitespace-nowrap"
              style={chipStyle(active)}
            >
              <span>{cat.label}</span>
              <span className="ml-0.5 tabular-nums opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {hasEnd && (
        <button
          type="button"
          onClick={() => scrollByDir(1)}
          aria-label="Scroll categories right"
          className="chip-arrow right-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18L15 12L9 6" />
          </svg>
        </button>
      )}
    </div>
  );
}
