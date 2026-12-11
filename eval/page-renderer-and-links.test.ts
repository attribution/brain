import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync, chmodSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, golden, GOLDENS_REL, goldenPath, PLUGIN_REL, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The browser is the PDF renderer, "stopped", the goal in the status words, the page's own first-time read, replaced
// reads keep their link, named events matched first, the fixed payback label, "scheduled task", comparison links, the
// markdown twin's links.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const VIS = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = () => JSON.parse(readFileSync(path.join(VIS, "dashboard.dtc.json"), "utf8"));
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PY = spawnSync("sh", ["-c", "command -v python3"], { encoding: "utf8" }).stdout.trim();
function render(d: any): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
function statusOf(html: string, name: string): string {
  const m = html.match(new RegExp(`<div class="gr8 crow" role="row"><span role="cell">${reEsc(name)}</span>(?:<span[^>]*>[^<]*</span>){6}<span role="cell">(?:<span class="tag [^"]+">([^<]+)</span>)?</span></div>`));
  expect(m, `row ${name}`).not.toBeNull();
  return m![1] ?? "";
}
const feed = (md: string) => md.slice(md.indexOf("## What stands out"), md.indexOf("\n---", md.indexOf("## What stands out"))).split("\n").filter((l) => l.startsWith("- **"));
const camp = (d: any, ch: string, n: string) => d.channels.find((c: any) => c.name === ch).campaigns.find((c: any) => c.name === n);
const NONE = "pdf: print from the browser (no fit tool in this session)";
const LINE = "To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on).";

describe("The browser is the renderer", () => {
  const stub = (name: string) => {
    const bin = mkdtempSync(path.join(tmpdir(), "bin-"));
    writeFileSync(path.join(bin, name), '#!/bin/sh\nfor a in "$@"; do :; done; printf "%%PDF-1.4 stub" > "$(eval echo \\${$#})"\n');
    chmodSync(path.join(bin, name), 0o755);
    return bin;
  };
  test("wkhtmltopdf alone is not a tool: the probe says to print from the browser", () => {
    const r = spawnSync(PY, ["-S", RENDER, "--pdf-probe"], { encoding: "utf8", env: { PATH: stub("wkhtmltopdf") } });
    expect(r.stdout.trim()).toBe(NONE);
    expect(/wkhtmltopdf/.test(read(RENDER_PATH).split("def pdf_tool")[1].split("def make_pdf")[0].replace(/""".*?"""/s, ""))).toBe(false);
  });
  test("with no fit tool, --pdf hands over the page and the twin, and the one browser line", () => {
    const work = mkdtempSync(path.join(tmpdir(), "chat-"));
    mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
    mkdirSync(path.join(work, "out"));
    writeFileSync(path.join(work, "exports/.preview/dashboard.json"), JSON.stringify(load()));
    const r = spawnSync(PY, ["-S", RENDER, "exports/.preview/dashboard.json", "--finalize", "acme-dashboard-2026-10-08a", "--outdir", "out", "--pdf"],
      { cwd: work, encoding: "utf8", env: { PATH: stub("wkhtmltopdf") } });
    expect(r.status, r.stderr).toBe(0);
    expect(readdirSync(path.join(work, "out")).sort()).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]);
    expect(r.stdout.includes(`no PDF made (${NONE}). ${LINE}`)).toBe(true);
  });
  test("golden and the skills: no file of a page is handed over, so the renderer's browser line is never given; one on-screen line, and no PDF tool is named", () => {
    const ON_SCREEN = "The page is for reading on screen: it is shown here in the conversation.";
    const g = read(golden("dashboard", "dashboard.dtc.md"));
    const asPdf = g.slice(g.indexOf("## In Claude chat, as a PDF"), g.indexOf("## Where the app shows no inline page"));
    expect(asPdf.includes(ON_SCREEN) && !asPdf.includes(LINE)).toBe(true);
    expect(g.includes("pdf:")).toBe(false);
    const D = flat(read(skillPath("dashboard")));
    expect(/One line says so\./.test(D) && D.includes(ON_SCREEN) && !D.includes(LINE)).toBe(true);
    const V = flat(read(docPath("visual-exports")));
    expect(V.includes(ON_SCREEN) && !V.includes(LINE)).toBe(true);
    expect(/Never make a file in the renderer's place: no page written out by hand, no screenshot, no PDF tool, and the twin is never handed over as the page\./.test(V)).toBe(true);
  });
});

describe("Stopped", () => {
  test("spend in the earlier 14 days and none in the later reads stopped, never settling; listed once", () => {
    const d = load();
    camp(d, "Paid Social", "Retargeting").recent_spend = [0, 610];
    camp(d, "Search", "Search - Generic").recent_spend = [null, 95];
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(statusOf(r.html, "Retargeting")).toBe("stopped");
    expect(statusOf(r.html, "Search - Generic")).toBe("stopped");
    const f = feed(r.md);
    expect(f.filter((l) => l.startsWith("- **2 campaigns stopped in the last 14 days.**")).length).toBe(1);
    expect(f.some((l) => /Search - Generic \(Search\), Retargeting \(Paid Social\)|Retargeting \(Paid Social\), Search - Generic \(Search\)/.test(l))).toBe(true);
    const d4 = decode(r.html).match(/<dt>D4<\/dt><dd>[\s\S]*?<\/dd>/)![0];
    expect(d4.indexOf("tracking hold (") < d4.indexOf("stopped (spend above $0.00 between") && d4.indexOf("stopped (") < d4.indexOf("settling (")).toBe(true);
  });
});

describe("The goal reaches the status words; the page and the briefing agree", () => {
  const growthPage = (goal: string) => {
    const d = load();
    d.settings.values.primary_goal = { value: goal, yours: true };
    d.months.forEach((m: any, i: number) => (m.orders = 400 + i));
    for (const ch of d.channels) for (const c of ch.campaigns ?? []) if (c.spend >= 25 && c.profit > 0 && c.prior_orders === undefined) c.prior_orders = c.orders;
    // The rows of the goal goldens: Search - Brand (orders up 12%), Prospecting - Broad (profitable at 2.10x, orders up 18%),
    // Display - Prospecting (a loss with no orders and its catch-all gone).
    camp(d, "Search", "Search - Brand").prior_orders = 89;
    Object.assign(camp(d, "Paid Social", "Prospecting - Broad"), { spend: 1200, revenue: 2520, roas: 2.1, profit: 1320, cost_per_order: 40, orders: 30, prior_orders: 25.42 });
    const disp = d.channels.find((c: any) => c.name === "Display");
    disp.campaigns = disp.campaigns.filter((c: any) => c.name !== "Display - catch-all");
    return render(d);
  };
  const verdicts = (golden: string) => {
    const g = read(goldenPath(golden));
    const s4 = g.slice(g.indexOf("## 4. What it means"), g.indexOf("`Audit", g.indexOf("## 4. What it means")));
    return [...s4.matchAll(/^- \*\*(Working|Probably not working): ([^.]+)\.\*\*/gm)].map((m) => ({ verdict: m[1], line: m[2] }));
  };
  const agrees = (verdict: string, word: string) =>
    verdict === "Working" ? ["growing", "above target"].includes(word) : ["losing", "zero", "orders falling", "below target"].includes(word);
  test("growth: growing and orders falling; What stands out counts growing lines under the target", () => {
    const r = growthPage("growth");
    expect(r.code, r.stderr).toBe(0);
    expect(statusOf(r.html, "Search - Brand")).toBe("growing");
    expect(statusOf(r.html, "Prospecting - Broad")).toBe("growing");
    const f = feed(r.md);
    expect(f.some((l) => /^- \*\*1 campaign growing under your 2\.5x\.\*\*/.test(l) || /^- \*\*1 campaign growing under the 2\.5x target \(default\)\.\*\*/.test(l))).toBe(true);
    expect(statusOf(r.html, "Search - Generic")).toBe("below target"); // orders unchanged: no growth signal, so the target words
    const d4 = decode(r.html).match(/<dt>D4<\/dt><dd>[\s\S]*?<\/dd>/)![0];
    expect(d4.includes("growing (the goal is growth (yours), so a profitable line is judged on its orders")).toBe(true);
    const d = load();
    d.settings.values.primary_goal = { value: "growth", yours: true };
    d.months.forEach((m: any, i: number) => (m.orders = 400 + i));
    for (const ch of d.channels) for (const c of ch.campaigns ?? []) if (c.spend >= 25 && c.profit > 0 && c.prior_orders === undefined) c.prior_orders = c.orders;
    camp(d, "Search", "Search - Brand").prior_orders = 120;
    expect(statusOf(render(d).html, "Search - Brand")).toBe("orders falling");
    delete camp(d, "Search", "Search - Brand").prior_orders;
    expect(render(d).stderr.includes("campaign Search - Brand: the goal is growth, so prior_orders")).toBe(true);
  });
  test("the page's words match the briefing's verdict list for the same rows, under both goals", () => {
    for (const [goal, golden] of [["growth", "briefing.goal.growth.md"], ["efficiency", "briefing.goal.efficiency.md"]] as const) {
      const r = growthPage(goal);
      expect(r.code, r.stderr).toBe(0);
      const list = verdicts(golden);
      expect(list.length, golden).toBeGreaterThan(1);
      for (const { verdict, line } of list) expect(agrees(verdict, statusOf(r.html, line)), `${goal}: ${line} is ${verdict}, page says ${statusOf(r.html, line)}`).toBe(true);
    }
    expect(statusOf(growthPage("efficiency").html, "Prospecting - Broad")).toBe("below target"); // the words stay under efficiency
  });
});

describe("The page runs its own first-time read", () => {
  test("a session with no prior first-time read: the skill runs it; the renderer refuses a page with neither the read nor a reason", () => {
    expect(/the first-time purchasers read, run by the page itself when the session has none, on the session\'s view/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    const d = load();
    delete d.first_time;
    d.reads = d.reads.filter((r: any) => r.key !== "R4");
    expect(/first_time: the page runs its own first-time read; left out only when it failed or was refused/.test(render(d).stderr)).toBe(true);
  });
});

describe("Replaced reads keep their link; named events are matched first", () => {
  test("the output contract: a replaced read is its own entry with its link and reason; no raw URL", () => {
    const O = flat(read(docPath("output-formatting")));
    expect(/A replaced read keeps its own entry and link \(the report-link rule in \.\.\/\.\.\/always-on\.md\)/.test(O)).toBe(true);
    expect(/Replaced by \[R11\]: it ran on an event this project doesn't track/.test(O) && /never by its URL/.test(O)).toBe(true);
  });
  test("golden: a named event with no exact match gets one line asking which, numbered; no read before the answer", () => {
    const g = read(golden("orientation", "named-event.no-match.md"));
    const p1 = g.slice(g.indexOf("## Part 1"), g.indexOf("## Part 2"));
    const reply = p1.slice(p1.indexOf("**Brain:**") + 10).trim();
    expect(reply).toBe("I don't see an event called draft orders. Did you mean 1 Draft Order Created or 2 Draft Order Completed?");
    expect(/Open this read|Audit:/.test(p1)).toBe(false);
    expect(/^### A6b\. Events the customer names$/m.test(read(skillPath("orientation")))).toBe(true);
    expect(/A named event is matched before any read \(\.\.\/orientation\/SKILL\.md A6b\)/.test(flat(read(skillPath("pick-conversion-event"))))).toBe(true);
  });
});

describe("The fixed label everywhere; scheduled task, never routine", () => {
  const sources = () => {
    const out: string[] = [];
    const walk = (d: string) => {
      for (const e of readdirSync(path.join(REPO_ROOT, d), { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.md$/.test(e.name)) out.push(p);
      }
    };
    for (const d of [PLUGIN_REL, GOLDENS_REL]) walk(d);
    return out;
  };
  test("the old phrase is gone from every skill and golden", () => {
    for (const f of sources()) expect(/the\s+dashboard\s+(doesn't|does\s+not)\s+show/i.test(read(f)), f).toBe(false);
    expect(/carry the fixed label, word for word, "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard", never a paraphrase/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("skills never say routine; the vocabulary list maps it to scheduled task", () => {
    for (const f of sources().filter((x) => !x.startsWith(GOLDENS_REL) && !x.endsWith("/output-formatting.md")))
      expect(/\broutines?\b/i.test(read(f)), f).toBe(false);
    expect(/\| routine, trigger \(the app's internal names\) \| "scheduled task"; a progress line reads "Checking your scheduled tasks"/.test(read(docPath("output-formatting")))).toBe(true);
    expect(/A progress line, when one is said, reads "Checking your scheduled tasks"/.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(true);
    const g = read(golden("orientation", "monday-summary.md"));
    expect(/\broutine\b/i.test(g.replace(/\*\*[^*]*routines?[^*]*\*\*/gi, "").replace(/<!--[\s\S]*?-->/g, ""))).toBe(false);
  });
});

describe("Comparison links; the twin's links", () => {
  test("a scoped read's link is captioned on the page and in the twin; the dashboard skill says why", () => {
    const d = load();
    d.reads[2].scope = "rows scoped to Direct Traffic 1234567, from the filter tree, totals all channels"; // a real filter id, never a virtual group, and the id's source named
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.html.includes('<span class="scap">(opens the full report; this read was scoped)</span>')).toBe(true);
    expect(/\[open the report\]\(https:\/\/dashboard\.attributionapp\.com\/reports\/poll\/example-0103\) \(opens the full report; this read was scoped\)/.test(r.md)).toBe(true);
    expect(/a scoped read returns the link of the unscoped report with the same parameters \(vendor-confirmed\)/.test(flat(read(skillPath("dashboard"))))).toBe(true);
  });
  test("the markdown twin's appendix links are markdown links, never bare text", () => {
    const md = render(load()).md;
    expect(md.includes("[open the report](https://dashboard.attributionapp.com/reports/poll/example-0101)")).toBe(true);
    expect(md.includes(" · [open part 2](https://dashboard.attributionapp.com/reports/poll/example-0202)")).toBe(true);
    expect(/open the report: http|open part 2: http/.test(md)).toBe(false);
  });
});

describe("The record and the version", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
