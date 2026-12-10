import { describe, expect, test } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { LIST_CARRIERS, LIST_END, LIST_START, answerFor, capabilityMap, readCapabilities, readmeList } from "../scripts/build-capability-map.js";
import { PLUGIN_COPY, pluginQuickstart } from "../scripts/build-quickstart.js";
import { REAL_TREES, SERVED_REFS, namedRefs, namesPart, partNames, rawHeadings, renderRefs, servedRefs } from "../scripts/build-served-refs.js";
import { BRAIN_TOOLS, brainTools, renderTools } from "../scripts/build-brain-tools.js";
import { refArg } from "../scripts/served-manifest.js";
import { REPO_ROOT, brainAbs, docPath, pluginSkills, rootDocs, withTopics } from "../scripts/plugin-paths.js";

// Generated files equal what their builders write: the capability map and the list drawn from it, and QUICKSTART.md.
// The map's builder keeps each brain's lines in that brain.

const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const count = (s: string, sub: string) => s.split(sub).length - 1;
const between = (t: string) => t.slice(t.indexOf(LIST_START) + LIST_START.length, t.indexOf(LIST_END)).trim();
const { lines, pointers } = readCapabilities();
const SCOPE: Record<string, string> = { "shared": "both", "dtc-ecommerce": "ecommerce", "b2b-enterprise-slg": "b2b" };

describe("The capability map: its tables are the declarations; section 1 and the lists are drawn from them", () => {
  test("the committed map is what the builder draws from its own tables (drift)", () => {
    expect(read(docPath("capability-map"))).toBe(capabilityMap());
  });
  test("the Quickstart's source carries the generated list (drift); the READMEs carry none", () => {
    expect(LIST_CARRIERS).toEqual(["docs/quickstart/plugin.md"]);
    for (const f of LIST_CARRIERS) expect(between(read(f)), f).toBe(readmeList());
    for (const f of ["README.md", "plugin/attribution-brain/README.md"]) expect(read(f).includes(LIST_START), f).toBe(false);
    // The rendered Quickstart carries the list without the markers.
    expect(read("QUICKSTART.md").includes(readmeList().split("\n")[2])).toBe(true);
    expect(/capability-map:start/.test(read("QUICKSTART.md"))).toBe(false);
  });
  test("every line and pointer names a skill in the plugin, at its skill's brain; the builder checks every field", () => {
    const brainOf = new Map(pluginSkills().map((s) => [s.name, s.brain]));
    for (const c of lines) expect(c.scope, c.id).toBe(SCOPE[brainOf.get(c.skill)!]);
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
  test("one-brain lines: the B2B answer never offers an ecommerce-only ability", () => {
    const b2b = answerFor("b2b");
    const ecommerceOnly = lines.filter((c) => c.scope === "ecommerce");
    expect(ecommerceOnly.length).toBeGreaterThan(0);
    for (const c of ecommerceOnly) expect(b2b.includes(c.example), c.id).toBe(false);
  });
  test("no pointer target is a hyphenated skill name (the plugin build would bundle that skill)", () => {
    const names = new Set(pluginSkills().map((s) => s.name));
    for (const p of pointers) expect(p.target.includes("-") && names.has(p.target), `${p.skill} -> ${p.target}`).toBe(false);
  });
  test("the map ships once, at the root; no skill folder carries a copy; skills name it by ../../", () => {
    expect(rootDocs().includes("settings") && rootDocs().includes("capability-map")).toBe(true);
    for (const s of pluginSkills()) expect(existsSync(brainAbs("skills", s.name, "reference", "capability-map.md")), s.name).toBe(false);
    const orientation = brainAbs("skills", "orientation", "SKILL.md");
    expect(withTopics(readFileSync(orientation, "utf8"), orientation).includes("`../../capability-map.md`")).toBe(true);
    expect(withTopics(readFileSync(brainAbs("output-formatting.md"), "utf8")).includes("`../../capability-map.md`")).toBe(true);
    // The pointer ids never pulled a composed skill into an analysis skill.
    for (const n of ["profit-leak-finder", "winning-creative-amplifier"]) {
      const f = brainAbs("skills", n, "SKILL.md");
      expect(withTopics(readFileSync(f, "utf8"), f).includes("../handoff-list/SKILL.md"), n).toBe(false);
    }
  });
});

describe("The capability map: a line's brain is its skill's brain field", () => {
  test("every shared skill with a capabilities entry appears in both brains' answers", () => {
    const shared = new Set(pluginSkills().filter((s) => s.brain === "shared").map((s) => s.name));
    let n = 0;
    for (const c of lines.filter((l) => shared.has(l.skill))) {
      n++;
      for (const b of ["ecommerce", "b2b"] as const) expect(answerFor(b, lines).includes(`- ${c.ability}. Try: "${c.example}"`), `${c.skill}/${c.id} in ${b}`).toBe(true);
    }
    expect(n).toBeGreaterThan(15);
  });
  test("the only: key is retired; a brain skill's lines stay in its brain", () => {
    for (const s of pluginSkills()) expect(/^\s+only:/m.test(matter.read(s.file).matter), s.name).toBe(false);
    for (const c of lines) {
      const brain = pluginSkills().find((s) => s.name === c.skill)!.brain;
      expect(c.scope, c.id).toBe(SCOPE[brain]);
    }
  });
});

describe("The Quickstart", () => {
  test("QUICKSTART.md is its source's clean text (run npm run quickstart)", () => {
    expect(readFileSync(PLUGIN_COPY, "utf8")).toBe(pluginQuickstart());
  });
  test("no maintainer or VERIFY flag, comment or screenshot slot reaches QUICKSTART.md", () => {
    expect(/VERIFY|<!--|\[\[SCREENSHOT/.test(readFileSync(PLUGIN_COPY, "utf8"))).toBe(false);
  });
});

describe("The cross-repository check files: served-refs.json and brain-tools.json (run npm run served-refs, npm run brain-tools)", () => {
  const version = (JSON.parse(readFileSync(path.join(REPO_ROOT, "plugin/attribution-brain/.claude-plugin/plugin.json"), "utf8")) as { version: string }).version;
  const refs = servedRefs();
  const tools = brainTools();
  const inTree = (rel: string) => rel === "QUICKSTART.md" ? "served"
    : existsSync(path.join(REAL_TREES.plugin, rel)) ? "plugin" : existsSync(path.join(REAL_TREES.served, rel)) ? "served" : null;
  test("the committed served-refs.json is what the builder writes from the brain's text (drift)", () => {
    expect(readFileSync(path.join(REPO_ROOT, SERVED_REFS), "utf8")).toBe(renderRefs(refs));
  });
  test("served-refs: the plugin's version; every expect is a file of one tree, resident exactly when it is in the plugin", () => {
    expect(refs.version).toBe(version);
    expect(refs.refs.length).toBeGreaterThan(100);
    for (const r of refs.refs) {
      const where = inTree(r.expect);
      expect(where, `${r.from}: ${r.path}`).not.toBeNull();
      expect(r.resident, `${r.from}: ${r.path}`).toBe(where === "plugin");
    }
  });
  test("served-refs: every section is a heading of its document, exactly as written there", () => {
    const withSection = refs.refs.filter((r) => r.section !== null);
    expect(withSection.length).toBeGreaterThan(0);
    for (const r of withSection) {
      const file = r.expect === "QUICKSTART.md" ? REAL_TREES.quickstart : path.join(inTree(r.expect) === "plugin" ? REAL_TREES.plugin : REAL_TREES.served, r.expect);
      expect(rawHeadings(readFileSync(file, "utf8")), `${r.from}: ${r.path}, section ${r.section}`).toContain(r.section);
    }
  });
  test("named pointers: every (`<path>`, <Name>) names a heading or a bold run-in of that document", () => {
    const named = namedRefs();
    expect(named.length).toBeGreaterThan(100);
    const broken = named.filter((r) => {
      const where = inTree(r.expect);
      if (where === null) return true;
      const file = r.expect === "QUICKSTART.md" ? REAL_TREES.quickstart : path.join(where === "plugin" ? REAL_TREES.plugin : REAL_TREES.served, r.expect);
      return !namesPart(r.name, partNames(readFileSync(file, "utf8")));
    }).map((r) => `${r.from}: (${r.path}, ${r.name})`);
    expect(broken).toEqual([]);
  });
  test("named pointers: a moved part fails, a qualifier after the name passes", () => {
    const parts = partNames("# Doc\n\n## The study window\n\n**Writes only through the write path.** Files are\n\n10b. **The Monday form.**\n");
    expect(namesPart("The study window: computed, not reasoned", parts)).toBe(true);
    expect(namesPart("Writes only through the write path", parts)).toBe(true);
    expect(namesPart("Protocol step 10b", parts)).toBe(true);
    expect(namesPart("File locations", parts)).toBe(false);
    expect(namesPart("Remembering is writing", parts)).toBe(false);
    expect(namesPart("The study windows", parts)).toBe(false);
  });
  test("the committed brain-tools.json is what the builder writes from the brain's text (drift)", () => {
    expect(readFileSync(path.join(REPO_ROOT, BRAIN_TOOLS), "utf8")).toBe(renderTools(tools));
  });
  test("brain-tools: the plugin's version; every skill's required tools; get_brain_doc with path, version and section", () => {
    expect(tools.version).toBe(version);
    const attribution = new Set(tools.tools.filter((t) => t.server === "attribution").map((t) => t.name));
    for (const s of pluginSkills()) {
      const req = (matter.read(s.file).data as { metadata?: { required_tools?: string } }).metadata?.required_tools ?? "";
      for (const t of req.split(",").map((x) => x.trim()).filter(Boolean)) expect(attribution.has(t), `${s.name}: ${t}`).toBe(true);
    }
    expect(tools.tools.find((t) => t.name === "get_brain_doc")?.params).toEqual(["path", "section", "version"]);
  });
  test("brain-tools: a tool is optional only when the text uses it when the connection offers it, and never one a skill requires", () => {
    const optional = tools.tools.filter((t) => t.optional).map((t) => t.name);
    expect(optional).toEqual(expect.arrayContaining(["get_project_state", "put_project_state"]));
    const required = new Set(pluginSkills().flatMap((s) => ((matter.read(s.file).data as { metadata?: { required_tools?: string } }).metadata?.required_tools ?? "").split(",").map((x) => x.trim())));
    for (const n of optional) expect(required.has(n), n).toBe(false);
    for (const n of ["render_brain_page", "get_cohort_report", "get_first_time_purchasers_report"]) expect(tools.tools.find((t) => t.name === n)?.optional, n).toBe(false);
    expect(tools.tools.filter((t) => t.server === "projects").every((t) => !t.optional)).toBe(true);
  });
  test("served-manifest: --ref with no commit is refused, not read as HEAD", () => {
    expect(refArg([])).toBe("HEAD");
    expect(refArg(["--ref", "HEAD~1"])).toBe("HEAD~1");
    expect(() => refArg(["--ref"])).toThrow(/--ref needs a commit/);
    expect(() => refArg(["--ref", "--other"])).toThrow(/--ref needs a commit/);
  });
  test("brain-tools: every Projects method is one the Projects surface lists and the brain may call", () => {
    const S = JSON.parse(readFileSync(path.join(REPO_ROOT, "scripts/project-tool-surface.json"), "utf8")) as { methods: Record<string, unknown>; brain_never: string[] };
    for (const t of tools.tools.filter((x) => x.server === "projects")) {
      expect(t.name in S.methods, t.name).toBe(true);
      expect(S.brain_never.includes(t.name), t.name).toBe(false);
    }
  });
});
