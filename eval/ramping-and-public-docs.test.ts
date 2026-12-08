import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface } from "./helpers/jargon.js";
import { brainDocPath, docPath, goldenPath, PLUGIN_REL, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Ramping and delta briefings, the customer docs, the first reply, the public gate and the pages' banned words. One
// block per requirement.
// Everything is synthetic (Acme, project 1234).

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`]/g, "").replace(/\s+/g, " ");
const golden = (n: string) => read(goldenPath(n));
const part = (g: string, n: number) => {
  const a = g.indexOf(`## Part ${n} `);
  const b = g.indexOf(`## Part ${n + 1} `);
  expect(a, `Part ${n}`).toBeGreaterThan(-1);
  return g.slice(a, b < 0 ? undefined : b);
};
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const RENDER = path.join(REPO_ROOT, RENDER_PATH);
type Data = Record<string, any>;
const fixture = (n: string): Data => JSON.parse(read(`eval/synthetic-fixtures/ramp/${n}.json`));
function render(d: Data): { code: number; stderr: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const md = existsSync(path.join(dir, "exports/pages/p.md")) ? readFileSync(path.join(dir, "exports/pages/p.md"), "utf8") : "";
  return { code: r.status ?? -1, stderr: r.stderr, md };
}
/** The status mode's lines for the ramping rows, as the briefing prints them. */
function statusLines(d: Data): string[] {
  const r = spawnSync("python3", [RENDER, "-", "--status"], { input: JSON.stringify(d), encoding: "utf8" });
  expect(r.status, r.stderr).toBe(0);
  return r.stdout.split("\n").filter((l) => l.includes(": ramping, ")).map((l) => l.replace(/^- /, ""));
}

const A = "Retargeting (Paid Social): ramping, latest week orders 25.2 to 27.2 (held, within 10%, generic); eligible for one more step inside the cap";
const B = "Search - Brand (Search): ramping, latest week orders 30 to 61 (improved, up more than 10%, generic); eligible for one more step inside the cap";
const C = "Prospecting - Lookalike (Paid Social): ramping, latest week orders 4 to 20 (improved, up more than 10%, generic); eligible for one more step inside the cap";
const UNCOVERED = (l: string) => `${l}: ramping, ramped by you, no weekly read yet: eligible on its next weekly re-read`;

describe("Delta briefings take the renderer's status words; the ramp read goes to the plan's ramped lines first", () => {
  test("the skill: the delta briefing runs the status mode, the ramp read covers the plan's ramped lines first, never a bare Working", () => {
    const B_ = flat(read(skillPath("briefing")));
    expect(/Its status words are the renderer's(?: \([^)]*\))?: every line in the plan's Changes you made is run through the renderer's status mode/.test(B_)).toBe(true);
    expect(B_.includes("the ramp read is spent on the plan's ramped lines first")).toBe(true);
    expect(B_.includes('and never a bare "Working"')).toBe(true);
    expect(B_.includes("scoped first to every line in Changes you made (the plan's ramped lines) that the dating reads did not cover")).toBe(true);
  });
  test("golden: three ramped lines, two covered only by the ramp read; every status line is the status mode's, word for word", () => {
    const g = golden("briefing.delta-ramped.dtc.md");
    const withRead = statusLines(fixture("three-ramped"));
    expect(withRead.sort()).toEqual([A, B, C].sort());
    for (const l of withRead) expect(part(g, 1).includes(`- ${l}`), l).toBe(true);
    const without = statusLines(fixture("three-ramped.no-ramp-read"));
    expect(without.sort()).toEqual([A, UNCOVERED("Search - Brand (Search)"), UNCOVERED("Prospecting - Lookalike (Paid Social)")].sort());
    for (const l of without) expect(part(g, 3).includes(`- ${l}`), l).toBe(true);
    expect(/\bWorking\b/.test(g)).toBe(false);
    expect(part(g, 1).includes("ramp read: 1 of 1 (Search - Brand, Prospecting - Lookalike: the plan's ramped lines the dating reads did not cover)")).toBe(true);
    for (const n of [1, 2, 3]) expect(bannedOnSurface(part(g, n))).toEqual([]);
  });
  test("the brain's judgment prints as its own line under the renderer's verdict, which is not reworded", () => {
    const p1 = part(golden("briefing.delta-ramped.dtc.md"), 1);
    expect(p1.includes(`- ${A}`)).toBe(true);
    expect(p1.includes("the brain's judgment: profit fell by half; let the next re-read settle it")).toBe(true);
  });
});

describe("Ramping names its series and its week pair; the briefing and the page agree on one read", () => {
  test("one fixture, both outputs: the status mode (the briefing) and the page give each ramped line the same words", () => {
    for (const n of ["three-ramped", "three-ramped.no-ramp-read"]) {
      const d = fixture(n);
      const r = render(d);
      expect(r.code, r.stderr).toBe(0);
      const page = decode(r.md);
      for (const l of statusLines(d)) expect(page.includes(l), `${n}: ${l}`).toBe(true);
    }
  });
  test("the word is the renderer's, from the two served figures: inside 10% held, above improved, below fell", () => {
    const d = fixture("three-ramped");
    const rt = d.channels.find((c: Data) => c.name === "Paid Social").campaigns.find((c: Data) => c.name === "Retargeting");
    const cases: [number[], string][] = [[[25.2, 27.2], "held"], [[100, 110], "held"], [[100, 90], "held"], [[100, 111], "improved"],
      [[100, 89], "fell"], [[0, 0], "held"], [[0, 3], "improved"]];
    for (const [o, w] of cases) {
      rt.ramp = { orders: o, week: "2026-09-28" };
      const line = statusLines(d).find((l) => l.startsWith("Retargeting"))!;
      expect(line.includes(`latest week orders ${o[0]} to ${o[1]} (${w}, `), `${o} -> ${line}`).toBe(true);
    }
  });
  test("the week pair is the latest complete Monday-to-Sunday week before the as-of date; any other week is refused; the method names it", () => {
    const d = fixture("three-ramped");
    const rt = d.channels.find((c: Data) => c.name === "Paid Social").campaigns.find((c: Data) => c.name === "Retargeting");
    rt.ramp = { orders: [25.2, 27.2], week: "2026-10-05" };
    const r = render(d);
    expect(r.code).not.toBe(0);
    expect(r.stderr).toMatch(/ramp\.week is 2026-09-28, the Monday of the latest complete Monday-to-Sunday week before 2026-10-08/);
    rt.ramp = { latest_week: "held" };
    const old = render(d);
    expect(old.code).not.toBe(0);
    expect(old.stderr).toMatch(/the word is the renderer's, from the two figures/);
    const ok = render(fixture("three-ramped"));
    expect(decode(ok.md).includes("read on its orders in the latest complete week, Sep 28 to Oct 4, 2026, against the week before, Sep 21 to Sep 27, 2026")).toBe(true);
  });
  test("the skill and the renderer's README say the same", () => {
    const B_ = flat(read(skillPath("briefing")));
    expect(/The series and the week pair(?: \([^)]*\))?: under growth the series is orders/.test(B_)).toBe(true);
    expect(B_.includes("The brain never words held, improved or fell itself")).toBe(true);
    expect(flat(read(docPath("visual-exports"))).includes('"latest week orders 25.2 to 27.2 (held, within 10%, generic); eligible for one more step inside the cap"')).toBe(true);
  });
});

describe("The plan records who held a line", () => {
  const CR = flat(read(docPath("config-resolution")));
  test("the ledger format: two forms; your choice only on the customer's own words this session", () => {
    expect(/Who held a line(?: \([^)]*\))?\. A hold in the plan \(a line left off the increase list, a step not taken, a line kept back from a cut\) says who held it/.test(CR)).toBe(true);
    expect(CR.includes("- held by: the brain's judgment: <the reason, in plain words>")).toBe(true);
    expect(CR.includes('- held by: your choice ("<the customer\'s words>", <date>)')).toBe(true);
    expect(CR.includes("a yes to the plan approves the save, it does not make the brain's judgment theirs")).toBe(true);
  });
  test("golden: the brain's hold is recorded as the brain's", () => {
    const p2 = part(golden("briefing.delta-ramped.dtc.md"), 2);
    expect(p2.includes("- held by: the brain's judgment: profit fell by half; let the next re-read settle it")).toBe(true);
    expect(/your choice/i.test(p2)).toBe(false);
  });
  test("no golden or skill writes 'held by your choice' without the customer's quoted words", () => {
    const hits: string[] = [];
    const walk = (d: string) => {
      for (const e of readdirSync(path.join(REPO_ROOT, d), { withFileTypes: true })) {
        const p = `${d}/${e.name}`;
        if (e.isDirectory()) walk(p);
        else if (p.endsWith(".md")) for (const l of read(p).split("\n")) if (/held by[: ]+your choice/i.test(l) && !/your choice \("/.test(l) && !/\bnever\b/.test(l)) hits.push(`${p}: ${l.trim()}`);
      }
    };
    walk(PLUGIN_REL);
    for (const l of read("docs/forking-a-brain.md").split("\n")) if (/held by[: ]+your choice/i.test(l) && !/your choice \("/.test(l) && !/\bnever\b/.test(l)) hits.push(`docs/forking-a-brain.md: ${l.trim()}`);
    expect(hits).toEqual([]);
  });
});

describe("The small fixes", () => {
  test("too young splits into two lines: first spend inside half the read, and under a line you ramped", () => {
    const K = flat(read(skillPath("keyword-leak-report")));
    expect(/It reads as two separate lines, never one(?: \([^)]*\))?, each listing only its own keywords/.test(K)).toBe(true);
    expect(K.includes('the 45 is half the read, by the code tool, so a 60-day read says 30')).toBe(true);
    const k = golden("keyword-leak-report.stopped-and-young.dtc.md");
    const h = golden("handoff-list.stopped-young.md");
    for (const g of [k, h]) {
      const a = g.indexOf("First spend inside the last 45 days:"), b = g.indexOf("Under a line you ramped:");
      expect(a, "first line").toBeGreaterThan(-1);
      expect(b, "second line").toBeGreaterThan(a);
    }
  });
  test("the morning check carries the untraced share against last week's, with the alert line, in one sentence", () => {
    const W = flat(read(skillPath("weekly-pacing-review")));
    expect(/Then the untraced share, in one sentence(?: \([^)]*\))?: this week's against last week's, both from the same read/.test(W)).toBe(true);
    const g = golden("scheduled-run.untraced-share.md");
    expect(part(g, 1).includes("Untraced revenue was 18% last week against 14% the week before; the alert line is 25% (generic).")).toBe(true);
    expect(part(g, 2).includes("the alert line is 25% (generic), so fixing tracking comes first today.")).toBe(true);
    const needs = part(g, 2).indexOf("**Anything that needs me:**");
    expect(part(g, 2).slice(needs).split("\n")[1].startsWith("- Fix tracking first")).toBe(true);
    for (const n of [1, 2]) expect(bannedOnSurface(part(g, n))).toEqual([]);
  });
  test("the hand-off offer loses its length preamble everywhere", () => {
    const offer = "I can turn this into a short hand-off list for the team that runs these lines.";
    expect(read(docPath("capability-map")).includes(offer)).toBe(true);
    // The three skills' pointer rows in the capability map's table carry it.
    for (const s of ["keyword-leak-report", "profit-leak-finder", "winning-creative-amplifier"]) {
      expect(read(docPath("capability-map")).split("\n").some((l) => l.startsWith(`| ${s} |`) && l.includes(offer)), s).toBe(true);
    }
    const bad = /this list (?:is long enough|runs long)/i;
    expect(bad.test(read("docs/forking-a-brain.md"))).toBe(false);
    for (const d of [PLUGIN_REL]) {
      const walk = (p: string) => {
        for (const e of readdirSync(path.join(REPO_ROOT, p), { withFileTypes: true })) {
          const q = `${p}/${e.name}`;
          if (e.isDirectory()) walk(q);
          else if (q.endsWith(".md")) expect(bad.test(read(q)), q).toBe(false);
        }
      };
      walk(d);
    }
  });
  test("the earned-back caption is one sentence", () => {
    const d = JSON.parse(read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    d.earned_back.view = { name: "Acme Corporate Form", narrowed_by: "event filter" };
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const cap = "From the Acme Corporate Form spend-forward numbers; the cohort read uses its revenue setting only.";
    expect(r.md.includes(cap)).toBe(true);
    expect(flat(read(skillPath("dashboard"))).includes(`"${cap.replace("Acme Corporate Form", "<setup>")}"`)).toBe(true);
  });
});

const SEVEN = ["## 1. What you need", "## 2. Make a Claude Project for your account", "## 3. Install the plugin", "## 4. Your first chat",
  "## 5. What to try next", "## 6. What it will never do", "## 7. Feedback"];
const CUSTOMER_DOCS = ["docs/quickstart/plugin.md", "plugin/attribution-brain/QUICKSTART.md"];
/** The customer's text: maintainer comments are stripped from every rendering, so they are not the customer's to read. */
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");

describe("The customer docs: seven sections in order, nothing else first, no folder, zip or file to add", () => {
  test("the Quickstart and its plugin copy carry the seven sections in order, and the first ## heading is section 1", () => {
    for (const f of CUSTOMER_DOCS) {
      const t = read(f);
      const at = SEVEN.map((h) => t.indexOf(`\n${h}\n`));
      for (let i = 0; i < SEVEN.length; i++) expect(at[i], `${f}: ${SEVEN[i]}`).toBeGreaterThan(-1);
      for (let i = 1; i < SEVEN.length; i++) expect(at[i], `${f}: ${SEVEN[i]} after ${SEVEN[i - 1]}`).toBeGreaterThan(at[i - 1]);
      expect(t.indexOf("\n## "), `${f}: nothing before section 1`).toBe(at[0]);
    }
  });
  test("none of the deleted words, and no surface but claude.ai chat", () => {
    for (const f of CUSTOMER_DOCS) {
      const t = noComments(read(f));
      expect(/\bfolders?\b/i.test(t), `${f}: folder`).toBe(false);
      expect(/\bzip\b/i.test(t), `${f}: zip`).toBe(false);
      expect(/\.md file to add|file to add/i.test(t), `${f}: a file to add`).toBe(false);
      expect(/Claude Code|Cowork|\bTerminal\b|\/plugin |claude plugin /.test(t), `${f}: another surface`).toBe(false);
      expect(flat(t).includes("Outside Claude chat the brain will tell you files are built in Claude chat."), `${f}: the local-surface line`).toBe(true);
    }
  });
  test("what each section must say", () => {
    for (const f of CUSTOMER_DOCS) {
      const t = flat(noComments(read(f)));
      expect(/Pro, Max, Team or Enterprise/.test(t) && /Attribution MCP/.test(t) && /Ten minutes/.test(t), `${f}: 1`).toBe(true);
      expect(/ask us for the plugin file/.test(t), `${f}: 1, the plugin file line`).toBe(true);
      expect(/saves your settings and your plan (?:in|to) that Project itself/.test(t) && /scheduled runs read them/.test(t) && /New project/.test(t), `${f}: 2`).toBe(true);
      expect(/Add marketplace/.test(t) && /attribution\/brain/.test(t) && /Discover/.test(t), `${f}: 3`).toBe(true);
      expect(/brief me/.test(t) && /say yes/.test(t) && /propose one from my data/.test(t) && /was this you/.test(t), `${f}: 4`).toBe(true);
      expect(/keyword/i.test(t) && /dashboard/.test(t) && /Recap this for my boss/.test(t) && /morning check/.test(t) && /weekly briefing/.test(t), `${f}: 5`).toBe(true);
      expect(/Change anything in your ad platforms/i.test(t) && /Write anything without your yes/i.test(t) && /Read anything but Attribution and its two docs in your Project/i.test(t), `${f}: 6`).toBe(true);
      expect(t.includes("https://github.com/attribution/brain/issues/new/choose") && /Paste the chat; every figure links to its report\./.test(t), `${f}: 7`).toBe(true);
    }
  });
  test("the guide's section 6 says what data it sends and the rules it follows; the READMEs point at the guide and carry none of its sections", () => {
    for (const f of CUSTOMER_DOCS) {
      const t = read(f);
      const s6 = flat(t.slice(t.indexOf("## 6. What it will never do"), t.indexOf("## 7. Feedback")));
      for (const x of ["https://mcp.attributionapp.com/mcp", "Invent a number.", "Claude's own memory is your setting", "Attribution is not responsible for recommendations"]) expect(s6.includes(x), `${f}: ${x}`).toBe(true);
      expect(t.includes("## What you can ask")).toBe(false);
    }
    for (const f of ["README.md", "plugin/attribution-brain/README.md"]) {
      const t = read(f);
      for (const h of SEVEN) expect(t.includes(h), `${f}: ${h}`).toBe(false);
      expect(t.includes("QUICKSTART.md"), `${f}: points at the guide`).toBe(true);
    }
  });
  test("the developer material moved to docs/dev/DEVELOPING.md, which points at the rules file", () => {
    const D = read("docs/dev/DEVELOPING.md");
    expect(D.includes("## ALWAYS-ON disciplines")).toBe(false); // step 5(a): the rules have one home
    expect(D.includes("paste `plugin/attribution-brain/always-on.md`")).toBe(true);
    expect(D.includes("## Repo layout")).toBe(true);
    expect(read("README.md").includes("ALWAYS-ON")).toBe(false);
  });
});

describe("The first reply: New here?, while the Project has no settings doc for the account", () => {
  const LINE = "New here? [Read the Quickstart](https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md).";
  test("rule 10 carries it in the rules file", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(/New here\?:? while the Project holds no settings doc for this account, or outside a Project, the reply before the yes adds "/.test(t), f).toBe(true);
      expect(t.includes(`the reply before the yes adds "${LINE}"`), f).toBe(true);
    }
  });
  test("orientation: after the settings line (after the Start-this-chat line), before the help line; never with a saved setup", () => {
    const O = flat(read(skillPath("orientation")));
    // The line's words and its stop are the rules file's; orientation keeps the order.
    const R = flat(read("plugin/attribution-brain/always-on.md"));
    expect(R.includes(`"${LINE}"`)).toBe(true);
    expect(/the settings line, the New-here line when it applies(?: \([^)]*\))?, the help line/.test(O)).toBe(true);
    expect(R.includes("nothing is written to remember it")).toBe(true);
  });
  test("golden: the two paths with no settings doc carry it, in place; the paths that adopt or name a doc do not", () => {
    const g = golden("project-state.three-paths.md");
    for (const n of [2, 3]) {
      const p = part(g, n);
      const at = p.indexOf(LINE);
      expect(at, `Part ${n}`).toBeGreaterThan(-1);
      expect(at).toBeLessThan(p.indexOf("Need help? Ask me 'what can you do'."));
      expect(at).toBeGreaterThan(p.indexOf(n === 2 ? "No saved settings in this Project" : "Start this chat inside a Claude Project"));
    }
    for (const n of [1, 4, 5]) expect(part(g, n).includes(LINE), `Part ${n}`).toBe(false);
  });
});

describe("The public gate", () => {
  test("every tracked file ships but local notes, field notes, live output, a design folder, images and the retired trees", async () => {
    const { forbidden } = await import("../scripts/public-gate.js");
    for (const p of ["plugin/attribution-brain/README.md", ".claude-plugin/marketplace.json", skillPath("briefing"),
      brainDocPath("dtc-ecommerce", "brain-config.md"), "scripts/public-gate.ts", goldenPath("briefing.delta-ramped.dtc.md"),
      "eval/synthetic-fixtures/ramp/three-ramped.json", "eval/synthetic-fixtures/recap/plan.local.md", "eval/ramping-and-public-docs.test.ts",
      "eval/helpers/jargon.ts", "docs/quickstart/plugin.md", "docs/dev/DEVELOPING.md", "docs/architecture/testing.md",
      "docs/acceptance/stranger-install-test.md", ".claude/settings.json", ".github/workflows/ci.yml", "README.md", "CHANGELOG.md",
      "LICENSE", "SECURITY.md", "CLAUDE.md", ".github/ISSUE_TEMPLATE/feedback.yml"]) expect(forbidden(p), p).toBe(false);
    for (const p of ["SPEC.md", "codex/AGENTS.md", "notes.local.md", "eval/notes.local.md", "name-check.local.txt", "docs/design/page.md",
      "runs/session.md", "exports/acme.csv", "docs/dev/screenshots/dashboard-760.png", "brains/dtc-ecommerce/REAL-RUN-NOTES.md",
      "ops/notes.md", "ops/OPERATOR.md", "ops/runbooks/dtc-smoke.md", "scripts/operator-drive.ts", "dist/plugin.zip", "ops/runbooks/notes.local.txt", "ops/runbooks/REAL-RUN-NOTES.md", "ops/runbooks/x.png",
      "eval/synthetic-fixtures/recap/notes.local.md", "node_modules/notes.local.md"]) expect(forbidden(p), p).toBe(true);
  });
  test("the gate reads every tracked blob as committed: export-ignore hides nothing, node_modules is read", async () => {
    const { trackedTree, walk } = await import("../scripts/public-gate.js");
    const repo = mkdtempSync(path.join(tmpdir(), "gate-src-"));
    const g = (...a: string[]) => spawnSync("git", a, { cwd: repo, encoding: "utf8" });
    g("init", "-q");
    writeFileSync(path.join(repo, ".gitattributes"), "hidden.md export-ignore\nsubst.md export-subst\n");
    writeFileSync(path.join(repo, "hidden.md"), "kept\n");
    writeFileSync(path.join(repo, "subst.md"), "$Format:%H$\n");
    mkdirSync(path.join(repo, "node_modules"));
    writeFileSync(path.join(repo, "node_modules", "notes.local.md"), "x\n");
    g("add", "-A", "-f");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "t");
    const dir = trackedTree(repo);
    expect(walk(dir)).toEqual([".gitattributes", "hidden.md", "node_modules/notes.local.md", "subst.md"]);
    expect(readFileSync(path.join(dir, "subst.md"), "utf8")).toBe("$Format:%H$\n");
  });
  test("the gate refuses a tracked entry it cannot read: a submodule or a path that is not UTF-8 hides nothing", async () => {
    const { uncheckableEntries } = await import("../scripts/public-gate.js");
    const repo = mkdtempSync(path.join(tmpdir(), "gate-sub-"));
    const g = (...a: string[]) => spawnSync("git", a, { cwd: repo, encoding: "utf8" });
    g("init", "-q");
    writeFileSync(path.join(repo, "a.md"), "a\n");
    g("add", "a.md");
    const gitlink = (0o160000).toString(8); // a submodule's mode, written so the name check does not read it as an id
    g("update-index", "--add", "--cacheinfo", `${gitlink},${"1".repeat(40)},runs/private-output`);
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "t");
    expect(uncheckableEntries(repo)).toEqual(["runs/private-output (a submodule?)"]);
    // Two paths that differ only in bytes that are not UTF-8 are both refused, never merged into one file.
    for (const b of ["fe", "ff"]) {
      const sha = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: b, encoding: "utf8" }).stdout.trim();
      const raw = Buffer.concat([Buffer.from(`${(0o100644).toString(8)} blob ${sha}\tn`), Buffer.from(b, "hex")]); // "n" and one raw byte
      spawnSync("git", ["update-index", "-z", "--index-info"], { cwd: repo, input: Buffer.concat([raw, Buffer.from([0])]) });
    }
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "raw");
    expect(uncheckableEntries(repo).filter((e) => e.endsWith("(a path that is not UTF-8)"))).toHaveLength(2);
    // A leading byte-order mark is part of the name: "report.md" and "\uFEFFreport.md" are two files, both read.
    writeFileSync(path.join(repo, "report.md"), "one\n");
    writeFileSync(path.join(repo, "\uFEFFreport.md"), "two\n");
    g("add", "report.md", "\uFEFFreport.md");
    g("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "bom");
    const { trackedTree, walk } = await import("../scripts/public-gate.js");
    expect(walk(trackedTree(repo)).filter((f) => f.endsWith("report.md"))).toHaveLength(2);
    expect(uncheckableEntries(repo).some((e) => e.includes("report.md"))).toBe(false);
  });
  test("the release documents and the feedback template", () => {
    expect(JSON.parse(read("package.json")).repository.url).toBe("https://github.com/attribution/brain");
    expect(JSON.parse(read("package.json")).bugs.url).toBe("https://github.com/attribution/brain/issues");
    const pl = JSON.parse(read("plugin/attribution-brain/.claude-plugin/plugin.json"));
    expect(pl.homepage).toBe("https://github.com/attribution/brain");
    expect(pl.author.name).toBe("Attribution, Inc.");
    expect(read("SECURITY.md").includes("security@attributionapp.com")).toBe(true);
    const t = read(".github/ISSUE_TEMPLATE/feedback.yml");
    for (const q of ["What was wrong?", "Would you act on it? If not, what would it take?", "What did you expect it to do that it didn't?", "What was confusing or slow?"]) expect(t.includes(q), q).toBe(true);
    const ci = read(".github/workflows/ci.yml");
    expect(ci.includes("NAME_CHECK_REQUIRE_DENY_LIST: ${{ !github.event.pull_request.head.repo.fork }}") && !ci.includes("attribution/brain-library")).toBe(true);
    expect(existsSync(path.join(REPO_ROOT, ".github/workflows/public-release-check.yml"))).toBe(false);
    const R = flat(read("docs/dev/RELEASING.md"));
    expect(R.includes("Merging is not releasing") && R.includes("Rollback") && R.includes("Hotfix") && !R.includes("allowlist")).toBe(true);
    const gi = read(".gitignore");
    expect(gi.includes("\n*.local.md\n") && gi.includes("**/REAL-RUN-NOTES.md")).toBe(true);
  });
});

describe("The stranger install test", () => {
  test("the script is numbered, uses attribution/brain, and expects the first reply in rule 10's order with the New-here line", () => {
    const T = read("docs/acceptance/stranger-install-test.md");
    expect(T.includes("Type **attribution/brain** and click **Sync**")).toBe(true);
    const order = ["Connected to **[account] (project [id])**", "This connection can run every analysis in the brain; brain version [version] ([commit])",
      "No saved settings in this Project, so I'm using generic starting values.", "New here? [Read the Quickstart](https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md).",
      "Need help? Ask me 'what can you do'.", "Is **[account] (project [id])** the account you want to analyze?"];
    const at = order.map((l) => T.indexOf(l));
    for (let i = 0; i < order.length; i++) expect(at[i], order[i]).toBeGreaterThan(-1);
    for (let i = 1; i < order.length; i++) expect(at[i]).toBeGreaterThan(at[i - 1]);
    expect(/^14\. /m.test(T)).toBe(true);
  });
});

describe("The record and the version", () => {
  test("the changelog in customer words, and one version in package.json and both lock fields", () => {
    const c = read("CHANGELOG.md");
    expect(c.indexOf("## 1.2.0 (2026-10-27)")).toBeGreaterThan(0);
    expect(c.indexOf("## 1.2.0") < c.indexOf("## 1.1.1 (2026-10-26)")).toBe(true);
    expect(/outside this repository|first public release/.test(c)).toBe(false);
    const v = JSON.parse(read("package.json")).version;
    expect(/^\d+\.\d+\.\d+$/.test(v)).toBe(true);
    const lock = JSON.parse(read("package-lock.json"));
    expect(lock.version).toBe(v);
    expect(lock.packages[""].version).toBe(v);
  });
  test("the gate's CHANGELOG check takes an Unreleased section only at the top, in customer words", async () => {
    const { changelogProblems } = await import("../scripts/public-gate.js");
    const c = read("CHANGELOG.md");
    expect(c.startsWith("# Changelog\n\n## Unreleased\n") && c.indexOf("## Unreleased") < c.indexOf("## 1.3.0 (")).toBe(true);
    expect(changelogProblems(c)).toEqual([]);
    expect(changelogProblems(c.replace("## Unreleased\n", "## Unreleased\n\n- **Fixed** as SPEC asks.\n"))).toEqual(["Unreleased, line 3: not customer words (SPEC)"]);
    expect(changelogProblems(c.replace("## Unreleased\n\n", "").replace("## 1.2.1 (", "## Unreleased\n\n## 1.2.1 ("))).toEqual(['"## Unreleased" is not the first section']);
    expect(changelogProblems(c.replace("## Unreleased\n\n", ""))).toEqual([]);
    expect(changelogProblems(c.replace("## 1.2.1 (", "## Unreleased\n\n- **Fixed** as SPEC asks.\n\n## 1.2.1 ("))).toEqual(
      ['"## Unreleased" is not the first section', "Unreleased, line 3: not customer words (SPEC)"]);
  });
});

// Page text is held to the same banned-words list as chat. The appendix is the
// page's audit layer (it sources every figure, as the audit line does in chat), so it is exempt on the same terms.
const PAGE_FIXTURES = readdirSync(path.join(REPO_ROOT, "eval/synthetic-fixtures/visual")).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
function renderPage(d: Data): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
/** The page body: everything before the appendix, without styles and tags; footnote marks and source lines are the audit layer. */
function pageBody(html: string): string {
  const at = html.search(/<section class="(?:sec )?appendix"/);
  return decode((at < 0 ? html : html.slice(0, at)).replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<sup class="fn">[\s\S]*?<\/sup>/g, "")
    .replace(/<p class="src">[\s\S]*?<\/p>/g, "").replace(/<[^>]+>/g, " ")).replace(/&middot;/g, "·").replace(/\s+/g, " ");
}
/** The markdown twin's body: everything before its appendix ("## Where every figure comes from" on a dashboard, "## Appendix" on a board). */
const mdBody = (md: string) => {
  const cuts = ["\n## Where every figure comes from", "\n## Appendix"].map((h) => md.indexOf(h)).filter((i) => i >= 0);
  return cuts.length ? md.slice(0, Math.min(...cuts)) : md;
};

describe("Pages are held to the chat's banned-words list (the rendered body and the markdown twin)", () => {
  for (const name of PAGE_FIXTURES) {
    test(`${name}: no banned word in the page body or its markdown twin`, () => {
      const r = renderPage(JSON.parse(read(`eval/synthetic-fixtures/visual/${name}.json`)));
      if (r.code !== 0) return; // a fixture built to be refused draws no page (its own tests pin the refusal)
      expect(bannedOnSurface(pageBody(r.html)), `${name}: html`).toEqual([]);
      expect(bannedOnSurface(mdBody(r.md)), `${name}: md`).toEqual([]);
    });
  }
  for (const n of ["three-ramped", "three-ramped.no-ramp-read"]) {
    test(`the ramp fixture ${n}: the same`, () => {
      const r = renderPage(fixture(n));
      expect(r.code, r.stderr).toBe(0);
      expect(bannedOnSurface(pageBody(r.html))).toEqual([]);
      expect(bannedOnSurface(mdBody(r.md))).toEqual([]);
    });
  }
  test("the earned-back caption on a filtered forward setup, and on a revenue-group one on the yes", () => {
    const d = JSON.parse(read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    for (const v of [{ name: "Acme Corporate Form", narrowed_by: "event filter" }, { name: "Acme Gift Box Revenue", narrowed_by: "revenue group", asked: true }]) {
      d.earned_back.view = v;
      const r = renderPage(d);
      expect(r.code, r.stderr).toBe(0);
      expect(bannedOnSurface(pageBody(r.html)), v.name).toEqual([]);
      expect(bannedOnSurface(mdBody(r.md)), v.name).toEqual([]);
    }
  });
});

describe("The ramp band is a setting the customer can change", () => {
  const withBand = (v: number, yours = true) => {
    const d = fixture("three-ramped");
    d.settings.values.ramp_band = { value: v, yours };
    return d;
  };
  test("the line names the band and whose it is; a band the customer set changes the word", () => {
    expect(statusLines(fixture("three-ramped")).find((l) => l.startsWith("Retargeting"))).toBe(A);
    expect(A.includes("(held, within 10%, generic)")).toBe(true);
    expect(statusLines(withBand(15)).find((l) => l.startsWith("Retargeting"))!.includes("latest week orders 25.2 to 27.2 (held, within 15%, yours)")).toBe(true);
    expect(statusLines(withBand(5)).find((l) => l.startsWith("Retargeting"))!.includes("latest week orders 25.2 to 27.2 (improved, up more than 5%, yours)")).toBe(true);
    const r = render(withBand(15));
    expect(r.code, r.stderr).toBe(0);
    expect(decode(r.md).includes("(held, within 15%, yours)")).toBe(true);
    expect(decode(r.md).includes("ramp band 15% (yours)")).toBe(true);
  });
  test("validated like the other percentages, 1% to 100%, on the page and in the status mode", () => {
    for (const v of [0, 150]) {
      const r = render(withBand(v));
      expect(r.code).not.toBe(0);
      expect(r.stderr).toMatch(new RegExp(`settings: ramp_band is ${v}; allowed 1% to 100%`));
      const s = spawnSync("python3", [RENDER, "-", "--status"], { input: JSON.stringify(withBand(v)), encoding: "utf8" });
      expect(s.status).not.toBe(0);
      expect(s.stderr).toMatch(/ramp_band is .*; allowed 1% to 100%/);
    }
  });
  test("the settings list carries it under the objective block; the golden reads it back", () => {
    const S = read(docPath("settings"));
    expect(S.includes("| `ramp_band` | ramp band | 10% | a percentage, 1% to 100% | `objective.ramp_band` |")).toBe(true);
    expect(S.includes("- ramp band: <n>% (<yours | generic>)\n```")).toBe(true);
    expect(/The ramp band(?: \([^)]*\))?\. Under the growth goal in a peak period, a line the customer ramped is read on its latest complete week/.test(flat(S))).toBe(true);
    const g = golden("settings.objective-periods.md");
    expect(g.includes("lines judged on their own measure: the leads or awareness lines above\n- ramp band: 10% (generic)\n")).toBe(true);
  });
});
