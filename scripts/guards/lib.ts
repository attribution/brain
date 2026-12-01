/**
 * Shared helpers for the guards, the Part C report and the audit: they read the plugin folder,
 * plugin/attribution-brain/, and for the mirror audit the repository around it. Nothing here writes.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const PLUGIN_DIR = path.join(REPO_ROOT, "plugin", "attribution-brain");

export type ShippedFile = { rel: string; text: string; lines: number; words: number };

const TEXT_EXT = new Set([".md", ".py", ".sh", ".json", ""]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function lineCount(t: string): number {
  return t === "" ? 0 : t.split("\n").length - (t.endsWith("\n") ? 1 : 0);
}

export function wordCount(t: string): number {
  return t.split(/\s+/).filter(Boolean).length;
}

/** Every text file in the shipped plugin, relative to the plugin root, sorted. */
export function shippedFiles(): ShippedFile[] {
  return walk(PLUGIN_DIR)
    .filter((p) => TEXT_EXT.has(path.extname(p)))
    .map((p) => {
      const text = readFileSync(p, "utf8");
      return { rel: path.relative(PLUGIN_DIR, p).split(path.sep).join("/"), text, lines: lineCount(text), words: wordCount(text) };
    })
    .sort((a, b) => a.rel.localeCompare(b.rel));
}

/** Join hard-wrapped and blockquoted lines so a phrase split across lines ("must not\n> diverge") still matches. */
export function normalize(t: string): string {
  return t.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ");
}

export type Skill = {
  name: string;
  rel: string;
  description: string;
  allowedTools: string[];
  body: string;
  bodyLines: number;
  bodyWords: number;
};

export function shippedSkills(files = shippedFiles()): Skill[] {
  return files
    .filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f.rel))
    .map((f) => {
      const fm = matter(f.text);
      const body = fm.content.replace(/^\n/, "");
      return {
        name: String(fm.data.name),
        rel: f.rel,
        description: String(fm.data.description ?? ""),
        allowedTools: String(fm.data["allowed-tools"] ?? "").split(/\s+/).filter(Boolean),
        body,
        // Every line after the frontmatter's closing ---, a leading blank line included, so a deleted line is counted
        // once: stripping the leading blank made a header deletion read as two lines (the header and the blank after it).
        bodyLines: lineCount(fm.content),
        bodyWords: wordCount(body),
      };
    });
}

/** The 14-line path-translation block the build inserts under every skill's step 0. */
export const LOCATION_NOTE_RE = /> \*\*In this plugin \(generated\)\.\*\*[\s\S]*?\n(?!>)/;

export function stripLocationNote(body: string): string {
  return body.replace(LOCATION_NOTE_RE, "\n");
}

/** Deterministic PRNG so the citation sample is the same on every run. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mdTable(head: string[], rows: (string | number)[][]): string {
  // Numbers print with thousands separators: easier to read, and a bare six-digit count looks like a real id to the name check.
  const cell = (c: string | number) => (typeof c === "number" ? c.toLocaleString("en-US") : c.replace(/\|/g, "\\|"));
  const fmt = (r: (string | number)[]) => `| ${r.map(cell).join(" | ")} |`;
  return [fmt(head), `| ${head.map(() => "---").join(" | ")} |`, ...rows.map(fmt)].join("\n");
}

/** A count for prose, with thousands separators (see mdTable). */
export const n = (x: number): string => x.toLocaleString("en-US");

export function sum(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}
