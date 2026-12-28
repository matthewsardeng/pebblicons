import { useEffect, useRef, useState } from "react";

const SWATCHES = [
  { label: "Red", hex: "#EF4444" },
  { label: "Orange", hex: "#F97316" },
  { label: "Amber", hex: "#F59E0B" },
  { label: "Green", hex: "#22C55E" },
  { label: "Teal", hex: "#14B8A6" },
  { label: "Sky", hex: "#0EA5E9" },
  { label: "Blue", hex: "#3B82F6" },
  { label: "Violet", hex: "#8B5CF6" },
  { label: "Pink", hex: "#EC4899" },
  { label: "Grey", hex: "#6B7280" },
];

interface ColourPopoverProps {
  value: string | null;
  onChange: (hex: string | null) => void;
}

export function ColourPopover({ value, onChange }: ColourPopoverProps) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState(value ? value.replace(/^#/, "") : "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHexDraft(value ? value.replace(/^#/, "").toUpperCase() : "");
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  const handleHexInput = (raw: string) => {
    const cleaned = raw.replace(/[^0-9a-fA-F]/g, "").slice(0, 6).toUpperCase();
    setHexDraft(cleaned);
    if (cleaned.length === 0) {
      onChange(null);
    } else if (cleaned.length === 6) {
      onChange(`#${cleaned}`);
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="pill pill-soft h-10 pl-2.5 pr-3.5 tabular-nums"
      >
        <span
          className="h-5 w-5 rounded-full shrink-0"
          style={{
            backgroundColor: value ?? "var(--ink)",
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12)",
          }}
        />
        <span className={value ? "font-mono text-[12px]" : ""}>
          {value ? value.toUpperCase() : "Colour"}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Icon colour"
          className="pop-panel absolute right-0 top-[calc(100%+8px)] z-40 w-[232px] rounded-[18px] border p-3 space-y-3"
          style={{
            backgroundColor: "var(--bg)",
            borderColor: "var(--line)",
            boxShadow: "var(--pop)",
          }}
        >
          <div className="grid grid-cols-6 gap-2">
            {/* Reset to default text colour */}
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Default (text colour)"
              title="Default (text colour)"
              className="relative h-7 w-7 rounded-full border transition-transform hover:scale-110 cursor-pointer flex items-center justify-center"
              style={{
                borderColor: value === null ? "var(--ink)" : "var(--line-strong)",
                backgroundColor: "var(--bg)",
                boxShadow: value === null ? "0 0 0 2px var(--bg), 0 0 0 4px var(--ink)" : undefined,
              }}
            >
              <span
                aria-hidden="true"
                className="block h-[1.5px] w-4 -rotate-45 rounded-full"
                style={{ backgroundColor: "var(--muted)" }}
              />
            </button>

            {SWATCHES.map((sw) => {
              const selected = value?.toUpperCase() === sw.hex;
              return (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => onChange(sw.hex)}
                  aria-label={sw.label}
                  title={sw.label}
                  className="h-7 w-7 rounded-full transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: sw.hex,
                    boxShadow: selected
                      ? `0 0 0 2px var(--bg), 0 0 0 4px ${sw.hex}`
                      : "inset 0 0 0 1px rgba(0,0,0,0.08)",
                  }}
                />
              );
            })}

            {/* Rainbow custom colour wheel */}
            <label
              title="Custom colour"
              className="relative h-7 w-7 rounded-full overflow-hidden cursor-pointer transition-transform hover:scale-110"
              style={{
                background:
                  "conic-gradient(from 0deg, #ef4444, #f59e0b, #22c55e, #0ea5e9, #8b5cf6, #ec4899, #ef4444)",
                boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12)",
              }}
            >
              <input
                type="color"
                aria-label="Custom colour"
                value={value ?? "#0B7A6E"}
                onChange={(e) => onChange(e.target.value.toUpperCase())}
                className="swatch-picker absolute inset-0 h-full w-full opacity-0 cursor-pointer"
              />
            </label>
          </div>

          <div
            className="flex h-[38px] items-center gap-1.5 rounded-[12px] px-3 font-mono text-[13px]"
            style={{ backgroundColor: "var(--card)" }}
          >
            <span style={{ color: "var(--muted)" }}>#</span>
            <input
              type="text"
              value={hexDraft}
              onChange={(e) => handleHexInput(e.target.value)}
              placeholder="text colour"
              maxLength={7}
              aria-label="Hex colour value"
              className="w-full bg-transparent outline-none uppercase placeholder:lowercase"
              style={{ color: "var(--ink)" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
