/**
 * Sections 4 and 5: mirror audit and surface matrix.
 *
 * Mirrors: every "must not diverge" sentence in the source repository and in the shipped plugin, and the
 * carriers of the always-on block (files that hold a full or condensed copy of it).
 * Surfaces: per shipped skill, how much of its text explains a surface branch to the model, and which MCP
 * tool-name prefix its allowed-tools names.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT, mdTable, normalize, shippedFiles, shippedSkills, sum } from "./lib.js";

const SOURCE_ROOTS = ["CLAUDE.md", "README.md", "brains", "plugin", "docs/dev"];

function walk(p: string): string[] {
  if (!existsSync(p)) return [];
  if (!statSync(p).isDirectory()) return [p];
  return readdirSync(p).flatMap((n) => walk(path.join(p, n)));
}

function sentencesWith(text: string, re: RegExp): string[] {
  const t = normalize(text);
  const out: string[] = [];
  for (const m of t.matchAll(re)) {
    const at = m.index!;
    const start = Math.max(t.lastIndexOf(". ", at) + 2, at - 160);
    out.push(t.slice(start, at + m[0].length).replace(/[*`]/g, "").trim());
  }
  return out;
}

const DIVERGE = /must\s+not\s+diverge/gi;

export function mirrorReport(): string {
  const src = SOURCE_ROOTS.flatMap((r) => walk(path.join(REPO_ROOT, r)))
    .filter((p) => p.endsWith(".md"))
    .map((p) => ({ rel: path.relative(REPO_ROOT, p), hits: sentencesWith(readFileSync(p, "utf8"), DIVERGE) }))
    .filter((f) => f.hits.length);
  const shipped = shippedFiles()
    .map((f) => ({ rel: `plugin/attribution-brain/${f.rel}`, hits: sentencesWith(f.text, DIVERGE) }))
    .filter((f) => f.hits.length);
  const all = [...src, ...shipped].sort((a, b) => b.hits.length - a.hits.length);
  const carriers = [
    ["plugin/attribution-brain/always-on.md", "ALWAYS-ON disciplines"],
  ].map(([label, anchor]) => {
    const file = label.split(" ")[0];
    const p = path.join(REPO_ROOT, file);
    const t = existsSync(p) ? readFileSync(p, "utf8") : "";
    return [label, existsSync(p) ? t.split("\n").length : "missing", t.replace(/\s+/g, " ").includes(anchor) ? "yes" : "no"];
  });
  return [
    `"must not diverge" sentences: ${sum(all.map((f) => f.hits.length))} across ${all.length} files (source and shipped).`,
    "",
    mdTable(["File", "Sentences"], all.map((f) => [f.rel, f.hits.length])),
    "",
    "Carriers of the always-on rules (a full or condensed copy):",
    "",
    mdTable(["Carrier", "Lines", "Anchor found"], carriers),
  ].join("\n");
}

const BRANCHES: { label: string; re: RegExp }[] = [
  { label: "in Claude chat", re: /\bin (?:Claude )?chat\b/gi },
  { label: "Claude Code / Cowork", re: /\bClaude Code\b|\bCowork\b/g },
  { label: "local surface", re: /\blocal surface\b/gi },
  { label: "scheduled run", re: /\bscheduled (?:run|task)s?\b/gi },
  { label: "/mnt/skills path", re: /\/mnt\/skills\//g },
  { label: "CLAUDE_SKILL_DIR", re: /CLAUDE_SKILL_DIR/g },
  { label: "CLAUDE_PLUGIN_ROOT", re: /CLAUDE_PLUGIN_ROOT/g },
  { label: "source repository", re: /source repository/gi },
];

export function surfaceReport(): string {
  const skills = shippedSkills();
  const rows = skills.map((s) => {
    const t = normalize(s.body);
    const counts = BRANCHES.map((b) => (t.match(b.re) ?? []).length);
    return { name: s.name, counts, total: sum(counts) };
  }).sort((a, b) => b.total - a.total);
  const prefixes = new Map<string, number>();
  let renderAllows = 0;
  for (const s of skills) {
    for (const t of s.allowedTools) {
      if (t.startsWith("mcp__")) {
        const p = t.replace(/__[^_]+(?:_[^_]+)*$/, "__*");
        prefixes.set(p, (prefixes.get(p) ?? 0) + 1);
      } else if (t.includes("render.py")) renderAllows++; // none today
    }
  }
  const roots = shippedFiles().filter((f) => !f.rel.startsWith("skills/") && f.rel.endsWith(".md"));
  const rootBranch = sum(roots.map((f) => sum(BRANCHES.map((b) => (normalize(f.text).match(b.re) ?? []).length))));
  return [
    `Surface-branch mentions in skill bodies: ${sum(rows.map((r) => r.total))}; in root documents: ${rootBranch}.`,
    "",
    mdTable(["Skill", ...BRANCHES.map((b) => b.label), "Total"], rows.map((r) => [r.name, ...r.counts, r.total])),
    "",
    "allowed-tools entries by prefix (every skill's frontmatter):",
    "",
    mdTable(["Prefix", "Entries"], [...prefixes.entries(), ["Bash(python3 ${CLAUDE_SKILL_DIR}/../../render.py ...)", renderAllows]]),
  ].join("\n");
}
