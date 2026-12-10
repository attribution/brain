/**
 * served-refs.json: every reference the brain's text makes to a document of the brain, for the Attribution MCP's
 * cross-repository test (it calls get_brain_doc with each `path` and `section` and expects the text of `expect`).
 * Written from the real brain text, never by hand: `npm run served-refs` writes it, and the generated-files test fails
 * when the committed file differs from what this builder writes.
 *
 * One entry per (file, path as written, section):
 *   from      the file that makes the reference, by its path from the plugin root
 *   path      the path exactly as the brain writes it (`../../settings.md`, `../briefing/references/dating.md`,
 *             `skills/orientation/VERSION`)
 *   expect    the document it names, by its path from the plugin root (always-on's conversion: drop a leading
 *             `../../`; `../<skill>/<rest>` is `skills/<skill>/<rest>`)
 *   section   the heading exactly as written in that document, when the reference names a section (by its heading or
 *             by its number), else null
 *   resident  true when `expect` stays a file in the plugin (the MCP refuses it with "a file in the plugin itself")
 *
 * A path with a placeholder (`<brain>`), a folder, a customer's `*.local.md` file and a path with no extension are not
 * documents of the brain and are left out. Sorted by `from`, then `path`, then `section`, so a diff is readable.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PLUGIN_DIR, PLUGIN_REL, REPO_ROOT, SERVED_DIR } from "./plugin-paths.js";

export const SERVED_REFS = "served-refs.json";

export type ServedRef = { from: string; path: string; expect: string; section: string | null; resident: boolean };
export type ServedRefs = { version: string; refs: ServedRef[] };
export type Trees = { plugin: string; served: string; quickstart: string };
export const REAL_TREES: Trees = { plugin: PLUGIN_DIR, served: SERVED_DIR, quickstart: path.join(REPO_ROOT, "QUICKSTART.md") };

const walk = (d: string, base = d): string[] => existsSync(d)
  ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")])).sort()
  : [];

/** Every Markdown file of the brain, by its path from the plugin root, with the tree that holds it. */
export function brainFiles(t: Trees = REAL_TREES): { rel: string; resident: boolean; text: string }[] {
  const of = (root: string, resident: boolean) => walk(root).filter((f) => f.endsWith(".md"))
    .map((rel) => ({ rel, resident, text: readFileSync(path.join(root, rel), "utf8") }));
  const qs = existsSync(t.quickstart) ? [{ rel: "QUICKSTART.md", resident: false, text: readFileSync(t.quickstart, "utf8") }] : [];
  return [...of(t.plugin, true), ...of(t.served, false), ...qs];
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

/** Where a file of the brain is: in the plugin (resident), served, or nowhere. */
function locate(t: Trees, rel: string): "plugin" | "served" | null {
  if (rel === "QUICKSTART.md") return existsSync(t.quickstart) ? "served" : null;
  const isFile = (p: string) => existsSync(p) && statSync(p).isFile();
  if (isFile(path.join(t.plugin, rel))) return "plugin";
  if (isFile(path.join(t.served, rel))) return "served";
  return null;
}
function readDoc(t: Trees, rel: string): string | undefined {
  const where = locate(t, rel);
  if (where === null) return undefined;
  return readFileSync(rel === "QUICKSTART.md" ? t.quickstart : path.join(where === "plugin" ? t.plugin : t.served, rel), "utf8");
}

const PATH_REF = /(?<![\w.\/$}-])((?:\.\.\/)+[\w.\/<>*-]+|(?:skills|brains)\/[\w.\/<>*-]+)/g;
const SECTION_REF = /`((?:\.\.\/)*[\w.\/-]+\.md)`\)?,?\s+[Ss]ection\s+(?:"([^"]+)"|(\d+[a-z]?(?:\.\d+)*)\b)/g;
/** Hard-wrapped and blockquoted lines joined, so a reference split across lines still matches. */
const joined = (s: string) => s.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ");

export function servedRefs(t: Trees = REAL_TREES): ServedRefs {
  const version = (JSON.parse(readFileSync(path.join(t.plugin, ".claude-plugin", "plugin.json"), "utf8")) as { version: string }).version;
  const seen = new Map<string, ServedRef>();
  const add = (r: ServedRef) => seen.set(JSON.stringify([r.from, r.path, r.section]), r);
  for (const f of brainFiles(t)) {
    for (const m of f.text.matchAll(PATH_REF)) {
      const tok = m[1].replace(/[.,;:)*]+$/, "");
      if (/[<>*]/.test(tok) || tok.endsWith("/") || tok.endsWith(".local.md") || !/(\.\w+|\/VERSION|\/LICENSE)$/.test(tok)) continue;
      const expect = convert(tok);
      if (expect === null) continue;
      add({ from: f.rel, path: tok, expect, section: null, resident: locate(t, expect) === "plugin" });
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
      add({ from: f.rel, path: m[1], expect, section: heading ?? (m[2] ?? m[3]), resident: locate(t, expect) === "plugin" });
    }
  }
  const refs = [...seen.values()].sort((a, b) =>
    a.from.localeCompare(b.from) || a.path.localeCompare(b.path) || (a.section ?? "").localeCompare(b.section ?? ""));
  return { version, refs };
}

/**
 * A named pointer: (`<path>`, <Name>), the brain's usual way to point at one part of a document. The name is a heading
 * or a bold run-in of that document (a bold run-in cannot be fetched by `section`, so these are not in served-refs.json);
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

/** One reference per line, so a diff of the committed file reads line by line. */
export function renderRefs(r: ServedRefs): string {
  return `{ "version": ${JSON.stringify(r.version)},\n  "refs": [\n${r.refs.map((x) => `    ${JSON.stringify(x)}`).join(",\n")}\n  ] }\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const r = servedRefs();
  writeFileSync(path.join(REPO_ROOT, SERVED_REFS), renderRefs(r));
  console.log(`served refs: ${r.refs.length} references from ${new Set(r.refs.map((x) => x.from)).size} files, version ${r.version}, plugin ${PLUGIN_REL}`);
}
