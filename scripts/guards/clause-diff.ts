/**
 * The clause classifier, for a change that rewrites the brain's text across many files (docs/architecture/testing.md,
 * "Diff classifiers"). A JSON list names the base commit and, per file, each clause: an old text and the new text that
 * replaces it, with why. A file is named from the repository root; the classifier reads the brain's three homes: the
 * plugin folder, the served documents and the Quickstart's source (QUICKSTART.md is written from it and checked by the
 * suite). Against that base:
 *   clause       a listed file whose only changes are its listed clauses, in order: each clause's old text found exactly
 *                once in the base, replaced by its new text
 *   frontmatter  no SKILL.md's frontmatter changes: a description change is measured by the listing check, not listed
 * Anything else is UNCLASSIFIED: an unlisted change in any file (the rules file included), a new or deleted file, a
 * clause left undone or whose old text is not once in the base.
 *
 *   npx tsx scripts/guards/clause-diff.ts --edits <list.json>            classify the tree against the list
 *   npx tsx scripts/guards/clause-diff.ts --edits <list.json> --apply    write the listed clauses onto the base's text
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PLUGIN_REL, REPO_ROOT, SERVED_REL } from "../plugin-paths.js";

/** A Markdown table; numbers print with thousands separators (a bare six-digit count looks like a real id to the name check). */
function mdTable(head: string[], rows: (string | number)[][]): string {
  const cell = (c: string | number) => (typeof c === "number" ? c.toLocaleString("en-US") : c.replace(/\|/g, "\\|"));
  const fmt = (r: (string | number)[]) => `| ${r.map(cell).join(" | ")} |`;
  return [fmt(head), `| ${head.map(() => "---").join(" | ")} |`, ...rows.map(fmt)].join("\n");
}
const n = (x: number): string => x.toLocaleString("en-US");

export type Clause = { id: string; file: string; old: string; new: string; why: string };
export type ClauseList = { description?: string; base: string; clauses: Clause[] };
export type Row = { file: string; cls: "clause" | "UNCLASSIFIED"; note: string };
/** The folders the classifier reads, from the repository root. */
export const ROOTS = [PLUGIN_REL, SERVED_REL, "docs/quickstart"];
/** Where the brain's files come from: the tree and the base, as path lists and as each file's text (null: absent). */
export type Sources = { tree: () => string[]; base: () => string[]; now: (rel: string) => string | null; was: (rel: string) => string | null };

/** The list named by `--edits <path>`, relative to the repository. */
export function editList(argv = process.argv): ClauseList {
  const at = argv.indexOf("--edits");
  if (at < 0 || !argv[at + 1]) throw new Error("name the clause list: --edits <list.json>");
  return JSON.parse(readFileSync(path.resolve(REPO_ROOT, argv[at + 1]), "utf8")) as ClauseList;
}
const count = (s: string, sub: string) => s.split(sub).length - 1;
const frontmatter = (s: string) => (s.startsWith("---\n") ? s.slice(0, s.indexOf("\n---", 4)) : "");

/** The base with the file's clauses applied in order, or why that cannot be done. */
export function expected(base: string, clauses: Clause[]): { text: string } | { fault: string } {
  let text = base;
  for (const c of clauses) {
    if (count(base, c.old) !== 1) return { fault: `${c.id}: the old text is ${count(base, c.old)} times in the base, not once` };
    if (count(text, c.old) !== 1) return { fault: `${c.id}: the old text is not once in the file after the earlier clauses` };
    text = text.replace(c.old, () => c.new);
  }
  return { text };
}

export function classify(list: ClauseList, now: (rel: string) => string | null, was: (rel: string) => string | null, rels: string[]): Row[] {
  const rows: Row[] = [];
  const byFile = new Map<string, Clause[]>();
  for (const c of list.clauses) byFile.set(c.file, [...(byFile.get(c.file) ?? []), c]);
  for (const rel of rels) {
    const a = was(rel), b = now(rel), cs = byFile.get(rel) ?? [];
    if (!cs.length) {
      if (a !== b) rows.push({ file: rel, cls: "UNCLASSIFIED", note: a === null ? "a new file" : b === null ? "a deleted file" : "changed, and the list asks nothing of it" });
      continue;
    }
    if (a === null || b === null) { rows.push({ file: rel, cls: "UNCLASSIFIED", note: "a listed file missing from the base or the tree" }); continue; }
    const e = expected(a, cs);
    if ("fault" in e) { rows.push({ file: rel, cls: "UNCLASSIFIED", note: e.fault }); continue; }
    if (e.text !== b) { rows.push({ file: rel, cls: "UNCLASSIFIED", note: a === b ? "a listed clause left undone" : "a change beyond the listed clauses" }); continue; }
    if (rel.endsWith("SKILL.md") && frontmatter(a) !== frontmatter(b)) { rows.push({ file: rel, cls: "UNCLASSIFIED", note: "the frontmatter changed (a description change is measured by the listing check)" }); continue; }
    rows.push({ file: rel, cls: "clause", note: cs.map((c) => c.id).join(", ") });
  }
  return rows;
}

const disk = (rel: string): string | null => { try { return readFileSync(path.join(REPO_ROOT, rel), "utf8"); } catch { return null; } };
const atBase = (base: string, rel: string): string | null => {
  try {
    return execFileSync("git", ["show", `${base}:${rel}`], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
};
/** Every file under the roots, from the repository root, so a change to an extensionless file (`VERSION`, `LICENSE`)
 * reaches a class too. */
function textFiles(): string[] {
  const walk = (d: string): string[] => readdirSync(d).flatMap((x) => {
    const p = path.join(d, x);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  return ROOTS.flatMap((r) => walk(path.join(REPO_ROOT, r))).map((p) => path.relative(REPO_ROOT, p).split(path.sep).join("/")).sort();
}
const gitSources = (list: ClauseList): Sources => ({
  tree: textFiles,
  base: () => execFileSync("git", ["ls-tree", "-r", "--name-only", list.base, "--", ...ROOTS.map((r) => `${r}/`)], { cwd: REPO_ROOT, encoding: "utf8" })
    .split("\n").filter(Boolean),
  now: disk,
  was: (rel) => atBase(list.base, rel),
});

export function classifyAll(list: ClauseList, src: Sources = gitSources(list)): Row[] {
  // Every listed path joins the union, so a listed file missing from both trees is rejected, not skipped.
  return classify(list, src.now, src.was, [...new Set([...src.base(), ...src.tree(), ...list.clauses.map((c) => c.file)])].sort());
}

export function report(rows: Row[], list: ClauseList): string {
  const bad = rows.filter((r) => r.cls === "UNCLASSIFIED");
  return [
    `clause diff: clause ${n(list.clauses.length)} in ${n(rows.filter((r) => r.cls === "clause").length)} files; UNCLASSIFIED ${n(bad.length)}.`,
    ...(bad.length ? ["", mdTable(["File", "Why"], bad.map((r) => [r.file, r.note]))] : []),
  ].join("\n");
}

export function apply(list: ClauseList): number {
  let written = 0;
  for (const file of new Set(list.clauses.map((c) => c.file))) {
    if (!ROOTS.some((r) => file.startsWith(`${r}/`)) || file.split("/").includes("..")) throw new Error(`${file}: not under ${ROOTS.join(", ")}`);
    const base = atBase(list.base, file);
    if (base === null) throw new Error(`${file}: not in the base`);
    const e = expected(base, list.clauses.filter((c) => c.file === file));
    if ("fault" in e) throw new Error(`${file}: ${e.fault}`);
    if (disk(file) !== e.text) { writeFileSync(path.join(REPO_ROOT, file), e.text); written++; }
  }
  return written;
}

const argv = process.argv;
if (argv[1] && path.resolve(argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (!argv.includes("--edits")) { console.error("clause diff: name the clause list, --edits <list.json>"); process.exit(2); }
  if (argv.includes("--apply")) { const list = editList(argv); console.log(`clause diff: ${apply(list)} files written from ${list.base}.`); }
  else { const list = editList(argv); const rows = classifyAll(list); console.log(report(rows, list)); process.exit(rows.some((r) => r.cls === "UNCLASSIFIED") ? 1 : 0); }
}
