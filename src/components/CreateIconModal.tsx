import { useEffect, useState, type ChangeEvent } from "react";
import {
  ALL_VARIANTS,
  CATEGORY_META,
  ICON_VARIANTS,
  type IconCategory,
  type IconDefinition,
  type IconVariant,
} from "../types/icon";
import {
  STARTER_CUSTOM_JSON,
  buildFoundryBlueprintPrompt,
} from "../lib/prompt-blueprint";
import { lintIconDefinition } from "../lib/optical-linter";
import { sanitizeSvgInner, slugifyIconName } from "../lib/svg-sanitize";
import {
  STARTER_PEBBLE_SPEC,
  compilePebbleSpec,
  type PebbleSpec,
} from "../lib/pebble-spec-compiler";
import { PebbleGlyph } from "./PebbleGlyph";

interface FoundryStatus {
  localWriteEnabled: boolean;
  providers: { gemini: boolean; openai: boolean };
}

interface CreateIconModalProps {
  open: boolean;
  foundryStatus: FoundryStatus;
  onClose: () => void;
  onSaved: (icon: IconDefinition) => void;
}

export function CreateIconModal({
  open,
  foundryStatus,
  onClose,
  onSaved,
}: CreateIconModalProps) {
  const [name, setName] = useState("Spark Badge");
  const [slug, setSlug] = useState("spark-badge");
  const [category, setCategory] = useState<IconCategory>("custom");
  const [purpose, setPurpose] = useState("Highlight featured actions or smart presets");
  const [tags, setTags] = useState("spark, badge, featured, ai");
  const [hints, setHints] = useState("Plump circular pebble badge with clean four-point spark cutout.");
  const [mode, setMode] = useState<"blueprint" | "spec" | "live">("blueprint");
  const [jsonInput, setJsonInput] = useState(STARTER_CUSTOM_JSON);
  const [specInput, setSpecInput] = useState(() => JSON.stringify(STARTER_PEBBLE_SPEC, null, 2));
  const [editVariant, setEditVariant] = useState<IconVariant>("hybrid");
  const [refImage, setRefImage] = useState<string>("");
  const [traceOpacity, setTraceOpacity] = useState(0.35);
  const [variants, setVariants] = useState<Record<IconVariant, string>>(() => {
    const parsed = JSON.parse(STARTER_CUSTOM_JSON) as IconDefinition;
    return parsed.variants;
  });
  const [lightColor, setLightColor] = useState("#D97706");
  const [darkColor, setDarkColor] = useState("#FBBF24");
  const [promptCopied, setPromptCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const hasLiveProvider = foundryStatus.providers.gemini || foundryStatus.providers.openai;

  const draftIcon: IconDefinition = {
    id: slug || "custom-icon",
    name: name || "Custom Icon",
    category,
    tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
    purpose,
    multiColor: { light: lightColor, dark: darkColor },
    isCustom: true,
    variants,
  };

  const lint = lintIconDefinition(draftIcon);
  const blueprintPrompt = buildFoundryBlueprintPrompt({
    name,
    id: slug,
    category,
    purpose,
    tags,
    hints,
    hasReferenceImage: Boolean(refImage),
  });

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setRefImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(blueprintPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 1400);
  };

  const handleParseJson = () => {
    setStatusMsg(null);
    try {
      const cleaned = jsonInput
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
      const parsed = JSON.parse(cleaned) as Partial<IconDefinition>;
      if (parsed.name) setName(parsed.name);
      if (parsed.id) setSlug(slugifyIconName(parsed.id));
      if (parsed.category) setCategory(parsed.category);
      if (parsed.purpose) setPurpose(parsed.purpose);
      if (Array.isArray(parsed.tags)) setTags(parsed.tags.join(", "));
      if (parsed.multiColor?.light) setLightColor(parsed.multiColor.light);
      if (parsed.multiColor?.dark) setDarkColor(parsed.multiColor.dark);

      if (!parsed.variants) {
        setStatusMsg({ kind: "err", text: "JSON is missing a \"variants\" object." });
        return;
      }

      const next: Record<IconVariant, string> = { ...variants };
      for (const v of ALL_VARIANTS) {
        const res = sanitizeSvgInner(String(parsed.variants[v] ?? ""));
        if (!res.ok) {
          setStatusMsg({ kind: "err", text: `Variant "${v}": ${res.error}` });
          return;
        }
        next[v] = res.inner;
      }
      setVariants(next);
      setStatusMsg({ kind: "ok", text: "Imported all 6 variants into live preview." });
    } catch {
      setStatusMsg({ kind: "err", text: "Could not parse JSON. Ensure no trailing commas or stray text." });
    }
  };

  const handleCompileSpec = () => {
    setStatusMsg(null);
    try {
      const cleaned = specInput
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");
      const parsed = JSON.parse(cleaned) as PebbleSpec;
      const compiled = compilePebbleSpec(parsed);
      if (!compiled.ok || !compiled.icon) {
        setStatusMsg({ kind: "err", text: compiled.error ?? "Spec compile failed." });
        return;
      }
      const nextIcon = compiled.icon;
      setName(nextIcon.name);
      setSlug(nextIcon.id);
      setCategory(nextIcon.category);
      setPurpose(nextIcon.purpose);
      setTags(nextIcon.tags.join(", "));
      setLightColor(nextIcon.multiColor.light);
      setDarkColor(nextIcon.multiColor.dark);
      setVariants(nextIcon.variants);
      setJsonInput(JSON.stringify(nextIcon, null, 2));
      setStatusMsg({ kind: "ok", text: `Compiled "${nextIcon.id}" into 6 synchronized styles.` });
    } catch {
      setStatusMsg({ kind: "err", text: "Invalid Pebble Spec JSON." });
    }
  };

  const handleLiveGenerate = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/icons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          id: slug,
          category,
          purpose,
          tags,
          hints,
          referenceImageDataUrl: refImage || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        provider?: string;
        icon?: IconDefinition;
      };
      if (!res.ok || !data.ok || !data.icon) {
        setStatusMsg({ kind: "err", text: data.error ?? "Generation failed." });
        return;
      }
      setVariants(data.icon.variants);
      setJsonInput(JSON.stringify(data.icon, null, 2));
      setStatusMsg({
        kind: "ok",
        text: `Generated 6 styles via ${data.provider ?? "AI"}. Review lint score and click Save.`,
      });
    } catch {
      setStatusMsg({ kind: "err", text: "Dev server API unreachable." });
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!lint.passed) {
      setStatusMsg({ kind: "err", text: "Fix optical linter errors before saving." });
      return;
    }

    if (!foundryStatus.localWriteEnabled) {
      const blob = new Blob([JSON.stringify(draftIcon, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${draftIcon.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg({ kind: "ok", text: "Downloaded icon JSON (static build mode)." });
      return;
    }

    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/icons/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draftIcon),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; icon?: IconDefinition };
      if (!res.ok || !data.ok || !data.icon) {
        setStatusMsg({ kind: "err", text: data.error ?? "Save failed." });
        return;
      }
      onSaved(data.icon);
      setStatusMsg({ kind: "ok", text: `Saved "${data.icon.id}" to src/data/icons/custom.json.` });
    } catch {
      setStatusMsg({ kind: "err", text: "Could not save to local Foundry API." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-title"
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-md border shadow-2xl flex flex-col"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5" style={{ borderColor: "var(--line)" }}>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
              Foundry Studio / Hybrid Dual-Mode
            </p>
            <h2 id="studio-title" className="text-base sm:text-lg font-bold tracking-tight">
              Create New 6-Style Icon
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded border px-3 font-mono text-xs cursor-pointer"
            style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          >
            Esc
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x" style={{ borderColor: "var(--line)" }}>
          {/* Left Column: Brief + Mode + Code */}
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Icon name</span>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSlug(slugifyIconName(e.target.value));
                  }}
                  className="w-full h-[36px] rounded border px-2.5 py-0 text-xs leading-normal"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Slug</span>
                <input
                  value={slug}
                  onChange={(e) => setSlug(slugifyIconName(e.target.value))}
                  className="w-full min-h-[36px] rounded border px-2.5 font-mono text-xs"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs">
                <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IconCategory)}
                  className="w-full h-[36px] rounded border px-2.5 py-0 text-xs leading-normal"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                >
                  {CATEGORY_META.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Tags (comma separated)</span>
                <input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full h-[36px] rounded border px-2.5 py-0 text-xs leading-normal"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                />
              </label>
            </div>

            <label className="space-y-1 text-xs block">
              <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Purpose &amp; UI context</span>
              <input
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full min-h-[36px] rounded border px-2.5 text-xs"
                style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
              />
            </label>

            <label className="space-y-1 text-xs block">
              <span className="font-mono" style={{ color: "var(--ink-muted)" }}>Style hints / metaphor notes</span>
              <input
                value={hints}
                onChange={(e) => setHints(e.target.value)}
                className="w-full min-h-[36px] rounded border px-2.5 text-xs"
                style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
              />
            </label>

            {/* Reference Image Upload */}
            <div className="rounded-md border border-dashed p-3 space-y-2" style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)" }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs" style={{ color: "var(--ink-secondary)" }}>
                  Reference image (optional trace overlay + vision input)
                </span>
                <label className="rounded border px-2.5 py-1 text-xs font-medium cursor-pointer" style={{ borderColor: "var(--line-strong)" }}>
                  Choose image
                  <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
                </label>
              </div>
              {refImage && (
                <div className="flex items-center gap-3">
                  <img src={refImage} alt="Reference trace" className="h-10 w-10 rounded border object-contain" style={{ borderColor: "var(--line)" }} />
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                      <span>Trace opacity</span>
                      <span>{Math.round(traceOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.8}
                      step={0.05}
                      value={traceOpacity}
                      onChange={(e) => setTraceOpacity(Number(e.target.value))}
                      className="w-full accent-[#0b7a6e]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRefImage("")}
                    className="rounded border px-2 py-1 text-xs cursor-pointer"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center gap-1 border-b pb-2" style={{ borderColor: "var(--line)" }}>
              <button
                type="button"
                onClick={() => setMode("blueprint")}
                className="min-h-[32px] rounded px-3 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: mode === "blueprint" ? "var(--ink)" : "transparent",
                  color: mode === "blueprint" ? "var(--bg)" : "var(--ink-secondary)",
                }}
              >
                Blueprint + Paste
              </button>
              <button
                type="button"
                onClick={() => setMode("spec")}
                className="min-h-[32px] rounded px-3 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: mode === "spec" ? "var(--ink)" : "transparent",
                  color: mode === "spec" ? "var(--bg)" : "var(--ink-secondary)",
                }}
              >
                Pebble Spec (1-&gt;6)
              </button>
              <button
                type="button"
                onClick={() => setMode("live")}
                className="min-h-[32px] rounded px-3 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: mode === "live" ? "var(--ink)" : "transparent",
                  color: mode === "live" ? "var(--bg)" : "var(--ink-secondary)",
                }}
              >
                Live AI {hasLiveProvider ? "(Ready)" : "(BYOK)"}
              </button>
            </div>

            {mode === "spec" ? (
              <div className="space-y-3">
                <p className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                  Author one canonical PebbleSpec (silhouette, cutouts, secondary, bulkAnchor, outline) and compile all 6 styles at once.
                </p>
                <textarea
                  value={specInput}
                  onChange={(e) => setSpecInput(e.target.value)}
                  rows={6}
                  className="w-full rounded border p-2.5 font-mono text-xs"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCompileSpec}
                    className="min-h-[34px] rounded px-3.5 text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                  >
                    Compile 6 Styles
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpecInput(JSON.stringify(STARTER_PEBBLE_SPEC, null, 2))}
                    className="min-h-[34px] rounded border px-3 text-xs font-medium cursor-pointer"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    Reset Sample Spec
                  </button>
                </div>
              </div>
            ) : mode === "blueprint" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                    1. Copy strict 6-style Foundry Prompt
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="min-h-[30px] rounded border px-3 text-xs font-medium cursor-pointer"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    {promptCopied ? "Copied Prompt" : "Copy Blueprint Prompt"}
                  </button>
                </div>
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={5}
                  placeholder="2. Paste returned 4-style JSON here..."
                  className="w-full rounded border p-2.5 font-mono text-xs"
                  style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleParseJson}
                    className="min-h-[34px] rounded px-3.5 text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                  >
                    Load JSON into Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setJsonInput(STARTER_CUSTOM_JSON)}
                    className="min-h-[34px] rounded border px-3 text-xs font-medium cursor-pointer"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    Load Sample
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-md border p-3.5 space-y-2.5" style={{ borderColor: "var(--line)", backgroundColor: "var(--bg)" }}>
                {hasLiveProvider ? (
                  <>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                      Live synthesis enabled via{" "}
                      <span className="font-mono font-semibold">
                        {foundryStatus.providers.gemini ? "GEMINI_API_KEY" : "OPENAI_API_KEY"}
                      </span>
                      . Generates all 4 variants using your brief and optional reference image.
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleLiveGenerate}
                      className="min-h-[38px] rounded px-4 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
                    >
                      {busy ? "Synthesizing 4 styles..." : "Generate 4 Styles"}
                    </button>
                  </>
                ) : (
                  <div className="space-y-1.5 text-xs" style={{ color: "var(--ink-secondary)" }}>
                    <p className="font-semibold" style={{ color: "var(--ink)" }}>No API key detected in .env.local</p>
                    <p>
                      Add <code className="font-mono">GEMINI_API_KEY=...</code> or{" "}
                      <code className="font-mono">OPENAI_API_KEY=...</code> to{" "}
                      <code className="font-mono">.env.local</code> and restart{" "}
                      <code className="font-mono">pnpm dev</code>, or use Blueprint mode right next to this tab.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Direct Variant SVG Editor */}
            <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--line)" }}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                  Live SVG tweak ({editVariant})
                </span>
                <div className="flex gap-1">
                  {ICON_VARIANTS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setEditVariant(v.id)}
                      className="rounded border px-2 py-0.5 font-mono text-xs cursor-pointer"
                      style={{
                        borderColor: editVariant === v.id ? "var(--ink)" : "var(--line)",
                        backgroundColor: editVariant === v.id ? "var(--ink)" : "transparent",
                        color: editVariant === v.id ? "var(--bg)" : "var(--ink-secondary)",
                      }}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={variants[editVariant]}
                onChange={(e) =>
                  setVariants((prev) => ({ ...prev, [editVariant]: e.target.value }))
                }
                rows={4}
                className="w-full rounded border p-2.5 font-mono text-xs"
                style={{ borderColor: "var(--line-strong)", backgroundColor: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
          </div>

          {/* Right Column: Live 4-Style Preview + Trace Overlay + Optical QA */}
          <div className="p-5 space-y-5" style={{ backgroundColor: "var(--surface-subtle)" }}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  Live 6-Style Preview (Light &amp; Dark)
                </span>
                <span className="font-mono text-xs tabular-nums" style={{ color: lint.passed ? "#0B7A6E" : "#DC2626" }}>
                  QA {lint.score}/100
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {ICON_VARIANTS.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-md border overflow-hidden"
                    style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)" }}
                  >
                    <div className="grid grid-cols-2">
                      <div className="relative flex items-center justify-center p-4" style={{ backgroundColor: "#FFFFFF", color: "#0F172A" }}>
                        {refImage && (
                          <img
                            src={refImage}
                            alt=""
                            className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-contain pointer-events-none"
                            style={{ opacity: traceOpacity }}
                          />
                        )}
                        <span className="pebble-svg grid-overlay-24 relative z-10 inline-flex h-12 w-12">
                          <PebbleGlyph markup={variants[v.id]} />
                        </span>
                      </div>
                      <div className="relative flex items-center justify-center p-4" style={{ backgroundColor: "#0D1117", color: "#F8FAFC" }}>
                        {refImage && (
                          <img
                            src={refImage}
                            alt=""
                            className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)] object-contain pointer-events-none"
                            style={{ opacity: traceOpacity }}
                          />
                        )}
                        <span className="pebble-svg grid-overlay-24 relative z-10 inline-flex h-12 w-12">
                          <PebbleGlyph markup={variants[v.id]} />
                        </span>
                      </div>
                    </div>
                    <div className="px-3 py-1.5 border-t flex items-center justify-between font-mono text-xs" style={{ borderColor: "var(--line)" }}>
                      <span>{v.label}</span>
                      <span style={{ color: "var(--ink-muted)" }}>24x24</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optical QA Linter Checklist + 16px Legibility Strip */}
            <div className="rounded-md border p-4 space-y-3" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface)" }}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                  Optical QA Linter (Anti-AI-Slop Gate)
                </span>
                <span className="font-mono text-xs font-semibold" style={{ color: lint.passed ? "#0B7A6E" : "#DC2626" }}>
                  {lint.passed ? "PASS" : "BLOCKED"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded border px-2 py-1.5" style={{ borderColor: "var(--line)" }}>
                  Primitives: {lint.metrics.maxElements}
                </div>
                <div className="rounded border px-2 py-1.5" style={{ borderColor: "var(--line)", color: lint.metrics.boundsOk ? "#0B7A6E" : "#DC2626" }}>
                  Bounds: {lint.metrics.boundsOk ? "OK" : "CLIP"}
                </div>
                <div className="rounded border px-2 py-1.5" style={{ borderColor: "var(--line)", color: lint.metrics.roundedGeometryOk ? "#0B7A6E" : "#D97706" }}>
                  Rounded: {lint.metrics.roundedGeometryOk ? "OK" : "CHECK"}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-xs block" style={{ color: "var(--ink-muted)" }}>
                  16px Legibility Check (Light / Dark)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center justify-around rounded border py-2" style={{ borderColor: "var(--line)", backgroundColor: "#FFFFFF", color: "#0F172A" }}>
                    {ICON_VARIANTS.map((v) => (
                      <span key={v.id} title={v.label} className="pebble-svg inline-flex h-4 w-4">
                        <PebbleGlyph markup={variants[v.id]} />
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-around rounded border py-2" style={{ borderColor: "var(--line)", backgroundColor: "#0D1117", color: "#F8FAFC" }}>
                    {ICON_VARIANTS.map((v) => (
                      <span key={v.id} title={v.label} className="pebble-svg inline-flex h-4 w-4">
                        <PebbleGlyph markup={variants[v.id]} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {lint.issues.length === 0 ? (
                <p className="text-xs" style={{ color: "#0B7A6E" }}>
                  All 6 variants pass XML structure, optical bounds, 16px legibility, XSS sanitization, and Pebblicons grammar rules.
                </p>
              ) : (
                <ul className="space-y-1 text-xs">
                  {lint.issues.map((issue, idx) => (
                    <li
                      key={`${issue.variant}-${idx}`}
                      className="font-mono"
                      style={{ color: issue.severity === "error" ? "#DC2626" : "#D97706" }}
                    >
                      [{issue.severity.toUpperCase()} / {issue.variant}] {issue.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {statusMsg && (
              <div
                className="rounded border px-3 py-2 text-xs font-mono"
                style={{
                  borderColor: statusMsg.kind === "ok" ? "#0B7A6E" : "#DC2626",
                  color: statusMsg.kind === "ok" ? "#0B7A6E" : "#DC2626",
                  backgroundColor: "var(--surface)",
                }}
              >
                {statusMsg.text}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded border px-4 text-xs font-medium cursor-pointer"
                style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy || !lint.passed}
                onClick={handleSave}
                className="min-h-[40px] rounded px-5 text-xs font-semibold cursor-pointer disabled:opacity-45"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
              >
                {foundryStatus.localWriteEnabled ? "Save to Catalog" : "Download Icon JSON"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
