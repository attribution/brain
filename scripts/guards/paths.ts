/**
 * The plugin's path references, by class: the counts the Part C path row blocks on (pathCounts, PATH_VIOLATIONS), the
 * checks that every topic, reference and bare *.md name resolves (eval/part-c.test.ts, eval/references.test.ts), and
 * the audit's tables over them (npm run audit): leakage hits split into path references and content citations, the
 * cost of copying the four shared documents into every skill, the test suite's couplings, and the path tallies.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { leakage } from "./leakage.js";
import { LOCATION_NOTE_RE, REPO_ROOT, isGolden, mdTable, n as fmt, normalize, shippedFiles, shippedSkills, stripLocationNote, sum, wordCount } from "./lib.js";

/** Path references depend on the folder layout; content citations do not. */
export function hitSplit(): string {
  const rows = leakage(shippedFiles());
  const t = (k: string) => sum(rows.map((r) => r.counts[k]));
  const skills = shippedSkills();
  const bodySiblings = sum(skills.map((x) => (stripLocationNote(x.body).match(/(?<!\.)\.\.\/[a-z0-9-]+\/SKILL\.md/g) ?? []).length));
  const chatPath = sum(shippedFiles().map((f) => (f.text.match(/\/mnt\/skills\/plugin-files\//g) ?? []).length));
  const pathKeys = ["upTwo", "sharedPath", "siblingSkill"];
  const contentKeys = ["specSection", "specMd", "claudeMd", "runN", "findingN", "incidentChat", "mustNotDiverge"];
  return [
    mdTable(["Kind", "Pattern", "Hits"], [
      ...pathKeys.map((k) => ["path reference", k, t(k)]),
      ["path reference", "of which sibling SKILL.md reads in skill bodies (location note excluded)", bodySiblings],
      ["path reference", "hard-coded chat path /mnt/skills/plugin-files/", chatPath],
      ...contentKeys.map((k) => ["content citation", k, t(k)]),
    ]),
    "",
    `Path references: ${fmt(sum(pathKeys.map(t)))}. Content citations: ${fmt(sum(contentKeys.map(t)))}. Total: ${fmt(sum([...pathKeys, ...contentKeys].map(t)))}.`,
  ].join("\n");
}

/** Copying each of the four universally-named documents into every skill's references/. */
export function copyCost(): string {
  const docs = ["always-on", "config-resolution", "no-math-discipline", "output-formatting"];
  const files = shippedFiles();
  const skills = shippedSkills(files).length;
  const words = docs.map((d) => wordCount(files.find((f) => f.rel === `${d}.md`)!.text));
  const bytes = docs.map((d) => Buffer.byteLength(files.find((f) => f.rel === `${d}.md`)!.text));
  const total = sum(files.map((f) => Buffer.byteLength(f.text)));
  return [
    mdTable(["Document", "Words", "Bytes"], [...docs.map((d, i) => [d, words[i], bytes[i]]), ["all four", sum(words), sum(bytes)]]),
    "",
    `One copy each at the plugin root (today): ${fmt(sum(words))} words, ${fmt(sum(bytes))} bytes.`,
    `A copy in each of the ${skills} skills: ${fmt(sum(words) * skills)} words, ${fmt(sum(bytes) * skills)} bytes; ${fmt(sum(bytes) * (skills - 1))} bytes more than today, against the shipped plugin's ${fmt(total)} bytes of text.`,
    "Per run the copy costs nothing extra in context (a skill reads its own copy once); the cost is install size and 21 places a change must land, kept equal by a generator or a test.",
  ].join("\n");
}

/** How the test suite and the project settings are coupled to what Phase 2 moves. */
export function couplings(): string {
  const evalDir = path.join(REPO_ROOT, "eval");
  const files = readdirSync(evalDir).filter((f) => f.endsWith(".ts")).map((f) => path.join(evalDir, f))
    .concat(readdirSync(path.join(evalDir, "helpers")).map((f) => path.join(evalDir, "helpers", f)));
  const text = files.map((f) => ({ f: path.basename(f), t: readFileSync(f, "utf8") }));
  const count = (re: RegExp) => text.filter((x) => re.test(x.t)).length;
  const settings = readFileSync(path.join(REPO_ROOT, ".claude", "settings.json"), "utf8");
  const settingsMcp = [...new Set((settings.match(/mcp__[a-z0-9_-]+?__/gi) ?? []))];
  return mdTable(["Coupling", "Count"], [
    ["eval files (tests and helpers)", files.length],
    ["eval files named for a test session's run code", text.filter((x) => /^run\d/.test(x.f)).length],
    ["eval files that read SPEC.md", count(/SPEC\.md/)],
    ["eval files that read CLAUDE.md", count(/"CLAUDE\.md"/)],
    ["eval files that read a generated copy (.claude/skills or dist/plugin)", count(/\.claude\/skills|dist\/plugin|PLUGIN_OUT/)],
    [`MCP prefix pre-approved in .claude/settings.json`, settingsMcp.join(", ")],
  ]);
}

/**
 * The path forms under the relative-path decision: every path token in the plugin's
 * Markdown and script files, hooks/ exempt, classed once. Plugin-relative paths are written from the skill folder and
 * may start with ../; working-folder paths (the customer's exports/ and brains/<brain>/*.local.md) never do; the
 * template form (../../brains/<brain>/<name>.md) and the state form (brains/<brain>/<name>.local.md) never swap.
 * Tokens inside a generated translation note or GENERATED header comment are counted apart (none remain).
 */
const GENERATED_RE = /<!-- GENERATED from [^>]*-->/g;
const PATH_TOKEN = /\$\{CLAUDE_(?:SKILL_DIR|PLUGIN_ROOT)\}[\w.\/<>*-]*|\/mnt\/[\w.\/<>*-]+|(?<![\w.])(?:\.\.\/)+[\w.\/<>*-]*|(?<![\w.\/-])(?:shared|exports|brains|references)\/[\w.\/<>*-]*/g;

type PathClass = { key: string; label: string; w2e: string };
const PATH_CLASSES: PathClass[] = [
  { key: "varBody", label: "`${CLAUDE_SKILL_DIR}` or `${CLAUDE_PLUGIN_ROOT}` in a body", w2e: "rewritten" },
  { key: "mnt", label: "hard-coded `/mnt/` path", w2e: "rewritten" },
  { key: "shared", label: "`shared/` path", w2e: "rewritten" },
  { key: "renderRel", label: "`../../render.py` (the renderer moves to `skills/dashboard/scripts/`)", w2e: "rewritten" },
  { key: "swap", label: "template and state forms swapped", w2e: "rewritten" },
  { key: "rootDoc", label: "plugin-relative: `../../<name>.md`", w2e: "left as is" },
  { key: "brainDoc", label: "plugin-relative: `../../brains/<brain>/...`", w2e: "left as is" },
  { key: "sibling", label: "plugin-relative: `../<skill>/SKILL.md`, or its `VERSION` (the floor amendment)", w2e: "left as is" },
  { key: "siblingFile", label: "plugin-relative: `../<skill>/scripts/`, `examples/` or `references/`", w2e: "left as is" },
  { key: "topicDoc", label: "plugin-relative: a shared document's topic `../../<doc>/<topic>.md` (step 6)", w2e: "left as is" },
  { key: "ownRef", label: "the skill's own `references/<name>`, not its owner's folder (a violation since 6(d2))", w2e: "rewritten" },
  { key: "bareUp", label: "plugin-relative: bare `../../` or `../` (layout prose)", w2e: "left as is" },
  { key: "otherRel", label: "other `../` path (to check)", w2e: "to check" },
  { key: "working", label: "working-folder: `exports/`, `brains/<brain>/...` (no `../`)", w2e: "left as is" },
  { key: "varFront", label: "variable in frontmatter (allowed-tools patterns)", w2e: "removed" },
];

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

export type PathCounts = { counts: Record<string, number>; examples: Record<string, Set<string>>; inNotes: number; inHeaders: number; render: number };

/** The path-form counts the table below prints; the Part C report reads them too. */
export function pathCounts(files = shippedFiles()): PathCounts {
  const counts: Record<string, number> = Object.fromEntries(PATH_CLASSES.map((c) => [c.key, 0]));
  const examples: Record<string, Set<string>> = {};
  let inNotes = 0;
  let inHeaders = 0;
  let render = 0;
  for (const f of files.filter((x) => /\.(md|py|sh)$/.test(x.rel) && !x.rel.startsWith("hooks/"))) {
    const fm = f.rel.endsWith("SKILL.md") && f.text.startsWith("---\n") ? f.text.slice(0, f.text.indexOf("\n---\n", 4) + 5) : "";
    const raw = f.text.slice(fm.length);
    inHeaders += ((raw.match(GENERATED_RE) ?? []).join(" ").match(PATH_TOKEN) ?? []).length;
    const body = raw.replace(GENERATED_RE, "");
    const note = body.match(LOCATION_NOTE_RE)?.[0] ?? "";
    inNotes += (note.match(PATH_TOKEN) ?? []).length;
    for (const [part, front] of [[fm, true], [stripLocationNote(body), false]] as const) {
      for (const tok of part.match(PATH_TOKEN) ?? []) {
        const k = pathClass(tok.replace(/[.*]+$/, ""), front);
        counts[k]++;
        (examples[k] ??= new Set()).add(tok);
        if (/render\.py/.test(tok)) render++;
      }
    }
  }
  return { counts, examples, inNotes, inHeaders, render };
}

/** Step 6's forms (a topic file, a reference) name a file that exists: each token, resolved from the file it is in
 * (a skill's folder, or, for a root document, any skill's folder, since root documents are written from one). */
export function unresolvedStepSixPaths(files = shippedFiles()): string[] {
  const have = new Set(files.map((f) => f.rel));
  const out: string[] = [];
  for (const f of files.filter((x) => x.rel.endsWith(".md"))) {
    const skill = /^skills\/([a-z0-9-]+)\//.exec(f.rel)?.[1];
    for (const raw of stripLocationNote(f.text).match(PATH_TOKEN) ?? []) {
      const tok = raw.replace(/[.*,;:)]+$/, "");
      if (/[<>*]/.test(tok)) continue;
      const k = pathClass(tok, false);
      const target = k === "topicDoc" ? tok.slice("../../".length)
        : k === "ownRef" ? (skill ? `skills/${skill}/${tok}` : null)
        : k === "siblingFile" && /\/references\//.test(tok) ? `skills/${tok.slice("../".length)}` : undefined;
      if (target === undefined) continue;
      if (target === null || !have.has(target)) out.push(`${f.rel}: ${tok}`);
    }
  }
  return out;
}

/** The reference form: every `references/<file>.md` in a plugin `.md` names the file by its owner's folder,
 * `../<skill>/references/<file>.md`, which resolves the same from any skill's base, so a skill the briefing composes
 * reads its own references. Any other form (the skill's own `references/`, `./`, a deeper `../`, an absolute path, another
 * skill's folder) is one message, with the form to use when one skill owns the file. */
export function referenceFormErrors(files = shippedFiles()): string[] {
  const have = new Set(files.map((f) => f.rel));
  const owners = (file: string) => files.map((f) => /^skills\/([a-z0-9-]+)\/references\/([a-z0-9-]+\.md)$/.exec(f.rel)).filter((m) => m?.[2] === file).map((m) => m![1]);
  const hint = (file: string) => { const o = owners(file); return o.length === 1 ? ` (name it ../${o[0]}/references/${file})` : ""; };
  const out: string[] = [];
  for (const f of files.filter((x) => x.rel.endsWith(".md") && !x.rel.startsWith("hooks/"))) {
    // In a code span the whole span is the path, so any suffix (`r.md.`, `r.md~`, `r.md?x`, `r.md#x`) fails with it.
    const spans = [...f.text.matchAll(/`([^`\n]*)`/g)].map((s) => ({ at: s.index!, end: s.index! + s[0].length, body: s[1] }));
    for (const s of spans) {
      const ref = /references\/([a-z0-9-]+\.md)/.exec(s.body);
      if (!ref) continue;
      const m = /^\.\.\/([a-z0-9-]+)\/references\/([a-z0-9-]+\.md)$/.exec(s.body);
      if (m && have.has(`skills/${m[1]}/references/${m[2]}`)) continue;
      out.push(`${f.rel}: ${s.body}${hint(ref[1])}`);
    }
    // Outside a code span, the whole token, so a path that only starts with a reference's name (r.md.bak, r.md/x.md,
    // r.md~, r.md?x, r.md#x) is not passed as it; a sentence's closing stop is not part of it.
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

/** A bare `<name>.md` in prose that names no file in the plugin: not a path, so the path row misses it.
 * The customer's own files (`*.local.md`) are not the plugin's; the committed allow list names the rest. */
export const BARE_NAME_ALLOW_FILE = path.join(REPO_ROOT, "scripts", "guards", "bare-name-allow.json");
export function unresolvedBareNames(files = shippedFiles()): string[] {
  const allow = JSON.parse(readFileSync(BARE_NAME_ALLOW_FILE, "utf8")) as { names: Record<string, string>; patterns: Record<string, string>; frozen: Record<string, string[]> };
  const base = new Set(files.map((f) => f.rel.split("/").pop()));
  const patterns = Object.keys(allow.patterns).map((p) => new RegExp(p));
  const out: string[] = [];
  for (const f of files.filter((x) => x.rel.endsWith(".md"))) {
    for (const m of f.text.matchAll(/(?<![\w.\/-])([A-Za-z0-9][\w.-]*\.md)\b/g)) {
      const name = m[1];
      if (base.has(name) || name.endsWith(".local.md") || name in allow.names || patterns.some((p) => p.test(name))) continue;
      if ((allow.frozen[f.rel] ?? []).includes(name)) continue;
      out.push(`${f.rel}: ${name}`);
    }
  }
  return [...new Set(out)];
}

/** Classes that are violations under the relative-path decision (Part C's path row). */
export const PATH_VIOLATIONS = ["varBody", "mnt", "shared", "renderRel", "ownRef"];

export function pathForms(): string {
  const { counts, examples, inNotes, inHeaders, render } = pathCounts();
  const of = (w2e: string) => sum(PATH_CLASSES.filter((c) => c.w2e === w2e).map((c) => counts[c.key]));
  const ex = (k: string) => [...(examples[k] ?? [])].slice(0, 3).map((t) => `\`${t}\``).join(", ");
  return [
    "Path forms under the relative-path decision: every path token in the plugin's Markdown and script files (`hooks/` exempt), classed once, outside the generated translation notes and GENERATED header comments.",
    "",
    mdTable(["Class", "Tokens", "In W2e", "Examples"], PATH_CLASSES.map((c) => [c.label, counts[c.key], c.w2e, ex(c.key)])),
    "",
    `W2e rewrite set: ${fmt(of("rewritten"))} path tokens (${PATH_CLASSES.filter((c) => c.w2e === "rewritten").map((c) => `${c.key} ${counts[c.key]}`).join(", ")}).`,
    `Left as they are: ${fmt(of("left as is"))} tokens. Removed in W2e with the renderer move (frontmatter patterns): ${fmt(counts.varFront)}. To check by hand: ${fmt(counts.otherRel)}.`,
    `Deleted with the translation notes and GENERATED headers, not rewritten: ${fmt(inNotes)} path tokens in the notes, ${fmt(inHeaders)} in the headers.`,
    `render.py references, all forms (frontmatter patterns included, notes and headers excluded): ${fmt(render)}.`,
  ].join("\n");
}

/** A shipped file's regions: frontmatter, GENERATED header comments, the translation note, and the rest (the body). */
function regions(f: { rel: string; text: string }): { fm: string; hdr: string; note: string; body: string } {
  const fm = f.rel.endsWith("SKILL.md") && f.text.startsWith("---\n") ? f.text.slice(0, f.text.indexOf("\n---\n", 4) + 5) : "";
  const raw = f.text.slice(fm.length);
  const hdr = (raw.match(GENERATED_RE) ?? []).join(" ");
  const rest = raw.replace(GENERATED_RE, "");
  const note = rest.match(LOCATION_NOTE_RE)?.[0] ?? "";
  return { fm, hdr, note, body: stripLocationNote(rest) };
}

/**
 * The two path tallies reconciled: the Phase 1 path hits (P1's first table: `../../`, `shared/`, sibling SKILL.md
 * over the whole plugin, notes and headers included) by where they sit, and the `../../` hits in bodies by the path
 * class of the token that carries them (the path-form table above).
 */
export function reconciliation(): string {
  const files = shippedFiles();
  const pats: [string, RegExp][] = [["`../../`", /\.\.\/\.\.\//g], ["`shared/`", /\bshared\//g], ["`../<skill>/SKILL.md`", /(?<!\.)\.\.\/[a-z0-9-]+\/SKILL\.md/g]];
  const cnt = (t: string, re: RegExp) => (normalize(t).match(new RegExp(re.source, re.flags)) ?? []).length;
  const rows = pats.map(([label, re]) => {
    const r = { body: 0, skillBody: 0, note: 0, hdr: 0, fm: 0 };
    for (const f of files) {
      const g = regions(f);
      const b = cnt(g.body, re);
      r.body += b;
      if (f.rel.startsWith("skills/") || isGolden(f.rel)) r.skillBody += b;
      r.note += cnt(g.note, re);
      r.hdr += cnt(g.hdr, re);
      r.fm += cnt(g.fm, re);
    }
    return { label, ...r, total: r.body + r.note + r.hdr + r.fm };
  });
  const byClass: Record<string, number> = {};
  for (const f of files.filter((x) => /\.(md|py|sh)$/.test(x.rel) && !x.rel.startsWith("hooks/"))) {
    for (const tok of regions(f).body.match(PATH_TOKEN) ?? []) {
      const ups = (tok.match(/\.\.\/\.\.\//g) ?? []).length;
      if (ups) byClass[pathClass(tok.replace(/[.*]+$/, ""), false)] = (byClass[pathClass(tok.replace(/[.*]+$/, ""), false)] ?? 0) + ups;
    }
  }
  const label = (k: string) => PATH_CLASSES.find((c) => c.key === k)?.label ?? k;
  const sib = rows[2];
  return [
    "The two path tallies are different measures. The Phase 1 path hits count pattern matches across the whole plugin, notes and headers included; the path-form table counts path tokens once each, outside the notes and headers, working-folder paths included.",
    "",
    mdTable(["Phase 1 pattern", "Hits", "In bodies", "In the translation notes", "In GENERATED headers", "In frontmatter"], rows.map((r) => [r.label, r.total, r.body, r.note, r.hdr, r.fm])),
    "",
    `The ${sib.label} references in bodies: ${sib.skillBody} in skill bodies, ${sib.body - sib.skillBody} in root documents.`,
    "",
    "The `../../` hits in bodies, by the class of the token that carries them:",
    "",
    mdTable(["Token class", "`../../` hits"], Object.entries(byClass).sort((a, b) => b[1] - a[1]).map(([k, v]) => [label(k), v])),
    "",
    `Listed beside the path hits, not inside them: the ${sum(files.map((f) => (f.text.match(/\/mnt\/skills\/plugin-files\//g) ?? []).length))} hard-coded \`/mnt/skills/plugin-files/\` paths and the ${sum(files.map((f) => { const m = regions(f).note; return m ? m.split("\n").filter(Boolean).length : 0; }))} lines of translation notes (section 0).`,
  ].join("\n");
}
