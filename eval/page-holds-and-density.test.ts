import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Beat 2's "In short", the close's recap and hand-off line, "too small" and "held" on the dashboard, What stands out grouped and capped, spend on its own axis, print density,
// wide screens, first-time shares labeled, a target's basis as an assumption, the refusal claim, the read budget.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const VIS = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual");
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = (n = "dashboard.dtc") => JSON.parse(readFileSync(path.join(VIS, `${n}.json`), "utf8"));
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
const large = render(load("dashboard.large.dtc"));

describe("Beat 2's In short, and the close's recap and hand-off line", () => {
  const G = read(golden("briefing", "briefing.two-beat.dtc.md"));
  const beat2 = G.slice(G.indexOf("**Customer:**"));
  const short = beat2.slice(beat2.indexOf("## In short"), beat2.indexOf("## 4. "));
  const body = beat2.slice(beat2.indexOf("## 4. "));
  const lines = short.split("\n").filter((l) => l.startsWith("- **"));
  test("In short sits before section 4, at most five lines, beat 1 unchanged", () => {
    expect(beat2.indexOf("## In short") > 0 && beat2.indexOf("## In short") < beat2.indexOf("## 4. ")).toBe(true);
    expect(lines.length).toBeGreaterThan(2);
    expect(lines.length).toBeLessThanOrEqual(5);
    expect(G.slice(0, G.indexOf("**Customer:**")).includes("## In short")).toBe(false);
    expect((short.match(/\?/g) ?? []).length).toBe(0); // the open item is a statement
  });
  test("every In short line reappears in the body: its read tags, and its words", () => {
    const norm = (s: string) => s.toLowerCase().replace(/[*"]/g, "").replace(/\s+/g, " ");
    for (const l of lines) {
      const text = l.replace(/^- \*\*[^*]+\*\* ?/, "");
      const tags = text.match(/\[R\d+(?:, R\d+)*\]/g) ?? [];
      if (/^- \*\*Still open:/.test(l)) {
        expect(body.includes("## 7. ")).toBe(true);
        continue;
      }
      expect(tags.length, l).toBeGreaterThan(0);
      for (const t of tags) expect(body.includes(t), `${l}: ${t}`).toBe(true);
      const words = norm(text.replace(/\[R[^\]]*\]/g, "")).split(/[;,.]/)[0].trim();
      expect(norm(body).includes(words), `${l}: "${words}"`).toBe(true);
    }
  });
  test("the close names the recap and the team hand-off lists by what they are for, as a statement", () => {
    const s7 = beat2.slice(beat2.indexOf("## 7. "));
    expect(/^For your boss I can write a short recap; for each team, a hand-off list \((?:[a-z ]+, )*[a-z ]+\) with their lines, figures and one question each\.$/m.test(s7)).toBe(true);
    const B = flat(read(skillPath("briefing")));
    expect(/In short( \([^)]*\))?\. Beat 2 opens its sections with a block headed "## In short"/.test(B) && /at most five lines/.test(B) && /Nothing new is said there/.test(B)).toBe(true);
    expect(/When the briefing judged lines in more than one paid channel, section 7 carries one line/.test(B)).toBe(true);
  });
});

describe("Too small and held on the dashboard", () => {
  test("a paid row under the verdict minimum is too small, never a target word or losing", () => {
    expect(large.code, large.stderr).toBe(0);
    expect(statusOf(large.html, "AI Ads - Brand")).toBe("too small");
    const d = load();
    const b = d.channels.find((c: any) => c.name === "Search").campaigns.find((c: any) => c.name === "Search - Generic");
    Object.assign(b, { spend: 19.8, roas: 1.7, revenue: 33.66, profit: 13.86 });
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(statusOf(r.html, "Search - Generic")).toBe("too small");
    expect(feed(r.md).some((l) => /below target/.test(l))).toBe(false); // the one below-target row was this one
  });
  test("held lines say held, are never zero, losing or a tracking hold, and are listed once", () => {
    for (const n of ["Search - Lead Form A", "Search - Webinar Leads", "Prospecting - Lead Gen"]) expect(statusOf(large.html, n), n).toBe("held");
    const f = feed(large.md);
    expect(f.filter((l) => l.includes("Held until you say what they are for: 3 lines")).length).toBe(1);
    expect(f.some((l) => /Search - Lead Form A, Search - Webinar Leads, Prospecting - Lead Gen\. Not judged on sales until you tell me\./.test(l))).toBe(true);
    const d = load();
    d.held_for_purpose = [{ channel: "Search", line: "Search - Competitor", why: "yours" }];
    const r = render(d);
    expect(statusOf(r.html, "Search - Competitor")).toBe("held"); // it was zero
    expect(feed(r.md).some((l) => l.includes("Run for leads or awareness, judged on their own measure: 1 line"))).toBe(true);
    d.held_for_purpose = [{ channel: "Search", line: "No Such Line", why: "pending" }];
    expect(render(d).stderr.includes("held_for_purpose: Search / No Such Line is not a served line on this page")).toBe(true);
  });
  test("D4 names the order and the floor", () => {
    const d4 = decode(large.html).match(/<dt>D4<\/dt><dd>[\s\S]*?<\/dd>/)![0];
    const order = ["held (", "tracking hold (", "stopped (", "zero (", "settling (", "losing (", "above target (", "below target (", "too small ("].map((w) => d4.indexOf(w));
    for (let i = 1; i < order.length; i++) expect(order[i] > order[i - 1], String(i)).toBe(true);
    expect(d4.includes("too small (spend above $0.00 and under the $25.00 verdict minimum)")).toBe(true);
    expect(d4.includes("losing (spend of $25.00 or more and a loss past the $100.00 review line)")).toBe(true);
    expect(d4.includes("above target, served ROAS at or above the paid return target 2.5x (")).toBe(true); // grouped on a large page
  });
});

describe("What stands out, grouped and capped", () => {
  test("seven same-pattern holds are one item; the large page's snapshot", async () => {
    const f = feed(large.md);
    expect(f.filter((l) => l.startsWith("- **Tracking hold: 7 campaigns under Paid Social.** $26.47 to $120.53 spent each with no orders; Paid Social - untagged clicks, a no-spend line under Paid Social, holds 14 orders.")).length).toBe(1);
    expect(f.some((l) => /Tracking hold: Boost \d/.test(l))).toBe(false);
    await expect(large.html).toMatchFileSnapshot(path.join(SNAP, "dashboard.large.dtc.html"));
    await expect(large.md).toMatchFileSnapshot(path.join(SNAP, "dashboard.large.dtc.md"));
  });
  test("at most eight items; the rest is one line", () => {
    const d = load("dashboard.large.dtc");
    const social = d.channels.find((c: any) => c.name === "Paid Social");
    social.campaigns = social.campaigns.filter((c: any) => c.name !== "Paid Social - untagged clicks");
    // without the sibling, each boost is its own zero: seven items, plus the losing line, the held line and the below count
    social.revenue = social.campaigns.reduce((a: number, c: any) => a + c.revenue, 0);
    d.total.revenue = d.channels.filter((c: any) => c.name !== "All Paid (filter)").reduce((a: number, c: any) => a + c.revenue, 0);
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const f = feed(r.md);
    expect(f.length).toBe(9);
    expect(f[8]).toMatch(/^- \*\*\d+ more in the channel boxes\.\*\*/);
  });
});

describe("Spend on its own axis when it would vanish", () => {
  test("revenue near $19M against spend near $360k: a labeled right-hand axis; ROAS stays above each month", () => {
    const sum = (k: string) => load("dashboard.large.dtc").months.reduce((a: number, m: any) => a + m[k], 0);
    expect(sum("revenue")).toBeGreaterThan(18_000_000);
    expect(sum("spend")).toBeLessThan(400_000);
    expect(large.html.includes('<div class="bars dual">') && large.html.includes('<div class="ya2" aria-label="Spend axis">')).toBe(true);
    expect(large.html.includes('<b class="yt">Spend</b>') && large.html.includes("Spend (right-hand axis)")).toBe(true);
    expect((large.html.match(/<span class="gv">[\d.]+x<\/span>/g) ?? []).length).toBe(6);
    const base = render(load());
    expect(base.html.includes('<div class="bars dual">') || base.html.includes("right-hand axis")).toBe(false);
  });
});

describe("Print density and wide screens", () => {
  const css = (h: string) => h.slice(h.indexOf("<style>"), h.indexOf("</style>"));
  const print = (h: string) => css(h).slice(css(h).indexOf("@media print{\n@page"));
  test("print: tall boxes in pieces with a continued line; the feed stacks; the appendix's quarter-page rule", () => {
    const p = print(large.html);
    expect(p.includes(".scr{display:none}.prt{display:block}") && p.includes(".duo-feed{grid-template-columns:minmax(0,1fr)}")).toBe(true);
    expect(p.includes(".appx-lead{break-inside:avoid;padding-bottom:60mm;margin-bottom:-60mm}")).toBe(true);
    expect(p.includes(".calcs .ar{break-inside:auto}")).toBe(true);
    const pieces = large.html.match(/<div class="card cbox prt" aria-hidden="true">/g) ?? [];
    expect(pieces.length).toBeGreaterThan(2);
    expect((large.html.match(/<p class="ccont">continued<\/p>/g) ?? []).length).toBeGreaterThan(0);
    expect(css(large.html).includes(".prt{display:none}")).toBe(true); // screen shows the whole box once
    expect(render(load()).html.includes("cbox prt")).toBe(false); // the standard page's boxes are short
  });
  test("wide screens: the cap is 1440px and type scales between 1180px and 1440px windows", () => {
    const c = css(large.html);
    expect(c.includes("max-width:1440px")).toBe(true);
    expect(c.includes("@media screen and (min-width:1180px){")).toBe(true);
    expect(c.includes(".crow,.ctot{font-size:clamp(14px,calc(14px + (100vw - 1180px) * 0.00769),16px)}")).toBe(true);
    expect(c.includes(".kv{font-size:clamp(34px,calc(34px + (100vw - 1180px) * 0.02308),40px);line-height:1.18}")).toBe(true);
  });
  const chrome = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ...["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"]
    .map((b) => spawnSync("sh", ["-c", `command -v ${b}`], { encoding: "utf8" }).stdout.trim())].find((p) => p && existsSync(p));
  const pdfinfo = spawnSync("sh", ["-c", "command -v pdfinfo"], { encoding: "utf8" }).stdout.trim();
  test.skipIf(!chrome || !pdfinfo)("measured: the large page prints in at most 7 pages at Letter and at A4", () => {
    for (const size of ["letter", "A4"]) {
      const dir = mkdtempSync(path.join(tmpdir(), "r174p-"));
      const html = path.join(dir, "p.html");
      writeFileSync(html, large.html.replace("@page{size:letter portrait;", `@page{size:${size} portrait;`));
      spawnSync(chrome!, ["--headless", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer", `--user-data-dir=${path.join(dir, "prof")}`,
        `--print-to-pdf=${path.join(dir, "p.pdf")}`, `file://${html}`], { encoding: "utf8", timeout: 120000 });
      const pages = Number(spawnSync(pdfinfo, [path.join(dir, "p.pdf")], { encoding: "utf8" }).stdout.match(/Pages:\s+(\d+)/)![1]);
      expect(pages, size).toBeLessThanOrEqual(7);
    }
  }, 300000);
});

describe("New vs returning: shares labeled; refusal kept apart from inference", () => {
  const N = flat(read(skillPath("new-vs-returning-split")));
  test("the skill records which shares the report serves, and labels the rest the brain's calculation", () => {
    expect(/Shares carry their provenance\. What the report serves/.test(N)).toBe(true);
    expect(/the Summary serves the first-time share of conversions and of revenue/.test(N) && /the By Period table serves no share/.test(N)).toBe(true);
    expect(/each channel's First-Time Share, a share of conversions/.test(N)).toBe(true);
    const g = noComments(read(golden("new-vs-returning-split", "new-vs-returning-split.shares-and-filter.md")));
    expect(g.includes("37.5% of purchases and 34.4% of revenue were first-time ones, the report's own shares [R1].")).toBe(true);
    expect(g.includes("38.1% of purchases were first-time ones (the brain's calculation: 32.0 first-time of 84.0 purchases")).toBe(true);
    expect(read(golden("new-vs-returning-split", "new-vs-returning-split.acme-2026-10-11.md")).includes("34.4% of revenue, the report's own shares [R1]")).toBe(true);
  });
  test("a filtered setup: unverified when the brain did not call; the server's words when it refused", () => {
    expect(/The brain did not call it/.test(N) && /not run on <view id>: whether its filter applies to this report is unverified/.test(N)).toBe(true);
    expect(/Never "refused by design" when nothing was refused/.test(N)).toBe(true);
    const g = read(golden("new-vs-returning-split", "new-vs-returning-split.shares-and-filter.md"));
    expect(g.includes("· not run on 5690: whether its filter applies to this report is unverified ·")).toBe(true);
    expect(g.includes("· refused by the server: \"")).toBe(true);
    expect(/refused by design/.test(noComments(g))).toBe(false);
  });
});

describe("A target's basis, and the read budget", () => {
  test("golden: the target applied to First-Time ROAS is a numbered assumption in Because of your reply", () => {
    const g = read(golden("briefing", "briefing.target-basis.dtc.md"));
    expect(g.includes("Because of your reply:\n1. ")).toBe(true);
    expect(/^2\. I'm applying your 5x to return on new customers \(First-Time ROAS\); say so if you meant all orders\.$/m.test(g)).toBe(true);
    expect(g.includes("- goal: new customers (yours)") && g.includes("- paid return target: 5x (yours)")).toBe(true);
    expect(/A target applied to a different basis is a numbered assumption\. When the reply gives a return target/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the budget counts planned reads; replacements and continuations are named apart", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/^## The read budget$/m.test(read(skillPath("briefing"))) && /The 10 report calls count planned reads/.test(B)).toBe(true);
    expect(/never "12 against a budget of 10"/.test(B)).toBe(true);
  });
});

describe("The record and the version", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
