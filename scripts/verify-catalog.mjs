import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const tsxBin = path.join(
  rootDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "tsx.cmd" : "tsx",
);

const verifyCode = `
import { ALL_ICONS } from "../src/data/icons/index.ts";
import { ALL_VARIANTS } from "../src/types/icon.ts";
import { lintIconDefinition } from "../src/lib/optical-linter.ts";

const seen = new Set<string>();
const duplicates: string[] = [];
const byCategory: Record<string, number> = {};
let errors = 0;
let warns = 0;
let variants = 0;

for (const icon of ALL_ICONS) {
  if (seen.has(icon.id)) duplicates.push(icon.id);
  seen.add(icon.id);
  byCategory[icon.category] = (byCategory[icon.category] ?? 0) + 1;
  variants += ALL_VARIANTS.length;
  const report = lintIconDefinition(icon);
  for (const issue of report.issues) {
    if (issue.severity === "error") {
      errors++;
      console.error(\`ERROR [\${icon.id}.\${issue.variant}]: \${issue.message}\`);
    } else {
      warns++;
      console.warn(\`WARN  [\${icon.id}.\${issue.variant}]: \${issue.message}\`);
    }
  }
}

console.log(JSON.stringify({
  icons: ALL_ICONS.length,
  variants,
  duplicates,
  errors,
  warns,
  categories: Object.keys(byCategory).length,
  byCategory,
}, null, 2));

if (ALL_ICONS.length < 1000) {
  console.error(\`Expected at least 1000 icons, found \${ALL_ICONS.length}.\`);
  process.exit(1);
}

if (duplicates.length > 0 || errors > 0) {
  process.exit(1);
}
`;

const tmpScript = path.join(rootDir, "scripts", ".tmp-verify.ts");
try {
  fs.writeFileSync(tmpScript, verifyCode, "utf8");
  execFileSync(tsxBin, [tmpScript], { cwd: rootDir, stdio: "inherit" });
} finally {
  if (fs.existsSync(tmpScript)) fs.unlinkSync(tmpScript);
}

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "dist-catalog") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full));
    else if (/\.(ts|tsx|mjs|css|html|md)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const emFiles = [];
for (const file of walk(rootDir)) {
  const txt = fs.readFileSync(file, "utf8");
  if (txt.includes("\u2014")) emFiles.push(path.relative(rootDir, file));
}
if (emFiles.length > 0) {
  console.error("Em dashes found in:", emFiles);
  process.exit(1);
}
