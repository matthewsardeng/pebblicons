import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { loadEnv } from "vite";
import { ALL_VARIANTS, type IconCategory, type IconDefinition, type IconVariant } from "../src/types/icon";
import { isValidIconSlug, sanitizeSvgInner } from "../src/lib/svg-sanitize";
import { lintIconDefinition } from "../src/lib/optical-linter";
import { buildFoundryBlueprintPrompt } from "../src/lib/prompt-blueprint";

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const maxBytes = 6 * 1024 * 1024; // 6 MB cap for optional reference image uploads
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Request payload too large (max 6 MB)"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? (JSON.parse(text) as Record<string, unknown>) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const m = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  return { mimeType: m[1] === "image/jpg" ? "image/jpeg" : m[1], base64: m[2] };
}

function sanitizeIncomingIcon(raw: Record<string, unknown>): {
  ok: boolean;
  icon?: IconDefinition;
  error?: string;
} {
  const id = String(raw.id ?? "").trim();
  const name = String(raw.name ?? "").trim();
  const category = (String(raw.category ?? "custom").trim() || "custom") as IconCategory;
  const purpose = String(raw.purpose ?? `${name} icon`).trim();
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  if (!isValidIconSlug(id)) {
    return { ok: false, error: `Invalid icon slug "${id}". Use lowercase kebab-case.` };
  }
  if (!name) {
    return { ok: false, error: "Icon name is required." };
  }

  const rawVariants = (raw.variants ?? {}) as Record<string, unknown>;
  const variants: Record<IconVariant, string> = {
    line: "",
    solid: "",
    "two-tone": "",
    colour: "",
    hybrid: "",
    bulk: "",
  };

  for (const key of ALL_VARIANTS) {
    const check = sanitizeSvgInner(String(rawVariants[key] ?? ""));
    if (!check.ok) {
      return { ok: false, error: `Variant "${key}": ${check.error}` };
    }
    variants[key] = check.inner;
  }

  const rawMulti = (raw.multiColor ?? {}) as Record<string, unknown>;
  const icon: IconDefinition = {
    id,
    name,
    category,
    tags: tags.length ? tags : [id],
    purpose,
    multiColor: {
      light: typeof rawMulti.light === "string" && /^#[0-9a-fA-F]{6}$/.test(rawMulti.light)
        ? rawMulti.light
        : "#0B7A6E",
      dark: typeof rawMulti.dark === "string" && /^#[0-9a-fA-F]{6}$/.test(rawMulti.dark)
        ? rawMulti.dark
        : "#2DD4BF",
    },
    isCustom: true,
    variants,
  };

  return { ok: true, icon };
}

function readCustomIcons(customPath: string): IconDefinition[] {
  if (!fs.existsSync(customPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(customPath, "utf8"));
    return Array.isArray(parsed) ? (parsed as IconDefinition[]) : [];
  } catch {
    return [];
  }
}

function writeCustomIcons(customPath: string, icons: IconDefinition[]): void {
  const dir = path.dirname(customPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${customPath}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(icons, null, 2)}\n`, "utf8");
  fs.renameSync(tmpPath, customPath);
}

export function foundryApiPlugin(): Plugin {
  return {
    name: "pebblicons-foundry-api",
    configureServer(server) {
      const rootDir = server.config.root;
      const customPath = path.join(rootDir, "src", "data", "icons", "custom.json");

      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (!url.startsWith("/api/")) {
          next();
          return;
        }

        const env = loadEnv(server.config.mode, rootDir, "");
        const geminiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || "";
        const openaiKey = env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || "";

        try {
          if (req.method === "GET" && url === "/api/foundry/status") {
            sendJson(res, 200, {
              localWriteEnabled: true,
              providers: {
                gemini: Boolean(geminiKey),
                openai: Boolean(openaiKey),
              },
            });
            return;
          }

          if (req.method === "POST" && url === "/api/icons/save") {
            const body = await readJsonBody(req);
            const sanitized = sanitizeIncomingIcon(body);
            if (!sanitized.ok || !sanitized.icon) {
              sendJson(res, 400, { ok: false, error: sanitized.error ?? "Invalid icon payload" });
              return;
            }
            const report = lintIconDefinition(sanitized.icon);
            if (!report.passed) {
              sendJson(res, 400, {
                ok: false,
                error: "Icon failed Optical QA Linter checks.",
                report,
              });
              return;
            }
            const existing = readCustomIcons(customPath);
            const idx = existing.findIndex((i) => i.id === sanitized.icon!.id);
            if (idx >= 0) {
              existing[idx] = sanitized.icon;
            } else {
              existing.push(sanitized.icon);
            }
            writeCustomIcons(customPath, existing);
            sendJson(res, 200, { ok: true, icon: sanitized.icon, report });
            return;
          }

          if (req.method === "POST" && url === "/api/icons/delete") {
            const body = await readJsonBody(req);
            const id = String(body.id ?? "").trim();
            if (!isValidIconSlug(id)) {
              sendJson(res, 400, { ok: false, error: "Invalid icon slug." });
              return;
            }
            const existing = readCustomIcons(customPath);
            const filtered = existing.filter((i) => i.id !== id);
            writeCustomIcons(customPath, filtered);
            sendJson(res, 200, { ok: true, removed: existing.length - filtered.length });
            return;
          }

          if (req.method === "POST" && url === "/api/icons/generate") {
            const body = await readJsonBody(req);
            const requestedProvider = String(body.provider ?? "auto");
            const useGemini =
              requestedProvider === "gemini" ||
              (requestedProvider === "auto" && Boolean(geminiKey));
            const useOpenai =
              !useGemini &&
              (requestedProvider === "openai" ||
                (requestedProvider === "auto" && Boolean(openaiKey)));

            if (!useGemini && !useOpenai) {
              sendJson(res, 400, {
                ok: false,
                error:
                  "No API key configured. Add GEMINI_API_KEY or OPENAI_API_KEY to .env.local, or use Blueprint Prompt mode.",
              });
              return;
            }

            const refDataUrl =
              typeof body.referenceImageDataUrl === "string"
                ? body.referenceImageDataUrl
                : "";
            const parsedImage = refDataUrl ? parseDataUrl(refDataUrl) : null;

            const prompt = buildFoundryBlueprintPrompt({
              name: String(body.name ?? "Custom Icon"),
              id: String(body.id ?? "custom-icon"),
              category: (String(body.category ?? "custom") as IconCategory),
              purpose: String(body.purpose ?? ""),
              tags: String(body.tags ?? ""),
              hints: String(body.hints ?? ""),
              hasReferenceImage: Boolean(parsedImage),
            });

            let generatedText = "";
            if (useGemini) {
              const parts: Array<Record<string, unknown>> = [{ text: prompt }];
              if (parsedImage) {
                parts.push({
                  inline_data: {
                    mime_type: parsedImage.mimeType,
                    data: parsedImage.base64,
                  },
                });
              }
              const apiRes = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    contents: [{ parts }],
                    generationConfig: {
                      responseMimeType: "application/json",
                      temperature: 0.4,
                    },
                  }),
                },
              );
              if (!apiRes.ok) {
                sendJson(res, 502, {
                  ok: false,
                  error: `Gemini API returned HTTP ${apiRes.status}.`,
                });
                return;
              }
              const data = (await apiRes.json()) as {
                candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
              };
              generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
            } else {
              const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
              if (parsedImage) {
                content.push({
                  type: "image_url",
                  image_url: { url: refDataUrl },
                });
              }
              const apiRes = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${openaiKey}`,
                },
                body: JSON.stringify({
                  model: "gpt-4o-mini",
                  response_format: { type: "json_object" },
                  temperature: 0.4,
                  messages: [{ role: "user", content }],
                }),
              });
              if (!apiRes.ok) {
                sendJson(res, 502, {
                  ok: false,
                  error: `OpenAI API returned HTTP ${apiRes.status}.`,
                });
                return;
              }
              const data = (await apiRes.json()) as {
                choices?: Array<{ message?: { content?: string } }>;
              };
              generatedText = data.choices?.[0]?.message?.content ?? "";
            }

            if (!generatedText.trim()) {
              sendJson(res, 502, { ok: false, error: "Provider returned empty output." });
              return;
            }

            let parsedJson: Record<string, unknown>;
            try {
              parsedJson = JSON.parse(generatedText) as Record<string, unknown>;
            } catch {
              sendJson(res, 502, { ok: false, error: "Provider output was not valid JSON." });
              return;
            }

            const sanitized = sanitizeIncomingIcon(parsedJson);
            if (!sanitized.ok || !sanitized.icon) {
              sendJson(res, 422, {
                ok: false,
                error: sanitized.error ?? "Generated icon failed sanitization.",
              });
              return;
            }

            const report = lintIconDefinition(sanitized.icon);
            sendJson(res, 200, {
              ok: true,
              provider: useGemini ? "gemini" : "openai",
              icon: sanitized.icon,
              report,
            });
            return;
          }

          sendJson(res, 404, { ok: false, error: `Unknown endpoint: ${url}` });
        } catch (err) {
          sendJson(res, 500, {
            ok: false,
            error: err instanceof Error ? err.message : "Internal Foundry API error",
          });
        }
      });
    },
  };
}
