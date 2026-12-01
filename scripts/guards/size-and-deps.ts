/**
 * Sections 2 and 3: size audit and dependency graph of the shipped plugin.
 *
 * A dependency is a root document (../../<name>.md), a brain document (../../brains/...), the renderer
 * (render.py) or a sibling skill (../<name>/SKILL.md) named in a skill body. The per-skill "In this plugin
 * (generated)" block is stripped first: it names always-on, settings, capability-map, state and QUICKSTART in
 * every skill whether or not that skill uses them.
 *
 * A mention is a "read" when the 100 characters before it (normalized) contain read / reads / consult / load /
 * open / follow / run, a heuristic; the rest are citations ("see ../../x.md"). Instruction load:
 *   direct  = the skill body + always-on.md + every document that body tells the model to read
 *   closure = direct, then every document those documents tell it to read, transitively (an upper bound)
 *
 * The named measure counts every document a body names, whatever the verb before it, and sees the progressive
 * disclosure forms: a shared document's topic file (../../<doc>/<topic>.md), the skill's own
 * references/<name>.md and another skill's ../<skill>/references/<name>.md. Its direct load is the body, always-on.md
 * and everything the body names, with everything a named reference names (a reference is the skill's text moved out).
 * Part C prints both measures.
 */
import { mdTable, normalize, shippedFiles, shippedSkills, stripLocationNote, sum, wordCount, type ShippedFile, type Skill } from "./lib.js";

export const LINE_LIMIT = 500;
export const WORD_LIMIT = 3000;
export const DESC_CHAR_LIMIT = 1536;

const READ_VERB = /\b(read|reads|reading|re-read|consult|consults|load|loads|open|opens|follow|follows|run|runs)\b/i;

export type Dep = { target: string; kind: "doc" | "brain" | "render" | "skill" | "topic" | "ref"; read: boolean };

/** Node ids: "doc:settings", "skill:orientation", "brain:dtc-ecommerce/decision-framework", "render". */
export function depsOf(text: string, self?: string, skillNames: Set<string> = new Set()): Dep[] {
  const t = normalize(text);
  const out = new Map<string, Dep>();
  const add = (target: string, kind: Dep["kind"], at: number) => {
    if (target === `skill:${self}`) return;
    const read = READ_VERB.test(t.slice(Math.max(0, at - 100), at));
    const prev = out.get(target);
    out.set(target, { target, kind, read: read || (prev?.read ?? false) });
  };
  for (const m of t.matchAll(/\.\.\/\.\.\/([A-Za-z0-9-]+)\.md/g)) add(`doc:${m[1]}`, "doc", m.index!);
  // The named measure's forms. A topic's folder is never a brain's, and a reference is a skill's own or a sibling's.
  for (const m of t.matchAll(/\.\.\/\.\.\/(?!brains\/)([a-z0-9-]+)\/([a-z0-9-]+)\.md/g)) add(`topic:${m[1]}/${m[2]}`, "topic", m.index!);
  for (const m of t.matchAll(/(?<![\w./-])references\/([a-z0-9-]+)\.md/g)) if (self) add(`ref:${self}/${m[1]}`, "ref", m.index!);
  for (const m of t.matchAll(/(?<!\.)\.\.\/([a-z0-9-]+)\/references\/([a-z0-9-]+)\.md/g)) add(`ref:${m[1]}/${m[2]}`, "ref", m.index!);
  for (const m of t.matchAll(/\.\.\/\.\.\/brains\/([a-z0-9-]+)\/(brain-config|decision-framework)\.md/g)) add(`brain:${m[1]}/${m[2]}`, "brain", m.index!);
  for (const m of t.matchAll(/render\.py/g)) add("render", "render", m.index!);
  for (const m of t.matchAll(/(?<!\.)\.\.\/([a-z0-9-]+)\/SKILL\.md/g)) add(`skill:${m[1]}`, "skill", m.index!);
  // Un-rerooted repository paths (always-on.md keeps them; the location note says what they mean here).
  for (const m of t.matchAll(/\bshared\/([a-z0-9-]+)/g)) add(skillNames.has(m[1]) ? `skill:${m[1]}` : `doc:${m[1]}`, skillNames.has(m[1]) ? "skill" : "doc", m.index!);
  return [...out.values()].sort((a, b) => a.target.localeCompare(b.target));
}

export type Graph = {
  skills: Skill[];
  files: ShippedFile[];
  words: Map<string, number>;
  deps: Map<string, Dep[]>;
};

export function graph(files = shippedFiles()): Graph {
  const skills = shippedSkills(files);
  const words = new Map<string, number>();
  const deps = new Map<string, Dep[]>();
  const names = new Set(skills.map((s) => s.name));
  for (const s of skills) {
    words.set(`skill:${s.name}`, s.bodyWords);
    deps.set(`skill:${s.name}`, depsOf(stripLocationNote(s.body), s.name, names));
  }
  for (const f of files) {
    const doc = /^([A-Za-z0-9-]+)\.md$/.exec(f.rel)?.[1];
    const brain = /^brains\/([a-z0-9-]+)\/(brain-config|decision-framework)\.md$/.exec(f.rel);
    const topic = /^([a-z0-9-]+)\/([a-z0-9-]+)\.md$/.exec(f.rel);
    const ref = /^skills\/([a-z0-9-]+)\/references\/([a-z0-9-]+)\.md$/.exec(f.rel);
    const id = doc ? `doc:${doc}` : brain ? `brain:${brain[1]}/${brain[2]}` : topic && topic[1] !== "brains" && topic[1] !== "skills" && topic[1] !== "hooks" ? `topic:${topic[1]}/${topic[2]}`
      : ref ? `ref:${ref[1]}/${ref[2]}` : f.rel === "skills/dashboard/scripts/render.py" ? "render" : null;
    if (!id) continue;
    words.set(id, f.words);
    // A reference is its skill's text, so its own `references/` mentions resolve to that skill (step 6).
    if (id !== "render") deps.set(id, depsOf(f.text, ref?.[1], names));
  }
  return { skills, files, words, deps };
}

/** The read-verb measure keeps Phase 1's forms only, so its figures stay comparable across step 6. */
const PHASE1_KINDS = new Set<Dep["kind"]>(["doc", "brain", "skill"]);

function closure(g: Graph, start: string): Set<string> {
  const seen = new Set<string>([start, "doc:always-on"]);
  const queue = [start, "doc:always-on"];
  while (queue.length) {
    const n = queue.shift()!;
    for (const d of g.deps.get(n) ?? []) {
      if (!d.read || !PHASE1_KINDS.has(d.kind) || seen.has(d.target)) continue;
      seen.add(d.target);
      queue.push(d.target);
    }
  }
  return seen;
}

export type Load = { name: string; own: number; direct: number; directSet: string[]; closure: number; closureSet: string[] };

export function loads(g = graph()): Load[] {
  return g.skills.map((s) => {
    const id = `skill:${s.name}`;
    const directSet = [id, "doc:always-on", ...(g.deps.get(id) ?? []).filter((d) => d.read && PHASE1_KINDS.has(d.kind)).map((d) => d.target)];
    const uniq = [...new Set(directSet)];
    const cl = [...closure(g, id)];
    const w = (ids: string[]) => sum(ids.map((i) => g.words.get(i) ?? 0));
    return { name: s.name, own: s.bodyWords, direct: w(uniq), directSet: uniq, closure: w(cl), closureSet: cl };
  });
}

/** The named measure: the body, always-on.md and every document, topic, reference and skill the body names. */
export function loadsNamed(g = graph()): Load[] {
  return g.skills.map((s) => {
    const id = `skill:${s.name}`;
    const set = new Set([id, "doc:always-on", ...(g.deps.get(id) ?? []).filter((d) => d.kind !== "render").map((d) => d.target)]);
    // A reference the body names is the skill's own text moved out, so what it names counts as the body naming it
    // (step 6): followed through references only, never through a document or another skill.
    for (const queue = [...set].filter((t) => t.startsWith("ref:")); queue.length;) {
      for (const d of g.deps.get(queue.shift()!) ?? []) {
        if (d.kind === "render" || set.has(d.target)) continue;
        set.add(d.target);
        if (d.kind === "ref") queue.push(d.target);
      }
    }
    const directSet = [...set];
    const direct = sum(directSet.map((i) => g.words.get(i) ?? 0));
    return { name: s.name, own: s.bodyWords, direct, directSet, closure: direct, closureSet: directSet };
  });
}

const flag = (lines: number, words: number) =>
  [lines > LINE_LIMIT ? "lines" : "", words > WORD_LIMIT ? "words" : ""].filter(Boolean).join(" + ") || "";

export function sizeReport(g = graph()): string {
  const L = new Map(loads(g).map((l) => [l.name, l]));
  const skills = [...g.skills].sort((a, b) => b.bodyWords - a.bodyWords);
  const skillTable = mdTable(
    ["Skill", "Body lines", "Body words", "Over limit", "Desc words", "Desc chars", "Load: direct (words)", "Load: closure (words)"],
    skills.map((s) => [
      s.name, s.bodyLines, s.bodyWords, flag(s.bodyLines, s.bodyWords), wordCount(s.description), [...s.description].length,
      L.get(s.name)!.direct, L.get(s.name)!.closure,
    ]),
  );
  const roots = g.files
    .filter((f) => !f.rel.startsWith("skills/") && !f.rel.startsWith(".") && /\.(md|py|sh)$/.test(f.rel))
    .sort((a, b) => b.words - a.words);
  const rootTable = mdTable(["Root file", "Lines", "Words", "Over limit"], roots.map((f) => [f.rel, f.lines, f.words, flag(f.lines, f.words)]));
  const descChars = sum(g.skills.map((s) => [...s.description].length));
  const descWords = sum(g.skills.map((s) => wordCount(s.description)));
  const overLines = g.skills.filter((s) => s.bodyLines > LINE_LIMIT).length;
  const overWords = g.skills.filter((s) => s.bodyWords > WORD_LIMIT).length;
  const overDesc = g.skills.filter((s) => [...s.description].length > DESC_CHAR_LIMIT).map((s) => s.name);
  return [
    `Skills: ${g.skills.length}. Over ${LINE_LIMIT} body lines: ${overLines}. Over ${WORD_LIMIT} body words: ${overWords}.`,
    `Descriptions: ${descWords} words, ${descChars} characters in all (estimate: ~${Math.round(descChars / 4)} tokens at 4 characters per token); mean ${Math.round(descWords / g.skills.length)} words. Over the ${DESC_CHAR_LIMIT}-character listing cap: ${overDesc.length ? overDesc.join(", ") : "none"}.`,
    `Skill bodies in all: ${sum(g.skills.map((s) => s.bodyWords))} words. Root files in all: ${sum(roots.map((f) => f.words))} words.`,
    "",
    skillTable,
    "",
    rootTable,
  ].join("\n");
}

export function depsReport(g = graph()): string {
  const named = new Map<string, string[]>();
  const readBy = new Map<string, string[]>();
  for (const s of g.skills) {
    for (const d of g.deps.get(`skill:${s.name}`) ?? []) {
      named.set(d.target, [...(named.get(d.target) ?? []), s.name]);
      if (d.read) readBy.set(d.target, [...(readBy.get(d.target) ?? []), s.name]);
    }
  }
  const n = g.skills.length;
  const rows = [...named.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const bucket = (k: number) => (k >= n ? "a: every skill" : k >= 6 ? "a-: 6 or more" : k >= 2 ? "b: 2-5 skills" : "c: one skill");
  const byTarget = mdTable(
    ["Target", "Named by", "With a read verb", "Bucket (named)", "Readers (named)"],
    rows.map(([t, r]) => [t, r.length, (readBy.get(t) ?? []).length, bucket(r.length), r.length >= n ? "all" : r.join(", ")]),
  );
  const perSkill = mdTable(
    ["Skill", "Root docs", "Brain docs", "Sibling skills", "render.py"],
    g.skills.map((s) => {
      const d = g.deps.get(`skill:${s.name}`) ?? [];
      const names = (k: Dep["kind"]) => d.filter((x) => x.kind === k).map((x) => x.target.split(":")[1] + (x.read ? "" : "*")).join(", ");
      return [s.name, names("doc"), names("brain"), names("skill"), d.some((x) => x.kind === "render") ? "yes" : ""];
    }),
  );
  const docToDoc = mdTable(
    ["Root doc", "Words", "Docs and skills it names (read)", "Named as citation only"],
    [...g.deps.entries()]
      .filter(([id]) => !id.startsWith("skill:"))
      .map(([id, d]) => [id, g.words.get(id) ?? 0, d.filter((x) => x.read).map((x) => x.target).join(", "), d.filter((x) => !x.read).map((x) => x.target).join(", ")]),
  );
  const siblingRefs = sum(g.skills.map((s) => (stripLocationNote(s.body).match(/(?<!\.)\.\.\/[a-z0-9-]+\/SKILL\.md/g) ?? []).length));
  const withSibling = g.skills.filter((s) => (g.deps.get(`skill:${s.name}`) ?? []).some((d) => d.kind === "skill")).length;
  return [
    `Sibling-skill references in skill bodies (location note excluded): ${siblingRefs}, in ${withSibling} of ${n} skills.`,
    "In the per-skill table, a name marked * is cited without a read verb nearby (heuristic, see the script header).",
    "",
    perSkill,
    "",
    byTarget,
    "",
    "Root documents are themselves readers:",
    "",
    docToDoc,
  ].join("\n");
}
