import { describe, expect, test } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import {
  ANSWER_OPENING, BRIEFING_OFFER, CLOSING_LINE, LIST_CARRIERS, LIST_END, LIST_START,
  answerFor, capabilityMap, readCapabilities, readmeList,
} from "../scripts/build-capability-map.js";
import { bannedOnSurface } from "./helpers/jargon.js";
import { brainPath, docPath, goldenNames, goldenPath, PLUGIN_DIR as PLUGIN_OUT, pluginSkills, rootDocs, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Letting the customer see what the brain can do: the capability map generated from the
// skills' frontmatter, the answer to "what can you do", one capability pointer per close, the help line in the
// first reply.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const HELP = "Need help? Ask me 'what can you do'.";
const golden = (n: string) => read(goldenPath(n));
const count = (s: string, sub: string) => s.split(sub).length - 1;
const { lines, pointers } = readCapabilities();
const POINTER_LINES = [...new Set(pointers.map((p) => p.line))];
/** The parts of a golden: split at "## Part" headings (one part when there are none). */
const parts = (g: string) => g.split(/^## Part /m);
const between = (t: string) => t.slice(t.indexOf(LIST_START) + LIST_START.length, t.indexOf(LIST_END)).trim();

describe("The capability map: its tables are the declarations; section 1 and the lists are drawn from them", () => {
  test("the committed map is what the builder draws from its own tables (drift), with no dangling repository path", () => {
    expect(read(docPath("capability-map"))).toBe(capabilityMap());
    expect(read(docPath("capability-map")).includes("npm run capability-map (source repository only) draws section 1")).toBe(true);
    expect(/sync-skills|edit the skills/.test(read(docPath("capability-map")))).toBe(false);
  });
  test("the Quickstart's source carries the generated list (drift), in section 5; the READMEs carry none", () => {
    expect(LIST_CARRIERS).toEqual(["docs/quickstart/plugin.md"]);
    for (const f of LIST_CARRIERS) expect(between(read(f)), f).toBe(readmeList());
    const q = read("docs/quickstart/plugin.md");
    expect(q.indexOf("## 5. What to try next") < q.indexOf(LIST_START) && q.indexOf(LIST_START) < q.indexOf("## 6. What it will never do")).toBe(true);
    for (const f of ["README.md", "plugin/attribution-brain/README.md"]) expect(read(f).includes(LIST_START), f).toBe(false);
    // The rendered Quickstarts carry the list without the markers.
    expect(read("plugin/attribution-brain/QUICKSTART.md").includes(readmeList().split("\n")[2])).toBe(true);
    expect(/capability-map:start/.test(read("plugin/attribution-brain/QUICKSTART.md"))).toBe(false);
  });
  test("every line and pointer names a skill in the plugin, at its skill's brain; the builder checks every field", () => {
    const brainOf = new Map(pluginSkills().map((s) => [s.name, s.brain]));
    const scope = { "shared": "both", "dtc-ecommerce": "ecommerce", "b2b-enterprise-slg": "b2b" } as Record<string, string>;
    for (const c of lines) expect(c.scope, c.id).toBe(scope[brainOf.get(c.skill)!]);
    for (const p of pointers) expect(brainOf.has(p.skill), p.skill).toBe(true);
    for (const c of lines) expect(c.id && c.group && c.ability && c.example, c.id).toBeTruthy();
  });
  test("every customer-facing skill has at least one line; the conversion-event picker has none", () => {
    const bySkill = new Map<string, number>();
    for (const c of lines) bySkill.set(c.skill, (bySkill.get(c.skill) ?? 0) + 1);
    for (const s of pluginSkills()) {
      if (s.name === "pick-conversion-event") expect(bySkill.get(s.name) ?? 0, s.name).toBe(0);
      else expect(bySkill.get(s.name) ?? 0, s.name).toBeGreaterThanOrEqual(1);
    }
  });
  test("every map line appears exactly once in the combined list; each brain's answer holds exactly its lines, once", () => {
    const all = readmeList();
    for (const c of lines) expect(count(all, `- ${c.ability}. Try: "${c.example}"`), c.id).toBe(1);
    for (const brain of ["ecommerce", "b2b"] as const) {
      const a = answerFor(brain);
      for (const c of lines) {
        const want = c.scope === "both" || c.scope === brain ? 1 : 0;
        expect(count(a, `- ${c.ability}. Try: "${c.example}"`), `${brain}: ${c.id}`).toBe(want);
      }
    }
  });
  test("the groups come in the approved order; the decided placements hold", () => {
    const a = answerFor("both");
    const order = ["Running the account", "Finding problems", "Deciding", "Reports for others", "Setup"].map((g) => a.indexOf(`**${g}**`));
    expect(order.every((i, k) => i >= 0 && (k === 0 || i > order[k - 1]))).toBe(true);
    const group = (id: string) => lines.find((c) => c.id === id)!.group;
    for (const id of ["ai-assistants", "closed-won", "cost-per-opportunity", "model-compare"]) expect(group(id), id).toBe("deciding");
    expect(lines.some((c) => /\btour\b/i.test(c.ability + c.example))).toBe(false); // the tour stays in the empty state only
  });
  test("one-brain lines: the B2B answer never offers an ecommerce-only ability (the segment gate's route among them)", () => {
    const b2b = answerFor("b2b");
    for (const c of lines.filter((c) => c.scope === "ecommerce")) expect(b2b.includes(c.example), c.id).toBe(false);
    expect(/new versus returning|new customers/i.test(b2b)).toBe(false);
    expect(lines.find((c) => c.id === "new-vs-returning")!.scope).toBe("ecommerce");
  });
  test("no pointer target is a hyphenated skill name (the plugin build would bundle that skill)", () => {
    const names = new Set(pluginSkills().map((s) => s.name));
    for (const p of pointers) expect(p.target.includes("-") && names.has(p.target), `${p.skill} -> ${p.target}`).toBe(false);
  });
  test("the map ships once, at the plugin root; no skill folder carries a copy; skills name it by ../../", () => {
    expect(rootDocs().includes("settings") && rootDocs().includes("capability-map")).toBe(true); // every shared document is at the root
    for (const s of pluginSkills()) expect(existsSync(path.join(PLUGIN_OUT, "skills", s.name, "reference", "capability-map.md")), s.name).toBe(false);
    expect(withTopics(readFileSync(path.join(PLUGIN_OUT, "skills", "orientation", "SKILL.md"), "utf8"), path.join(PLUGIN_OUT, "skills", "orientation", "SKILL.md")).includes("`../../capability-map.md`")).toBe(true);
    expect(withTopics(readFileSync(path.join(REPO_ROOT, brainPath("output-formatting.md")), "utf8")).includes("`../../capability-map.md`")).toBe(true);
    // The pointer ids never pulled a composed skill into an analysis skill.
    for (const n of ["profit-leak-finder", "winning-creative-amplifier"]) expect(withTopics(readFileSync(path.join(PLUGIN_OUT, "skills", n, "SKILL.md"), "utf8"), path.join(PLUGIN_OUT, "skills", n, "SKILL.md")).includes("../handoff-list/SKILL.md"), n).toBe(false);
  });
});

describe("What can you do?", () => {
  test("orientation answers it (A8) from the map, word for word, and its description triggers on the four phrases", () => {
    const O = read(skillPath("orientation"));
    expect(/^### A8\. What can you do$/m.test(O)).toBe(true);
    const o = flat(O);
    expect(/answered from the capability map \(\.\.\/\.\.\/capability-map\.md, section 1\): say the version for the brain in use word for word/.test(o)).toBe(true);
    expect(/This is the one place a list of abilities is said: the briefing and the analyses stay menu-free/.test(o)).toBe(true);
    const d = (matter(O).data as Record<string, string>).description;
    for (const p of ['"what can you do,"', '"help,"', '"what else can I ask,"', '"what do you do,"']) expect(d.includes(p), p).toBe(true);
    expect(d.length).toBeLessThanOrEqual(1024);
  });
  test("goldens: the ecommerce and B2B answers are the map's, end on the one line, and name no skill and no rule", () => {
    const names = pluginSkills().map((s) => s.name).filter((n) => n.includes("-"));
    for (const [g, brain] of [["what-can-you-do.dtc.md", "ecommerce"], ["what-can-you-do.b2b.md", "b2b"]] as const) {
      const t = golden(g);
      const reply = t.slice(t.indexOf(ANSWER_OPENING)).trimEnd();
      expect(reply, g).toBe(answerFor(brain));
      expect(reply.endsWith(CLOSING_LINE)).toBe(true);
      for (const n of names) expect(reply.includes(n), `${g}: ${n}`).toBe(false);
      expect(/\bskill\b|\bRun \d|\bSPEC\b|\brule \d|DF-[A-Z]/.test(reply), g).toBe(false);
      expect(bannedOnSurface(reply), g).toEqual([]);
      expect(/Analysis:|Attribution is not responsible for recommendations/.test(reply), `${g}: not an analysis`).toBe(false);
    }
  });
  test("golden: as the first message, the usual reply without the help line, then the list in place of beat 1, then the briefing offer", () => {
    const g = golden("first-contact.what-can-you-do.md");
    const before = g.slice(g.indexOf("**Before the yes"), g.indexOf("**The customer:**"));
    const after = g.slice(g.indexOf("**After the yes"));
    expect(/Connected to \*\*Acme \(project 1234\)\*\*, signed in as maria@acme\.example\.\n/.test(before)).toBe(true);
    expect(before.includes(HELP)).toBe(false);
    // The question ends the reply, saying the list follows.
    expect(before.trimEnd().endsWith("Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll show you what I can do for this account; say no and I'll show you how to switch.")).toBe(true);
    expect(after.slice(after.indexOf(ANSWER_OPENING)).trimEnd()).toBe(`${answerFor("ecommerce")}\n\n${BRIEFING_OFFER}`);
    expect(/Analysis:|Studying/.test(after)).toBe(false);
  });
  test("orientation marks the explicit help request as the one exception to the no-menu rule", () => {
    const O = flat(read(skillPath("orientation")));
    expect(/This is the one place a list of abilities is said: the briefing and the analyses stay menu-free, and an analysis close carries at most one capability pointer/.test(O)).toBe(true);
    expect(/not a menu of analyses\. The one exception is the customer's own "what can you do" \(A8\), answered from the capability map/.test(O)).toBe(true);
  });
});

describe("One capability pointer per close, tied to the data", () => {
  test("the rule lives in output-formatting; the briefing carries none; every skill with a row says so in its close", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/The capability pointer\. After the next step \(and after the tracking prescription, which keeps its place at the head of the next-step section\), an analysis close may carry at most one more line/.test(F)).toBe(true);
    // The close's pointer rules are guarded in eval/gated-task-writes.test.ts.
    expect(/Standing lines are not pointers\. A close\'s standing lines are the plan-file line/.test(F)).toBe(true);
    expect(/One pointer at most: the briefing never lists abilities and takes no line from the capability map's pointer table/.test(flat(read(skillPath("briefing"))))).toBe(true);
    const withRows = new Set(pointers.map((p) => p.skill));
    for (const s of pluginSkills()) {
      const closing = withTopics(readFileSync(s.file, "utf8"), s.file).split("\n## Closing\n")[1]?.split("\n## ")[0] ?? "";
      expect(/\*\*The capability pointer\.\*\* After the next step, at most one/.test(closing), s.name).toBe(withRows.has(s.name));
    }
    expect(pointers.some((p) => p.skill === "briefing")).toBe(false);
  });
  test("the pairings: keyword list -> keyword report; paid line under target -> platform check; long list -> hand-off; recap -> board page", () => {
    const has = (skill: string, target: string) => pointers.some((p) => p.skill === skill && p.target === target);
    expect(has("profit-leak-finder", "keyword-leaks") && has("profit-leak-finder", "platform-check") && has("profit-leak-finder", "hand-off-list")).toBe(true);
    expect(has("weekly-pacing-review", "platform-check") && has("winning-creative-amplifier", "hand-off-list") && has("recap", "board-page")).toBe(true);
    const plat = pointers.find((p) => p.target === "platform-check")!.line;
    expect(plat).toBe("Your ad platform's own number may differ; paste it and I'll match them up.");
    expect(/probably|higher/i.test(plat)).toBe(false); // never a claim about a number the brain hasn't seen
  });
  test("goldens for three pairings: the next step first, then the one pointer, word for word", () => {
    const cases: [string, string][] = [
      ["capability-pointer.keyword-leaks.md", "For a keyword-by-keyword check of your search spend, ask me for the keyword leak report."],
      ["capability-pointer.platform-check.md", "Your ad platform's own number may differ; paste it and I'll match them up."],
      ["capability-pointer.handoff-list.md", "I can turn this into a short hand-off list for the team that runs these lines."],
    ];
    for (const [g, line] of cases) {
      const p = parts(golden(g)).filter((x) => x.includes("**The close"))[0];
      const ls = p.split("\n").map((l) => l.trim()).filter(Boolean);
      expect(ls[ls.length - 1], g).toBe(line);
      expect(ls.findIndex((l) => l.startsWith("Next:")), g).toBeLessThan(ls.length - 1);
    }
  });
  test("the tracking prescription keeps its place: tracking first, the channel step, then the pointer", () => {
    const p2 = parts(golden("capability-pointer.platform-check.md"))[2];
    const ls = p2.split("\n").slice(1).map((l) => l.trim()).filter((l) => l && !l.startsWith("**"));
    expect(ls[0].startsWith("Next: get tracking fixed first")).toBe(true);
    expect(ls[ls.length - 1]).toBe("Your ad platform's own number may differ; paste it and I'll match them up.");
  });
  test("a close that already makes the offer adds no pointer line", () => {
    const p2 = parts(golden("capability-pointer.handoff-list.md"))[2];
    expect(/I can make it a hand-off list for them/.test(p2)).toBe(true);
    for (const l of POINTER_LINES) expect(p2.includes(l), l).toBe(false);
  });
  test("no golden close carries two pointers, and no briefing golden carries one", () => {
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      const t = golden(g).replace(/<!--[\s\S]*?-->/g, "");
      for (const p of parts(t)) {
        const n = POINTER_LINES.reduce((k, l) => k + count(p, l), 0);
        expect(n, g).toBeLessThanOrEqual(1);
      }
      if (g.startsWith("briefing")) for (const l of POINTER_LINES) expect(t.includes(l), `${g}: ${l}`).toBe(false);
    }
  });
});

describe("The help line in the first reply", () => {
  test("rule 10 amended in place, in the rules file", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(t.includes(`the one settings line (below); the help line ("${HELP}"`), f).toBe(true);
      expect(/with the access line, the help line and the opening working line/.test(t), f).toBe(true);
      expect(/A scheduled run never carries the help line: no one is there to ask/.test(t), f).toBe(true);
    }
  });
  test("orientation states the order of the first reply", () => {
    // The question moved last, the briefing statement folded into it. Since 6(b2) the order is the
    // first-contact gate's, in the rules file, and orientation's A2 points there.
    const r10 = flat(read("plugin/attribution-brain/always-on.md"));
    expect(/The reply before the yes carries only these lines, in this order: the connection line/.test(r10)).toBe(true);
    expect(/the one settings line \(below\); the help line \("Need help\? Ask me 'what can you do'\."\); and, last, the identity question with the briefing statement folded into it/.test(r10)).toBe(true);
    expect(/The reply before the yes is the first-contact gate's \(\.\.\/\.\.\/always-on\.md, The reply before the yes\)/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
  test("every golden that holds the first reply carries the help line once, after the settings line, before the briefing line", () => {
    const replies: [string, number][] = [
      ["first-contact.opening-phrase.md", 1], ["first-contact.question-led.md", 1],
      ["first-contact.saved-account.md", 3], ["settings.mismatched-block.md", 3],
    ];
    for (const [g, n] of replies) {
      const t = golden(g);
      expect(count(t, HELP), g).toBe(n);
      // The help line comes right before the question, which ends the reply.
      const qs = [...t.matchAll(/Is \*\*[^*]+\*\* the account you want to analyze\? Say yes/g)];
      for (const m of qs) {
        const before = t.slice(0, m.index);
        expect(before.trimEnd().endsWith(HELP), `${g}: the help line comes right before the question`).toBe(true);
      }
      for (const m of t.matchAll(/Using your settings for|No saved settings in this chat/g)) {
        expect(t.indexOf(HELP, m.index) > m.index!, `${g}: the help line follows the settings line`).toBe(true);
      }
    }
  });
  test("a scheduled run never carries it", () => {
    for (const g of ["scheduled-run.md", "scheduled-run.weekly-dashboard.md", "monday-summary.md", "settings.scheduled-clause.md"]) {
      expect(golden(g).includes(HELP), g).toBe(false);
    }
  });
});
