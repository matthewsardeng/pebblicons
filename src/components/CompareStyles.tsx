import { useMemo, useState } from "react";
import { ICON_VARIANTS, type IconDefinition, type IconVariant } from "../types/icon";
import { PebbleGlyph } from "./PebbleGlyph";

const FLAGSHIP_40_IDS = [
  "heart", "bell", "camera", "home", "rocket",
  "check-square", "message", "umbrella", "key", "gift",
  "music", "folder", "upload", "clock", "feather",
  "shopping-cart", "star", "mail", "leaf", "download",
  "coffee", "headphones", "globe", "send", "trophy",
  "moon", "calendar", "glasses", "door", "bone",
  "eye", "briefcase", "lock", "bookmark", "cube",
  "bug", "sailboat", "palette", "robot", "droplet",
];

interface CompareStylesProps {
  icons: IconDefinition[];
  darkMode: boolean;
  onSelectIcon: (icon: IconDefinition, variant: IconVariant) => void;
  onBrowseAll: () => void;
}

export function CompareStyles({
  icons,
  darkMode,
  onSelectIcon,
  onBrowseAll,
}: CompareStylesProps) {
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const sampleIcons = useMemo(() => {
    const map = new Map(icons.map((i) => [i.id, i]));
    if (shuffleSeed === 0) {
      const picked: IconDefinition[] = [];
      for (const id of FLAGSHIP_40_IDS) {
        const hit = map.get(id);
        if (hit) picked.push(hit);
      }
      if (picked.length < 40) {
        for (const ic of icons) {
          if (picked.length >= 40) break;
          if (!picked.some((p) => p.id === ic.id)) picked.push(ic);
        }
      }
      return picked;
    }

    const pool = [...icons];
    let s = shuffleSeed * 9301 + 49297;
    for (let i = pool.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 40);
  }, [icons, shuffleSeed]);

  return (
    <section className="wrap py-5 space-y-6">
      <div
        className="rounded-[28px] p-5 sm:p-8 space-y-6"
        style={{ backgroundColor: "var(--card)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-[26px] font-semibold tracking-[-0.02em] leading-tight">
              Six styles, one drawing.
            </h1>
            <p className="text-[14px]" style={{ color: "var(--muted)" }}>
              The same 40 icons in every style.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShuffleSeed((s) => s + 1)}
              className="pill h-10 px-4"
              style={{ backgroundColor: "var(--bg)", color: "var(--ink)" }}
            >
              Shuffle 40
            </button>
            <button
              type="button"
              onClick={onBrowseAll}
              className="pill pill-ink h-10 px-4"
            >
              Browse all icons
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {ICON_VARIANTS.map((v) => (
            <div
              key={v.id}
              className="rounded-[20px] p-4 flex flex-col justify-between gap-4"
              style={{ backgroundColor: "var(--bg)" }}
            >
              <div className="grid grid-cols-5 gap-1.5">
                {sampleIcons.map((icon) => (
                  <button
                    key={`${v.id}-${icon.id}`}
                    type="button"
                    onClick={() => onSelectIcon(icon, v.id)}
                    title={`${icon.name} (${v.label})`}
                    aria-label={`Inspect ${icon.name} in ${v.label}`}
                    className="flex aspect-square items-center justify-center rounded-[8px] transition-transform hover:scale-115 cursor-pointer"
                    style={{
                      color: darkMode ? "#F2F2EF" : "#0B0B0B",
                    }}
                  >
                    <span className="pebble-svg inline-flex h-[18px] w-[18px]">
                      <PebbleGlyph markup={icon.variants[v.id]} />
                    </span>
                  </button>
                ))}
              </div>
              <p
                className="text-center text-[12px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                {v.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
