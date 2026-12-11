/**
 * The clause classifier, for a change that rewrites shipped text across many plugin files (docs/architecture/testing.md,
 * "Diff classifiers"). A JSON list names the base commit and, per file, each clause: an old text and the new text that
 * replaces it, with why. Against that base:
 *   clause       a listed file whose only changes are its listed clauses, in order: each clause's old text found exactly
 *                once in the base, replaced by its new text
 *   frontmatter  no SKILL.md's frontmatter changes: a description change is measured by the listing check, not listed
 * Anything else is UNCLASSIFIED: an unlisted change in any file (a golden, the rules file and the hook included), a new
 * or deleted file, a clause left undone or whose old text is not once in the base. A listed clause classifies in any
 * file, so the list itself is where a reviewer sees that a golden, the rules file or the hook changes.
 *
 *   npx tsx scripts/guards/clause-diff.ts --edits <list.json>            classify the tree against the list
 *   npx tsx scripts/guards/clause-diff.ts --edits <list.json> --apply    write the listed clauses onto the base's text
 *   npx tsx scripts/guards/clause-diff.ts --selftest
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GOLDENS_DIR, PLUGIN_DIR, REPO_ROOT, SERVED_DIR, isGolden, mdTable, n, repoPath } from "./lib.js";

export type Clause = { id: string; file: string; old: string; new: string; why: string };
export type ClauseList = { description?: string; base: string; clauses: Clause[] };
export type Row = { file: string; cls: "clause" | "UNCLASSIFIED"; note: string };
/** Where the brain's files and the goldens come from: the tree and the base, as path lists (named as shippedFiles()
 * names them) and as each file's text (null: absent). */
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

const disk = (rel: string): string | null => { try { return readFileSync(path.join(REPO_ROOT, repoPath(rel)), "utf8"); } catch { return null; } };
const atBase = (base: string, file: string): string | null => {
  try {
    return execFileSync("git", ["show", `${base}:${file}`], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
};
/** Every file of a folder, so a change to an extensionless file (`VERSION`, `LICENSE`) reaches a class too. */
function textFiles(dir: string): string[] {
  const walk = (d: string): string[] => readdirSync(d).flatMap((x) => {
    const p = path.join(d, x);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  return walk(dir).map((p) => path.relative(dir, p).split(path.sep).join("/")).sort();
}
const gitSources = (list: ClauseList): Sources => ({
  tree: () => [...textFiles(PLUGIN_DIR), ...textFiles(SERVED_DIR), ...textFiles(GOLDENS_DIR).map((f) => `eval/goldens/${f}`)],
  base: () => execFileSync("git", ["ls-tree", "-r", "--name-only", list.base, "plugin/attribution-brain/", "served-docs/", "eval/goldens/"], { cwd: REPO_ROOT, encoding: "utf8" })
    .split("\n").filter(Boolean).map((f) => f.replace(/^(?:plugin\/attribution-brain|served-docs)\//, "")),
  now: disk,
  // A brain file at the base may sit in either tree, whichever held it then.
  was: (rel) => (isGolden(rel) ? atBase(list.base, rel) : atBase(list.base, `plugin/attribution-brain/${rel}`) ?? atBase(list.base, `served-docs/${rel}`)),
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
    const e = expected(atBase(list.base, repoPath(file))!, list.clauses.filter((c) => c.file === file));
    if ("fault" in e) throw new Error(`${file}: ${e.fault}`);
    if (disk(file) !== e.text) { writeFileSync(path.join(REPO_ROOT, repoPath(file)), e.text); written++; }
  }
  return written;
}

export function selftest(): { ok: boolean; out: string } {
  const A = "skills/a/SKILL.md", D = "doc.md", G = "eval/goldens/a/g.md";
  const base: Record<string, string> = {
    [A]: "---\nname: a\ndescription: Does a. Do not use for b.\n---\n\n# A\n\nStep one reads.\nStep two writes.\n",
    [D]: "# Doc\n\nOne rule here.\n",
    [G]: "<!-- g -->\nbody\n", "always-on.md": "1. **One.**\n", "hooks/h.sh": "echo\n",
  };
  const C1: Clause = { id: "one", file: A, old: "Step one reads.", new: "Step one reads, and prints its line.", why: "t" };
  const C2: Clause = { id: "two", file: D, old: "One rule here.", new: "One rule here, now two.", why: "t" };
  const L: ClauseList = { base: "x", clauses: [C1, C2] };
  const good = { ...base, [A]: base[A].replace(C1.old, C1.new), [D]: base[D].replace(C2.old, C2.new) };
  const go = (tree: Record<string, string>, list = L) =>
    classifyAll(list, { tree: () => Object.keys(tree), base: () => Object.keys(base), now: (r) => tree[r] ?? null, was: (r) => base[r] ?? null });
  const cases: [string, Row[], boolean][] = [
    ["the listed clauses, nothing else", go(good), true],
    ["two clauses in one file, in order", go({ ...good, [A]: good[A].replace("Step two writes.", "Step two writes once.") }, { ...L, clauses: [C1, { id: "three", file: A, old: "Step two writes.", new: "Step two writes once.", why: "t" }, C2] }), true],
    ["a clause left undone", go({ ...good, [D]: base[D] }), false],
    ["a change beyond the clause", go({ ...good, [A]: good[A].replace("# A", "# A!") }), false],
    ["an old text not in the base", go(good, { ...L, clauses: [{ ...C1, old: "Step zero." }, C2] }), false],
    ["an old text twice in the base", go(good, { ...L, clauses: [{ ...C1, old: "Step " }, C2] }), false],
    ["a description changed", go({ ...good, [A]: good[A].replace("Does a.", "Does a well.") }), false],
    ["a frontmatter change listed as a clause", ((c) => go({ ...good, [A]: good[A].replace(c.old, c.new) }, { ...L, clauses: [C1, c, C2] }))({ id: "fm", file: A, old: "Does a.", new: "Does a well.", why: "t" }), false],
    ["an unlisted file changed", go({ ...good, "skills/b/SKILL.md": "x\n" }), false],
    ["a golden changed", go({ ...good, [G]: "<!-- g -->\nbody!\n" }), false],
    ["the rules file changed", go({ ...good, "always-on.md": "1. **Two.**\n" }), false],
    ["a listed clause in the rules file", go({ ...good, "always-on.md": "1. **Two.**\n" }, { ...L, clauses: [C1, C2, { id: "r", file: "always-on.md", old: "One.", new: "Two.", why: "t" }] }), true],
    ["the hook changed", go({ ...good, "hooks/h.sh": "echo 1\n" }), false],
    ["a listed file in neither tree", go(good, { ...L, clauses: [C1, C2, { ...C2, id: "z", file: "z.md" }] }), false],
  ];
  const lines = cases.map(([name, v, ok]) => {
    const pass = v.length > 0 && (ok ? v.every((x) => x.cls !== "UNCLASSIFIED") : v.some((x) => x.cls === "UNCLASSIFIED"));
    return { pass, line: `${pass ? "pass" : "FAIL"}: ${name}: ${v.map((x) => x.cls).join(", ") || "no rows"}` };
  });
  return { ok: lines.every((l) => l.pass), out: lines.map((l) => l.line).join("\n") };
}

const argv = process.argv;
if (argv[1] && path.resolve(argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (!argv.includes("--selftest") && !argv.includes("--edits")) { console.error("clause diff: name the clause list, --edits <list.json>"); process.exit(2); }
  if (argv.includes("--selftest")) { const t = selftest(); console.log(t.out); process.exit(t.ok ? 0 : 1); }
  else if (argv.includes("--apply")) { const list = editList(argv); console.log(`clause diff: ${apply(list)} files written from ${list.base}.`); }
  else { const list = editList(argv); const rows = classifyAll(list); console.log(report(rows, list)); process.exit(rows.some((r) => r.cls === "UNCLASSIFIED") ? 1 : 0); }
}
