// Nothing points nowhere. The brain is two trees read as one: the plugin folder (plugin/attribution-brain/) and the
// served documents (served-docs/, plus QUICKSTART.md at the repository root), each named by its path from the plugin
// root. always-on.md teaches the one conversion from the forms a skill writes to that path: drop a leading `../../`;
// `../<skill>/<rest>` is `skills/<skill>/<rest>`. Every check here is a function of the roots it reads, so the "can it
// fail" tests at the bottom run the same functions on a temporary copy of the real files with one real thing broken.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { decodeHTML } from "entities";
import GithubSlugger from "github-slugger";
import { marked, type Token, type Tokens } from "marked";
import { afterAll, describe, expect, test } from "vitest";
import { BRAINS, PLUGIN_DIR, REPO_ROOT, SERVED_DIR, referenceFiles } from "../scripts/plugin-paths.js";

// ------------------------------------------------------------------ the two trees
type Roots = { plugin: string; served: string; quickstart: string };
type BrainFile = { rel: string; tree: "plugin" | "served"; text: string };
const REAL: Roots = { plugin: PLUGIN_DIR, served: SERVED_DIR, quickstart: path.join(REPO_ROOT, "QUICKSTART.md") };

const walk = (d: string, base = d): string[] => existsSync(d)
  ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), base)
    : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")])).sort()
  : [];
/** Every file rel of both trees, QUICKSTART.md (served from the repository root) included. */
function haveSet(r: Roots): Set<string> {
  return new Set([...walk(r.plugin), ...walk(r.served), ...(existsSync(r.quickstart) ? ["QUICKSTART.md"] : [])]);
}
/** Every Markdown file of the brain, by its path from the plugin root. */
function brainMd(r: Roots): BrainFile[] {
  const of = (root: string, tree: BrainFile["tree"]) => walk(root).filter((f) => f.endsWith(".md"))
    .map((rel) => ({ rel, tree, text: readFileSync(path.join(root, rel), "utf8") }));
  const qs: BrainFile[] = existsSync(r.quickstart) ? [{ rel: "QUICKSTART.md", tree: "served", text: readFileSync(r.quickstart, "utf8") }] : [];
  return [...of(r.plugin, "plugin"), ...of(r.served, "served"), ...qs];
}
/** A file's text by its path from the plugin root, from whichever tree holds it. */
function readRel(r: Roots, rel: string): string | undefined {
  if (rel === "QUICKSTART.md") return existsSync(r.quickstart) ? readFileSync(r.quickstart, "utf8") : undefined;
  for (const root of [r.plugin, r.served]) if (existsSync(path.join(root, rel)) && statSync(path.join(root, rel)).isFile()) return readFileSync(path.join(root, rel), "utf8");
  return undefined;
}
/** The conversion always-on teaches: `../../<x>` is `<x>`; `../<skill>/<rest>` is `skills/<skill>/<rest>`; a path
 * written from the plugin root stays. Any other `../` form is not converted (null). */
function convert(tok: string): string | null {
  if (tok.startsWith("../../")) return /^\.\.\/\.\.\/\.\./.test(tok) ? null : tok.slice(6);
  if (tok.startsWith("../")) return `skills/${tok.slice(3)}`;
  return tok;
}
const frontmatter = (rel: string, text: string) => (rel.endsWith("SKILL.md") && text.startsWith("---\n") ? text.slice(0, text.indexOf("\n---\n", 4) + 5) : "");
/** always-on.md's "Served documents" paragraph names documents by the path get_brain_doc takes, a tool argument. */
const SERVED_PARAGRAPH = /^\*\*Served documents\.\*\*[\s\S]*?\n\n/m;
const withoutServedParagraph = (rel: string, text: string) => (rel === "always-on.md" ? text.replace(SERVED_PARAGRAPH, "\n") : text);
/** Hard-wrapped and blockquoted lines joined, so a reference split across lines still matches. */
const joined = (t: string) => t.replace(/\n[ \t]*(?:>[ \t]*)*/g, " ");

// ------------------------------------------------------------------ path forms (moved from guards/paths.ts)
const PATH_TOKEN = /\$\{CLAUDE_(?:SKILL_DIR|PLUGIN_ROOT)\}[\w.\/<>*-]*|\/mnt\/[\w.\/<>*-]+|(?<![\w.])(?:\.\.\/)+[\w.\/<>*-]*|(?<![\w.\/-])(?:shared|exports|brains|references)\/[\w.\/<>*-]*/g;
function pathClass(tok: string, front: boolean): string {
  if (tok.startsWith("${")) return front ? "varFront" : "varBody";
  if (tok.startsWith("/mnt/")) return "mnt";
  if (tok.startsWith("shared/")) return "shared";
  if (/^\.\.\/\.\.\/render\.py/.test(tok)) return "renderRel";
  if (/^\.\.\/\.\.\/brains\/.*\.local\.md$/.test(tok) || (/^brains\//.test(tok) && /\.md$/.test(tok) && !/\.local\.md$/.test(tok))) return "swap";
  if (/^\.\.\/\.\.\/[\w<>.-]+\.md$/.test(tok)) return "rootDoc";
  if (/^\.\.\/\.\.\/brains\//.test(tok)) return "brainDoc";
  if (/^\.\.\/\.\.\/[\w<>-]+\/[\w<>.-]+\.md$/.test(tok)) return "topicDoc";
  if (/^\.\.\/[\w<>-]+\/(?:SKILL\.md|VERSION)$/.test(tok)) return "sibling";
  if (/^\.\.\/[\w<>-]+\/(?:scripts|examples|references)\//.test(tok)) return "siblingFile";
  if (/^(?:\.\.\/)+$/.test(tok)) return "bareUp";
  if (tok.startsWith("../")) return "otherRel";
  if (tok.startsWith("references/")) return "ownRef";
  return "working";
}
/** Every path token in the brain's Markdown, hooks/ exempt (no hooks/ ships: see the test), each with its class. */
function pathTokens(r: Roots): { rel: string; tok: string; cls: string }[] {
  const out: { rel: string; tok: string; cls: string }[] = [];
  for (const f of brainMd(r).filter((x) => !x.rel.startsWith("hooks/"))) {
    const fm = frontmatter(f.rel, f.text);
    const body = withoutServedParagraph(f.rel, f.text.slice(fm.length));
    for (const [part, front] of [[fm, true], [body, false]] as const)
      for (const tok of part.match(PATH_TOKEN) ?? []) out.push({ rel: f.rel, tok, cls: pathClass(tok.replace(/[.*]+$/, ""), front) });
  }
  return out;
}
const PATH_VIOLATIONS = ["varBody", "mnt", "shared", "renderRel", "ownRef", "swap"];

/** Step 6's forms (a topic file, a skill's own reference, a sibling's reference) name a file that exists. */
function unresolvedStepSixPaths(r: Roots): string[] {
  const have = haveSet(r);
  const out: string[] = [];
  for (const f of brainMd(r)) {
    const skill = /^skills\/([a-z0-9-]+)\//.exec(f.rel)?.[1];
    for (const raw of withoutServedParagraph(f.rel, f.text).match(PATH_TOKEN) ?? []) {
      const tok = raw.replace(/[.*,;:)]+$/, "");
      if (/[<>*]/.test(tok)) continue;
      const k = pathClass(tok, false);
      const target = k === "topicDoc" ? tok.slice(6) : k === "ownRef" ? (skill ? `skills/${skill}/${tok}` : null)
        : k === "siblingFile" && /\/references\//.test(tok) ? `skills/${tok.slice(3)}` : undefined;
      if (target === undefined) continue;
      if (target === null || !have.has(target)) out.push(`${f.rel}: ${tok}`);
    }
  }
  return out;
}

/** The reference form: every `references/<file>.md` is named by its owner's folder, `../<skill>/references/<file>.md`. */
function referenceFormErrors(r: Roots): string[] {
  const files = brainMd(r);
  const have = haveSet(r);
  const owners = (file: string) => [...have].map((f) => /^skills\/([a-z0-9-]+)\/references\/([a-z0-9-]+\.md)$/.exec(f)).filter((m) => m?.[2] === file).map((m) => m![1]);
  const hint = (file: string) => { const o = owners(file); return o.length === 1 ? ` (name it ../${o[0]}/references/${file})` : ""; };
  const out: string[] = [];
  for (const f0 of files.filter((x) => !x.rel.startsWith("hooks/"))) {
    const f = { ...f0, text: withoutServedParagraph(f0.rel, f0.text) };
    const spans = [...f.text.matchAll(/`([^`\n]*)`/g)].map((s) => ({ at: s.index!, end: s.index! + s[0].length, body: s[1] }));
    for (const s of spans) {
      const ref = /references\/([a-z0-9-]+\.md)/.exec(s.body);
      if (!ref) continue;
      if (/^skills\/[a-z0-9-]+\/references\/[a-z0-9-]+\.md$/.test(s.body) && f.rel === "always-on.md") continue;
      const m = /^\.\.\/([a-z0-9-]+)\/references\/([a-z0-9-]+\.md)$/.exec(s.body);
      if (m && have.has(`skills/${m[1]}/references/${m[2]}`)) continue;
      out.push(`${f.rel}: ${s.body}${hint(ref[1])}`);
    }
    for (const m of f.text.matchAll(/references\/([a-z0-9-]+\.md)([\w.\/~?#%&=+-]*)/g)) {
      if (spans.some((s) => m.index! > s.at && m.index! < s.end)) continue;
      const before = f.text.slice(Math.max(0, m.index! - 80), m.index);
      const owner = /(?<![\w.\/-])\.\.\/([a-z0-9-]+)\/$/.exec(before)?.[1];
      const tail = m[2].replace(/\.+$/, "");
      if (tail === "" && owner !== undefined && have.has(`skills/${owner}/references/${m[1]}`)) continue;
      const tok = (/[\w.\/${}-]*$/.exec(before)?.[0] ?? "") + m[0].slice(0, m[0].length - (m[2].length - tail.length));
      out.push(`${f.rel}: ${tok}${hint(m[1])}`);
    }
  }
  return out;
}

/** A bare `<name>.md` in prose names a file of either tree, a customer's `*.local.md`, or an entry of
 * scripts/guards/bare-name-allow.json. A golden's name is not accepted: no golden ships, so the brain cannot read one. */
function unresolvedBareNames(r: Roots): string[] {
  const allow = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts", "guards", "bare-name-allow.json"), "utf8")) as
    { names: Record<string, string>; patterns: Record<string, string>; frozen: Record<string, string[]> };
  const base = new Set([...haveSet(r)].map((f) => f.split("/").pop()));
  const patterns = Object.keys(allow.patterns).map((p) => new RegExp(p));
  const out: string[] = [];
  for (const f of brainMd(r)) {
    for (const m of f.text.matchAll(/(?<![\w.\/-])([A-Za-z0-9][\w.-]*\.md)\b/g)) {
      const name = m[1];
      if (base.has(name) || name.endsWith(".local.md") || name in allow.names || patterns.some((p) => p.test(name))) continue;
      if ((allow.frozen[f.rel] ?? []).includes(name)) continue;
      out.push(`${f.rel}: ${name}`);
    }
  }
  return [...new Set(out)];
}

/** Every relative reference resolves, read from the file's skill folder (a root or served document is read from a skill
 * too, so from any skill's folder): path.normalize of the join, looked up in either tree. */
function unresolvedRelative(r: Roots): { n: number; bad: string[] } {
  const have = haveSet(r);
  let n = 0;
  const bad: string[] = [];
  for (const f of brainMd(r)) {
    const from = /^skills\/[^/]+/.exec(f.rel)?.[0] ?? "skills/x";
    for (const m of f.text.matchAll(/(?<![\w/.$}])((?:\.\.\/)+[\w./-]+)/g)) {
      const ref = m[1].replace(/[.,;:]+$/, "");
      if (ref.endsWith("/")) continue;
      n++;
      if (!have.has(path.posix.normalize(path.posix.join(from, ref)))) bad.push(`${f.rel}: ${ref}`);
    }
  }
  return { n, bad };
}

// ------------------------------------------------------------------ new checks (f) to (i)
/** (f) Every path a brain file names, in the `../../<doc>.md` form, the `../<skill>/...` form or from the plugin root
 * (`skills/...`, `brains/...`), resolves after the conversion to a file in one of the two trees. Placeholders
 * (`<brain>`, `*`), folders (a trailing `/`) and the customer's `*.local.md` files are not files of the brain. */
function unresolvedBrainPaths(r: Roots): string[] {
  const have = haveSet(r);
  const out: string[] = [];
  for (const f of brainMd(r)) {
    for (const m of f.text.matchAll(/(?<![\w.\/$}-])((?:\.\.\/)+[\w.\/<>*-]+|(?:skills|brains)\/[\w.\/<>*-]+)/g)) {
      const tok = m[1].replace(/[.,;:)*]+$/, "");
      if (/[<>*]/.test(tok) || tok.endsWith("/") || tok.endsWith(".local.md") || !/(\.\w+|\/VERSION|\/LICENSE)$/.test(tok)) continue;
      const target = convert(tok);
      if (target === null) continue; // another ../ form: the "paths to check by hand" test names it
      if (!have.has(target)) out.push(`${f.rel}: ${tok}`);
    }
  }
  return [...new Set(out)];
}

/** A document's headings, outside fenced blocks, with emphasis and code marks removed. */
function headingsOf(text: string): string[] {
  return text.replace(/^```[\s\S]*?^```/gm, "").split("\n").map((l) => /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(l)?.[1]).filter((h): h is string => h !== undefined)
    .map((h) => h.replace(/[*`]/g, "").trim());
}
/** (g) Every section a brain file names for a document (`` `<doc>.md`, section "<heading>" `` or `` `<doc>.md`, section
 * <n> ``) is a heading of that document: the exact heading text, or for a number a heading that starts with "<n>.". */
function unmatchedSections(r: Roots): string[] {
  const out: string[] = [];
  for (const f of brainMd(r)) {
    for (const m of joined(f.text).matchAll(/`((?:\.\.\/)*[\w.\/-]+\.md)`\)?,?\s+[Ss]ection\s+(?:"([^"]+)"|(\d+[a-z]?(?:\.\d+)*)\b)/g)) {
      const doc = convert(m[1]);
      const text = doc === null ? undefined : readRel(r, doc);
      const want = m[2] ?? m[3];
      if (text === undefined) { out.push(`${f.rel}: ${m[1]} (no such document), section ${want}`); continue; }
      const hs = headingsOf(text);
      const ok = m[2] !== undefined ? hs.includes(m[2]) : hs.some((h) => h.startsWith(`${m[3]}.`) || h.startsWith(`${m[3]} `));
      if (!ok) out.push(`${f.rel}: ${m[1]}, section ${m[2] !== undefined ? `"${m[2]}"` : m[3]}`);
    }
  }
  return [...new Set(out)];
}

/** (h) No brain file names a golden: goldens are test files, in neither tree, so the brain cannot read one. */
function goldenPointers(r: Roots): string[] {
  return brainMd(r).flatMap((f) => f.text.split("\n").flatMap((l, i) => (/\bGolden:|\bgolden `[^`]+\.md`/.test(l) ? [`${f.rel}:${i + 1}`] : [])));
}

/** Every name a brain file gives a file of the brain, as paths from the plugin root: converted path tokens, with a
 * `<brain>` placeholder read as each brain. */
function namedRels(r: Roots, exceptRel: string): Set<string> {
  const out = new Set<string>();
  for (const f of brainMd(r).filter((x) => x.rel !== exceptRel)) {
    for (const m of f.text.matchAll(/(?<![\w.\/$}-])((?:\.\.\/)*[\w.\/<>-]+\.md)/g)) {
      const t = convert(m[1]);
      if (t === null) continue;
      for (const x of t.includes("<brain>") ? BRAINS.map((b) => t.replaceAll("<brain>", b)) : [t]) out.add(x);
    }
  }
  return out;
}
/** (i) Every served document is named by at least one other brain file: by its path, or, for a brain's
 * `brain-config.md` and `decision-framework.md` only, by its bare file name (the skills name them so, for whichever
 * brain is in use). */
function orphans(r: Roots): string[] {
  const served = [...walk(r.served), ...(existsSync(r.quickstart) ? ["QUICKSTART.md"] : [])].filter((f) => f.endsWith(".md"));
  const brainDoc = (rel: string) => /^brains\/[^/]+\/(brain-config|decision-framework)\.md$/.test(rel);
  return served.filter((rel) => { const named = namedRels(r, rel); return !named.has(rel) && !(brainDoc(rel) && named.has(path.posix.basename(rel))); });
}

// ------------------------------------------------------------------ the architecture docs (moved from architecture-docs.test.ts)
const DOCS_DIR = path.join(REPO_ROOT, "docs", "architecture");
const DOCS = ["glossary.md", "plugin-structure.md", "logical-structure.md", "testing.md", "always-on-rationale.md"];
const unfenced = (t: string) => t.replace(/^```[\s\S]*?^```/gm, "");
function pathsIn(t: string): string[] {
  return [...t.matchAll(/`([^`\s]+)`/g)].map((m) => m[1].replace(/[.,;:)]+$/, "").replace(/:\d+$/, ""))
    .filter((p) => /\/|\.(md|ts|json|py|sh|txt|yml|toml)$/.test(p) && !/^[a-z]+:\/\//.test(p))
    .filter((p) => !/[<>*{}$]|^~|^exports\/|^runs\/|\.local\.(md|txt)$|^dist\//.test(p))
    .filter((p) => !/^(mcp__|plugin:)/.test(p));
}
/** A doc's path resolves from the repository root, the plugin root or the served root, or, written from a skill's
 * folder, from some skill's folder in either tree. */
function docPathsMissing(file: string, repo = REPO_ROOT, r: Roots = REAL): string[] {
  const skillDirs = [r.plugin, r.served].flatMap((root) => readdirSync(path.join(r.plugin, "skills")).map((s) => path.join(root, "skills", s)));
  const resolves = (p: string) => [repo, r.plugin, r.served].some((root) => existsSync(path.join(root, p.replace(/^\.?\//, ""))))
    || (/^(\.\.\/|references\/)/.test(p) && skillDirs.some((d) => existsSync(path.join(d, p))));
  return pathsIn(unfenced(readFileSync(file, "utf8"))).filter((p) => !resolves(p)).map((p) => `${path.basename(file)}: ${p}`);
}
function plainText(tokens: Token[]): string {
  return tokens.map((t) => {
    if (t.type === "html" || t.type === "image") return "";
    if ("tokens" in t && t.tokens?.length) return plainText(t.tokens);
    return "text" in t ? decodeHTML(t.text) : "";
  }).join("");
}
function mdHeadings(tokens: Token[]): Tokens.Heading[] {
  return tokens.flatMap((t): Tokens.Heading[] => {
    if (t.type === "heading") return [t as Tokens.Heading];
    if (t.type === "list") return (t as Tokens.List).items.flatMap((i) => mdHeadings(i.tokens));
    return "tokens" in t && t.tokens && t.type !== "paragraph" ? mdHeadings(t.tokens) : [];
  });
}
/** The anchors GitHub gives a Markdown file's headings (github-slugger, one slugger per file). */
function anchors(md: string): Set<string> {
  const slugger = new GithubSlugger();
  const front = /^---[ \t]*\r?\n(?:[\s\S]*?\r?\n)?---[ \t]*(?:\r?\n|$)/.exec(md);
  const body = front ? md.slice(front[0].length) : md;
  return new Set(mdHeadings(marked.lexer(body)).map((h) => slugger.slug(plainText(h.tokens))));
}
/** Every relative link in a Markdown file that does not resolve: a missing file, or a fragment naming no heading. */
function brokenLinks(file: string): string[] {
  const md = readFileSync(file, "utf8");
  const dir = path.dirname(file);
  return [...unfenced(md).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter((l) => !/^[a-z]+:/.test(l)).filter((l) => {
    const [f, frag] = l.split("#");
    const target = f ? path.resolve(dir, f) : null;
    if (target && !existsSync(target)) return true;
    if (frag === undefined || (target && !target.endsWith(".md"))) return false;
    return !anchors(target ? readFileSync(target, "utf8") : md).has(decodeURIComponent(frag));
  }).map((l) => `${path.basename(file)}: ${l}`);
}

// ================================================================== the tests
describe("Path forms in the brain (moved from part-c.test.ts)", () => {
  const toks = pathTokens(REAL);
  test("path violations and template-state swaps: 0", () => {
    expect(toks.filter((t) => PATH_VIOLATIONS.includes(t.cls)).map((t) => `${t.rel}: ${t.tok} (${t.cls})`)).toEqual([]);
  });
  test("the sibling-skill form admits a skill's own VERSION file beside its SKILL.md, and nothing else there", () => {
    // On the real tree: every ../<skill>/<file> names SKILL.md or VERSION (today VERSION is named from the plugin root).
    const one = toks.map((t) => t.tok.replace(/[.*,;:)]+$/, "")).filter((t) => /^\.\.\/[\w-]+\/[^/]+$/.test(t));
    expect(one.length).toBeGreaterThan(0);
    expect(one.filter((t) => !/\/(SKILL\.md|VERSION)$/.test(t))).toEqual([]);
  });
  test("paths to check by hand: 0 (every ../ path is in an allowed form)", () => {
    expect([...new Set(toks.filter((t) => t.cls === "otherRel").map((t) => `${t.rel}: ${t.tok}`))]).toEqual([]);
  });
  test("step 6's forms (a topic file, a reference) each name a file that exists", () => {
    expect(unresolvedStepSixPaths(REAL)).toEqual([]);
  });
  test("a bare *.md name in prose names a brain file, a customer's file or an entry of bare-name-allow.json (no golden)", () => {
    expect(unresolvedBareNames(REAL)).toEqual([]);
  });
});

describe("The reference form (moved from references.test.ts)", () => {
  test("referenceFiles lists every skill's references/ file, in both trees", () => {
    const want = [REAL.plugin, REAL.served].flatMap((root) => walk(root).filter((f) => /^skills\/[^/]+\/references\/[^/]+\.md$/.test(f))
      .map((f) => path.relative(REPO_ROOT, path.join(root, f)).split(path.sep).join("/"))).sort();
    expect(want.length).toBeGreaterThan(0);
    expect(referenceFiles()).toEqual(want);
  });
  test("the plugin: no reference in any other form", () => {
    expect(referenceFormErrors(REAL)).toEqual([]);
  });
  test("the hook is exempt, as from the path rule; and no hooks/ ships in either tree, so the exemption hides nothing", () => {
    expect([...haveSet(REAL)].filter((f) => f === "hooks" || f.startsWith("hooks/"))).toEqual([]);
  });
});

describe("References inside the package (moved from one-copy-per-document, plugin-and-state, package)", () => {
  test("every relative reference in a built file resolves to a file in the package", () => {
    const { n, bad } = unresolvedRelative(REAL);
    expect(n).toBeGreaterThan(300);
    expect(bad).toEqual([]);
  });

  test("every document a skill names is at the plugin root or in the composed skill's folder", () => {
    const have = haveSet(REAL);
    for (const s of readdirSync(path.join(REAL.plugin, "skills"))) {
      const allowed = ["SKILL.md", ...(s === "orientation" ? ["VERSION", "references"] : [])];
      expect(readdirSync(path.join(REAL.plugin, "skills", s)).filter((e) => !allowed.includes(e)), `plugin ${s}`).toEqual([]);
      const servedDir = path.join(REAL.served, "skills", s);
      if (existsSync(servedDir)) expect(readdirSync(servedDir).filter((e) => e !== "references"), `served ${s}`).toEqual([]);
      const body = readFileSync(path.join(REAL.plugin, "skills", s, "SKILL.md"), "utf8");
      for (const m of body.matchAll(/`\.\.\/\.\.\/([\w./-]+\.(?:md|py))`/g)) expect(have.has(m[1]), `${s} names ../../${m[1]}`).toBe(true);
      for (const m of body.matchAll(/`\.\.\/([\w-]+)\/SKILL\.md`/g)) expect(have.has(`skills/${m[1]}/SKILL.md`), `${s} names ../${m[1]}/SKILL.md`).toBe(true);
      expect(/(^|[^/\w])shared\/[a-z]/.test(body.replace(/<!-- GENERATED[^>]*-->/, "")), `${s}: a repository path left`).toBe(false);
      expect(/\breference\//.test(body), `${s}: a per-skill reference path left`).toBe(false);
    }
  });

  describe("Shipped runtime files never point at an excluded path", () => {
    const EXEMPT_BY_NAME = ["README.md", "always-on.md"];
    const REF = /(?:^|[\s`("'[])((?:eval|ops|docs|codex)\/[\w./-]*|scripts\/[\w./-]*\.ts\b|\.claude-plugin\/[\w./-]*|package\.json|tsconfig\.json|npm run [\w-]+|npx [\w-]+|REAL-RUN-NOTES(?:\.md)?)/g;
    const shipped = [...haveSet(REAL)];
    const runtime = shipped.filter((f) => /\.(md|json)$/.test(f) && !f.includes("/examples/"));
    test("the exemption list is exactly two named files, and each ships", () => {
      expect(EXEMPT_BY_NAME).toEqual(["README.md", "always-on.md"]);
      for (const f of EXEMPT_BY_NAME) expect(shipped.includes(f)).toBe(true);
    });
    test("runtime surfaces are scanned: the skills, the root documents, brains/", () => {
      expect(runtime.some((f) => f.startsWith("skills/"))).toBe(true);
      expect(runtime.some((f) => /^[^/]+\.md$/.test(f) && f !== "README.md")).toBe(true);
      expect(runtime.some((f) => f.startsWith("brains/"))).toBe(true);
    });
    for (const f of runtime.filter((x) => !EXEMPT_BY_NAME.includes(x))) {
      test(`${f}: no dangling reference to an excluded path`, () => {
        const bad: string[] = [];
        for (const line of (readRel(REAL, f) ?? "").split("\n")) {
          const noUrls = line.replace(/https?:\/\/\S+/g, " ");
          if (/source repository only/i.test(noUrls)) continue;
          for (const m of noUrls.matchAll(REF)) if (!shipped.includes(m[1])) bad.push(m[1]);
        }
        expect(bad, `${f} points at excluded paths`).toEqual([]);
      });
    }
  });
});

describe("The architecture docs (moved from architecture-docs.test.ts)", () => {
  test("the five docs exist, and no other", () => {
    expect(readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md")).sort()).toEqual([...DOCS].sort());
  });
  for (const f of DOCS) {
    test(`${f}: every path it names exists`, () => {
      const missing = docPathsMissing(path.join(DOCS_DIR, f));
      expect(missing, missing.join(", ")).toEqual([]);
    });
    test(`${f}: every relative link resolves, its fragment included`, () => {
      expect(brokenLinks(path.join(DOCS_DIR, f))).toEqual([]);
    });
  }
});

describe("Every path the brain names is a file in one of the two trees", () => {
  const f = unresolvedBrainPaths(REAL);
  test("(f) every ../../<doc>.md, ../<skill>/... and plugin-root path resolves after always-on's conversion", () => expect(f, f.join("\n")).toEqual([]));
  const g = unmatchedSections(REAL);
  test("(g) every section a brain file names for a document is a heading of that document", () => expect(g, g.join("\n")).toEqual([]));
  const h = goldenPointers(REAL);
  test("(h) no brain file names a golden", () => expect(h, h.join("\n")).toEqual([]));
  const i = orphans(REAL);
  test("(i) every served document is named by at least one brain file", () => expect(i, i.join("\n")).toEqual([]));
  test("(g) reads real section references", () => {
    // (g) reads real references: at least the always-on example and the settings sections.
    expect(brainMd(REAL).some((x) => /`\.\.\/\.\.\/settings\.md`,? section \d/.test(joined(x.text)))).toBe(true);
  });
});

// ------------------------------------------------------------------ F5: can the checks fail? (temporary copies of real files)
describe("F5: each checker names the file and the broken item, on a temporary copy of the real files", () => {
  const TMP = mkdtempSync(path.join(tmpdir(), "brain-paths-"));
  afterAll(() => rmSync(TMP, { recursive: true, force: true }));
  const copyTrees = (name: string): Roots => {
    const r = { plugin: path.join(TMP, name, "plugin"), served: path.join(TMP, name, "served"), quickstart: path.join(TMP, name, "QUICKSTART.md") };
    cpSync(REAL.plugin, r.plugin, { recursive: true });
    cpSync(REAL.served, r.served, { recursive: true });
    cpSync(REAL.quickstart, r.quickstart);
    return r;
  };
  const diff = (after: string[], before: string[]) => after.filter((x) => !before.includes(x));

  test("a real relative link in docs/architecture/testing.md, pointed at a file that does not exist", () => {
    const dir = path.join(TMP, "docs", "architecture");
    mkdirSync(dir, { recursive: true });
    cpSync(DOCS_DIR, dir, { recursive: true });
    const file = path.join(dir, "testing.md");
    const before = brokenLinks(file);
    const text = readFileSync(file, "utf8");
    const link = [...text.matchAll(/\]\(([^)\s#:]+\.md)(#[^)\s]*)?\)/g)][0];
    expect(link, "testing.md holds a relative link").toBeDefined();
    const gone = link[1].replace(/\.md$/, "-gone.md");
    writeFileSync(file, text.replace(link[0], link[0].replace(link[1], gone)));
    expect(diff(brokenLinks(file), before)).toEqual([`testing.md: ${gone}${link[2] ?? ""}`]);
  });

  test("a real ../../<doc>.md reference in a SKILL.md, renamed to a document that does not exist", () => {
    const r = copyTrees("ref");
    const skill = "skills/briefing/SKILL.md";
    const text = readFileSync(path.join(r.plugin, skill), "utf8");
    const ref = /`(\.\.\/\.\.\/([\w-]+)\.md)`/.exec(text)!;
    expect(ref, "the SKILL.md names a ../../<doc>.md").not.toBeNull();
    const before = { f: unresolvedBrainPaths(r), rel: unresolvedRelative(r).bad };
    writeFileSync(path.join(r.plugin, skill), text.replace(ref[0], `\`../../${ref[2]}-gone.md\``));
    expect(diff(unresolvedBrainPaths(r), before.f)).toEqual([`${skill}: ../../${ref[2]}-gone.md`]);
    expect(diff(unresolvedRelative(r).bad, before.rel)).toEqual([`${skill}: ../../${ref[2]}-gone.md`]);
  });

  test("a real heading a section reference points at, renamed in the document", () => {
    const r = copyTrees("section");
    const doc = "settings.md";
    const before = unmatchedSections(r);
    const text = readFileSync(path.join(r.served, doc), "utf8");
    const heading = /^## (1b)\. .*$/m.exec(text)!;
    expect(heading, "settings.md has its section 1b heading").not.toBeNull();
    writeFileSync(path.join(r.served, doc), text.replace(heading[0], heading[0].replace("## 1b.", "## 1c.")));
    const after = diff(unmatchedSections(r), before);
    expect(after.length).toBeGreaterThan(0);
    for (const x of after) expect(x).toMatch(/^[\w./-]+\.md: \.\.\/\.\.\/settings\.md, section 1b$/);
    // One citing file, by name: briefing's objective heading cites it.
    expect(after).toContain("skills/briefing/SKILL.md: ../../settings.md, section 1b");
  });
});
