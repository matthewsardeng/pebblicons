import { useEffect, useState } from "react";
import {
  CATEGORY_META,
  ICON_VARIANTS,
  type IconDefinition,
  type IconVariant,
} from "../types/icon";
import {
  buildCliCommand,
  buildCssToken,
  buildFullSvg,
  buildReactTsx,
  buildUsageSnippet,
  buildVueSfc,
  pascalCaseFromSlug,
  renderSvgToPngBlob,
} from "../lib/exporters";
import { PebbleGlyph } from "./PebbleGlyph";

type CodeFormat = "react" | "vue" | "svg" | "css" | "cli";

interface IconModalProps {
  icon: IconDefinition | null;
  activeVariant: IconVariant;
  onVariantChange: (v: IconVariant) => void;
  customColor: string | null;
  darkMode: boolean;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
  onDeleteCustom: (id: string) => void;
  localWriteEnabled: boolean;
  onToast: (message: string) => void;
  onClose: () => void;
}

function SyntaxReactSnippet({
  icon,
  variant,
  customColor,
}: {
  icon: IconDefinition;
  variant: IconVariant;
  customColor: string | null;
}) {
  const compName = `${pascalCaseFromSlug(icon.id)}Icon`;
  const showVariant = variant !== "line";
  const showColor = Boolean(customColor) && variant !== "colour";

  return (
    <code className="block whitespace-pre">
      <span style={{ color: "var(--tok-keyword)" }}>import</span>
      {" { "}
      <span style={{ color: "var(--tok-type)" }}>{compName}</span>
      {" } "}
      <span style={{ color: "var(--tok-keyword)" }}>from</span>{" "}
      <span style={{ color: "var(--tok-string)" }}>'pebblicons'</span>
      {";\n\n"}
      {"<"}
      <span style={{ color: "var(--tok-tag)" }}>{compName}</span>
      {showVariant && (
        <>
          {" "}
          <span style={{ color: "var(--tok-attr)" }}>variant</span>
          {"="}
          <span style={{ color: "var(--tok-string)" }}>{`"${variant}"`}</span>
        </>
      )}
      {showColor && (
        <>
          {" "}
          <span style={{ color: "var(--tok-attr)" }}>color</span>
          {"="}
          <span style={{ color: "var(--tok-string)" }}>{`"${customColor!.toUpperCase()}"`}</span>
        </>
      )}
      {" />"}
    </code>
  );
}

export function IconModal({
  icon,
  activeVariant,
  onVariantChange,
  customColor,
  darkMode,
  isPinned,
  onTogglePin,
  onDeleteCustom,
  localWriteEnabled,
  onToast,
  onClose,
}: IconModalProps) {
  const [format, setFormat] = useState<CodeFormat>("react");
  const [showFullSource, setShowFullSource] = useState(false);

  useEffect(() => {
    if (!icon) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [icon, onClose]);

  if (!icon) return null;

  const categoryLabel =
    CATEGORY_META.find((c) => c.id === icon.category)?.label ?? icon.category;

  const effectiveColor = customColor ?? (darkMode ? "#F2F2EF" : "#0B0B0B");
  const exportColor = customColor ?? "currentColor";

  const svgMarkup = buildFullSvg(icon, activeVariant, {
    size: 24,
    color: exportColor,
  });

  const reactUsage = buildUsageSnippet(icon, activeVariant, customColor);
  const codeText =
    format === "react"
      ? showFullSource
        ? buildReactTsx(icon, "all")
        : reactUsage
      : format === "vue"
        ? buildVueSfc(icon, showFullSource ? "all" : activeVariant)
        : format === "svg"
          ? svgMarkup
          : format === "css"
            ? buildCssToken(icon, activeVariant)
            : buildCliCommand(icon.id, "all");

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(label);
    } catch {
      onToast("Copy failed");
    }
  };

  const downloadFileName =
    activeVariant === "line" ? `${icon.id}.svg` : `${icon.id}-${activeVariant}.svg`;
  const downloadHref = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    buildFullSvg(icon, activeVariant, {
      size: 24,
      color: customColor ?? "#0B0B0B",
    }),
  )}`;

  const handleDownloadPng = async () => {
    try {
      const svg = buildFullSvg(icon, activeVariant, {
        size: 256,
        color: customColor ?? (darkMode ? "#F2F2EF" : "#0B0B0B"),
      });
      const blob = await renderSvgToPngBlob(svg, 256);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${icon.id}-${activeVariant}-256px.png`;
      a.click();
      URL.revokeObjectURL(url);
      onToast(`Downloaded ${icon.id}-256px.png`);
    } catch {
      onToast("PNG export failed");
    }
  };

  return (
    <div
      className="sheet-backdrop fixed inset-0 z-50 flex items-center justify-center p-3"
      style={{ backgroundColor: "rgba(10, 10, 10, 0.36)", backdropFilter: "blur(3px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="icon-modal-title"
    >
      <div
        className="sheet-panel w-[min(540px,100%-24px)] max-h-[92dvh] overflow-y-auto rounded-[24px] p-5 space-y-4"
        style={{
          backgroundColor: "var(--bg)",
          boxShadow: "0 30px 80px -20px rgba(0, 0, 0, 0.45)",
          border: "1px solid var(--line)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px]" style={{ color: "var(--muted)" }}>
              {categoryLabel}
            </p>
            <h2
              id="icon-modal-title"
              className="text-[22px] font-semibold tracking-[-0.02em] leading-tight truncate"
            >
              {icon.id}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onTogglePin(icon.id)}
              aria-pressed={isPinned}
              title={isPinned ? "Unpin from Stress Tester" : "Pin to Stress Tester"}
              className="pill h-8 px-2.5 text-[12px]"
              style={{
                backgroundColor: isPinned ? "var(--accent)" : "var(--card)",
                color: isPinned ? "var(--accent-ink)" : "var(--muted)",
              }}
            >
              {isPinned ? "Pinned" : "Pin"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full cursor-pointer transition-colors"
              style={{ backgroundColor: "var(--card)", color: "var(--ink)" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M7 7L17 17M17 7L7 17" />
              </svg>
            </button>
          </div>
        </div>

        {/* 6 Style Previews */}
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Icon style previews">
          {ICON_VARIANTS.map((v) => {
            const selected = activeVariant === v.id;
            const isColour = v.id === "colour";
            return (
              <button
                key={v.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onVariantChange(v.id)}
                className="flex flex-col items-center justify-center gap-2 rounded-[16px] py-4 px-2 cursor-pointer transition-all"
                style={{
                  backgroundColor: "var(--card)",
                  border: selected ? "2px solid var(--ink)" : "2px solid transparent",
                  color: isColour ? (darkMode ? "#F2F2EF" : "#0B0B0B") : effectiveColor,
                  ["--pebble-cut" as string]: "var(--card)",
                }}
              >
                <span className="pebble-svg inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center">
                  <PebbleGlyph markup={icon.variants[v.id]} />
                </span>
                <span
                  className="text-[12px] font-medium"
                  style={{ color: selected ? "var(--ink)" : "var(--muted)" }}
                >
                  {v.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Primary Action Pills */}
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => copyText(svgMarkup, `Copied ${icon.id} SVG`)}
            className="pill pill-ink h-10 px-3"
          >
            Copy SVG
          </button>
          <button
            type="button"
            onClick={() => copyText(reactUsage, `Copied ${icon.id} React`)}
            className="pill pill-soft h-10 px-3"
          >
            Copy React
          </button>
          <a
            href={downloadHref}
            download={downloadFileName}
            onClick={() => onToast(`Downloaded ${downloadFileName}`)}
            className="pill pill-soft h-10 px-3 no-underline"
          >
            Download
          </a>
        </div>

        {/* Code Format Selector + Secondary Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1" role="tablist" aria-label="Snippet format">
            {(["react", "vue", "svg", "css", "cli"] as const).map((tab) => {
              const active = format === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFormat(tab)}
                  className="pill h-7 px-2.5 text-[12px] uppercase"
                  style={{
                    backgroundColor: active ? "var(--pill)" : "transparent",
                    color: active ? "var(--pill-ink)" : "var(--muted)",
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            {(format === "react" || format === "vue") && (
              <button
                type="button"
                onClick={() => setShowFullSource((s) => !s)}
                className="text-[12px] font-medium cursor-pointer"
                style={{ color: "var(--muted)" }}
              >
                {showFullSource ? "Usage" : "Full SFC/TSX"}
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadPng}
              className="text-[12px] font-medium cursor-pointer"
              style={{ color: "var(--muted)" }}
            >
              PNG
            </button>
            {icon.isCustom && localWriteEnabled && (
              <button
                type="button"
                onClick={() => onDeleteCustom(icon.id)}
                className="text-[12px] font-medium cursor-pointer"
                style={{ color: "#DC2626" }}
              >
                Delete
              </button>
            )}
          </div>
        </div>

        {/* Syntax-Highlighted Code Box */}
        <div
          className="code-box relative rounded-[14px]"
          style={{ backgroundColor: "var(--card)" }}
        >
          <pre
            className={`font-mono text-[13px] leading-[1.65] overflow-x-auto max-h-56 p-4 pr-12 m-0 select-text ${format === "cli" ? "whitespace-pre-wrap break-all" : ""}`}
            style={{ color: "var(--ink)" }}
          >
            {format === "react" && !showFullSource ? (
              <SyntaxReactSnippet
                icon={icon}
                variant={activeVariant}
                customColor={customColor}
              />
            ) : (
              <code>{codeText}</code>
            )}
          </pre>
          <button
            type="button"
            onClick={() => copyText(codeText, `Copied ${format.toUpperCase()} code`)}
            aria-label="Copy the code"
            className="code-copy-btn absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
            style={{ backgroundColor: "var(--bg)", color: "var(--ink)", boxShadow: "var(--shadow)" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2.5" />
              <path d="M5 15V6C5 4.9 5.9 4 7 4H16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
