/**
 * The brain's references to its own documents, read from the real brain text: every path a file of the plugin writes to
 * another document of the plugin, and every section it names. The generated-files test checks each one resolves to a file
 * in the plugin folder and each section to a heading of that file, so a pointer that no longer resolves fails the suite.
 * Nothing is written: `npm run brain-refs` prints the counts.
 *
 * One entry per (file, path as written, section):
 *   from      the file that makes the reference, by its path from the plugin root
 *   path      the path exactly as the brain writes it (`../../settings.md`, `../briefing/references/dating.md`,
 *             `skills/orientation/VERSION`)
 *   expect    the document it names, by its path from the plugin root (resolved from a skill's folder, as always-on's
 *             Paths paragraph says: drop a leading `../../`; `../<skill>/<rest>` is `skills/<skill>/<rest>`)
 *   section   the heading exactly as written in that document, when the reference names a section (by its heading or
 *             by its number), else null
 *
 * A path with a placeholder (`<brain>`), a folder, a customer's `*.local.md` file and a path with no extension are not
 * documents of the brain and are left out. Sorted by `from`, then `path`, then `section`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PLUGIN_DIR, PLUGIN_REL } from "./plugin-paths.js";

export type BrainRef = { from: string; path: string; expect: string; section: string | null };
export type BrainRefs = { version: string; refs: BrainRef[] };
export type Trees = { plugin: string };
export const REAL_TREES: Trees = { plugin: PLUGIN_DIR };

const walk = (d: string, base = d): string[] => existsSync(d)
  ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")])).sort()
  : [];

/** Every Markdown file of the brain, by its path from the plugin root. */
export function brainFiles(t: Trees = REAL_TREES): { rel: string; text: string }[] {
  return walk(t.plugin).filter((f) => f.endsWith(".md")).map((rel) => ({ rel, text: readFileSync(path.join(t.plugin, rel), "utf8") }));
}

/** always-on's conversion from the form a skill writes to the path from the plugin root; null for any other `../` form. */
export function convert(tok: string): string | null {
  if (tok.startsWith("../../")) return /^\.\.\/\.\.\/\.\./.test(tok) ? null : tok.slice(6);
  if (tok.startsWith("../")) return `skills/${tok.slice(3)}`;
  return tok;
}

/** A document's headings exactly as written (the text after the #s), outside fenced blocks. */
export function rawHeadings(text: string): string[] {
  return text.replace(/^```[\s\S]*?^```/gm, "").split("\n")
    .map((l) => /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(l)?.[1]).filter((h): h is string => h !== undefined);
}
const plain = (h: string) => h.replace(/[*`]/g, "").trim();

/** Whether a document of the brain is a file in the plugin. */
export function inPlugin(t: Trees, rel: string): boolean {
  const p = path.join(t.plugin, rel);
  return existsSync(p) && statSync(p).isFile();
}
function readDoc(t: Trees, rel: string): string | undefined {
  return inPlugin(t, rel) ? readFileSync(path.join(t.plugin, rel), "utf8") : undefined;
}

const PATH_REF = /(?<![\w.\/$}-])((?:\.\.\/)+[\w.\/<>*-]+|(?:skills|brains)\/[\w.\/<>*-]+)/g;
const SECTION_REF = /`((?:\.\.\/)*[\w.\/-]+\.md)`\)?,?\s+[Ss]ection\s+(?:"([^"]+)"|(\d+[a-z]?(?:\.\d+)*)\b)/g;
/** Hard-wrapped and blockquoted lines joined, so a reference split across lines still matches. */
const joined = (s: string) => s.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ");

export function brainRefs(t: Trees = REAL_TREES): BrainRefs {
  const version = (JSON.parse(readFileSync(path.join(t.plugin, ".claude-plugin", "plugin.json"), "utf8")) as { version: string }).version;
  const seen = new Map<string, BrainRef>();
  const add = (r: BrainRef) => seen.set(JSON.stringify([r.from, r.path, r.section]), r);
  for (const f of brainFiles(t)) {
    for (const m of f.text.matchAll(PATH_REF)) {
      const tok = m[1].replace(/[.,;:)*]+$/, "");
      if (/[<>*]/.test(tok) || tok.endsWith("/") || tok.endsWith(".local.md") || !/(\.\w+|\/VERSION|\/LICENSE)$/.test(tok)) continue;
      const expect = convert(tok);
      if (expect === null) continue;
      add({ from: f.rel, path: tok, expect, section: null });
    }
    for (const m of joined(f.text).matchAll(SECTION_REF)) {
      const expect = convert(m[1]);
      if (expect === null) continue;
      const doc = readDoc(t, expect);
      const hs = doc === undefined ? [] : rawHeadings(doc);
      const heading = m[2] !== undefined
        ? hs.find((h) => plain(h) === m[2])
        : hs.find((h) => plain(h).startsWith(`${m[3]}.`) || plain(h).startsWith(`${m[3]} `));
      // A section that matches no heading is recorded as written, so the test names it instead of dropping it.
      add({ from: f.rel, path: m[1], expect, section: heading ?? (m[2] ?? m[3]) });
    }
  }
  const refs = [...seen.values()].sort((a, b) =>
    a.from.localeCompare(b.from) || a.path.localeCompare(b.path) || (a.section ?? "").localeCompare(b.section ?? ""));
  return { version, refs };
}

/**
 * A named pointer: (`<path>`, <Name>), the brain's usual way to point at one part of a document. The name is a heading
 * or a bold run-in of that document;
 * a "; ..." or ": ..." after the name qualifies it. Checked by the generated-files test, so a part that moves to another
 * document fails here instead of sending the brain to a document that no longer holds it.
 */
export type NamedRef = { from: string; path: string; expect: string; name: string };
const NAMED_REF = /\(`((?:\.\.\/)*[\w.\/-]+\.md)`,\s+([A-Z][^()`]{2,120}?)\)/g;

export function namedRefs(t: Trees = REAL_TREES): NamedRef[] {
  const out: NamedRef[] = [];
  for (const f of brainFiles(t)) {
    for (const m of joined(f.text).matchAll(NAMED_REF)) {
      const expect = convert(m[1]);
      if (expect === null || /^Section\b/.test(m[2])) continue;
      out.push({ from: f.rel, path: m[1], expect, name: m[2].trim().replace(/\.$/, "") });
    }
  }
  return out;
}

/**
 * The names a named pointer may use for a document: its headings, its bold run-ins and its rule codes (`DF-STEP`), as
 * plain text, and "step <n>" for each numbered item (a step of a protocol kept in its own document).
 */
export function partNames(text: string): string[] {
  const body = joined(text.replace(/^```[\s\S]*?^```/gm, ""));
  const bold = [...body.matchAll(/\*\*([^*]+?)\*\*/g)].map((m) => m[1]);
  const codes = [...text.matchAll(/`([A-Z]{2,}(?:-[A-Z]+)+)`/g)].map((m) => m[1]);
  const steps = [...text.matchAll(/^\s*(\d+[a-z]?)\.\s/gm)].map((m) => `step ${m[1]}`);
  return [...rawHeadings(text), ...bold, ...codes, ...steps].map((n) => plain(n).replace(/[.:]$/, "").trim()).filter((n) => n.length > 2);
}

/**
 * Whether a pointer's name names a part. The name's qualifier (from its first ";" or ": ") is dropped; then the name
 * and a part match when one is the other or starts the other at a word boundary ("File locations" names "File
 * locations in folder terms, on a local surface only"; "Protocol" names "Protocol step 2"). A name ending "step <n>"
 * matches a numbered item; "<A> and <B>" matches when both do.
 */
export function namesPart(name: string, parts: string[]): boolean {
  const n = name.split(/;|: /)[0].trim().toLowerCase();
  const lower = parts.map((p) => p.toLowerCase());
  const starts = (long: string, short: string) => long.startsWith(short) && /^(?:$|[\s.,;:—(-])/.test(long.slice(short.length));
  if (lower.some((q) => starts(n, q) || starts(q, n))) return true;
  const step = /\bstep (\d+[a-z]?)$/.exec(n);
  if (step && lower.includes(`step ${step[1]}`)) return true;
  const both = n.split(" and ");
  return both.length === 2 && both.every((b) => b.length > 2 && namesPart(b, parts));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const r = brainRefs();
  const broken = r.refs.filter((x) => !inPlugin(REAL_TREES, x.expect));
  console.log(`brain refs: ${r.refs.length} references from ${new Set(r.refs.map((x) => x.from)).size} files, version ${r.version}, plugin ${PLUGIN_REL}; ${broken.length} unresolved`);
  for (const b of broken) console.log(`  unresolved: ${b.from}: ${b.path}`);
  if (broken.length) process.exitCode = 1;
}
