import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface } from "./helpers/jargon.js";
import { delivered, docPath, golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The dashboard redrawn to the owner-approved board design.
// The renderer is spawned against the synthetic Acme fixture and its variants: the page's blocks, the six
// status words by rule, the not-read tile, targets, the folded row, the static page, print, phone, and the
// refusals that keep every figure served or a listed calculation.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "dashboard.dtc.json");
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
// The warranty on an HTML page: its Markdown link drawn as a link.
const warrHtml = (w: string) => w.replace(/\[([^\]]+)\]\((https:[^)]+)\)/, '<a href="$2">$1</a>');
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

type Data = Record<string, any>;
const load = (): Data => JSON.parse(readFileSync(FX, "utf8"));

function render(d: Data): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "dashboard-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const ok = (d: Data) => {
  const r = render(d);
  expect(r.code, r.stderr).toBe(0);
  return r;
};
const refuses = (d: Data, re: RegExp) => {
  const r = render(d);
  expect(r.code).toBe(2);
  expect(re.test(r.stderr), r.stderr).toBe(true);
  expect(r.html).toBe("");
};

const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&middot;/g, "·").replace(/&amp;/g, "&");
const visible = (html: string) => decode(html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const APPX = '<section class="sec appendix"';
const mainPart = (html: string) => html.slice(0, html.indexOf(APPX));
const appendix = (html: string) => html.slice(html.indexOf(APPX), html.indexOf("<footer"));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The status word on a campaign row, or "" when the row has none. */
function statusOf(html: string, name: string): string {
  const m = html.match(new RegExp(`<div class="gr8 crow" role="row"><span role="cell">${reEsc(esc(name))}</span>(?:<span[^>]*>[^<]*</span>){6}<span role="cell">(?:<span class="tag [^"]+">([^<]+)</span>)?</span></div>`));
  expect(m, `row ${name}`).not.toBeNull();
  return m![1] ?? "";
}

/** Drop a read and renumber the rest (R1 ... with no gaps), remapping every "read" field. */
function dropRead(d: Data, key: string): Data {
  d.reads = d.reads.filter((r: { key: string }) => r.key !== key);
  const map: Record<string, string> = {};
  d.reads.forEach((r: { key: string }, i: number) => { map[r.key] = `R${i + 1}`; r.key = `R${i + 1}`; });
  const walk = (o: any) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") for (const k of Object.keys(o)) { if (k === "read" && typeof o[k] === "string") o[k] = map[o[k]] ?? o[k]; else walk(o[k]); }
  };
  for (const k of Object.keys(d)) if (k !== "reads") walk(d[k]);
  return d;
}
const campaign = (d: Data, ch: string, name: string) => d.channels.find((c: any) => c.name === ch).campaigns.find((c: any) => c.name === name);

const base = render(load());

describe("The page, block for block", () => {
  test("renders, and matches its snapshot (HTML and markdown)", async () => {
    expect(base.code, base.stderr).toBe(0);
    await expect(base.html).toMatchFileSnapshot(path.join(SNAP, "dashboard.dtc.html"));
    await expect(base.md).toMatchFileSnapshot(path.join(SNAP, "dashboard.dtc.md"));
  });

  test("the blocks in the approved order, the header strip and the footer", () => {
    const t = visible(base.html);
    const order = ["Acme (project 1234) · As of Oct 8, 2026", "Powered by Attribution", "Total revenue", "Profit after ad spend", "ROAS, all channels", "Ad spend",
      "Orders", "Cost per order", "Cost to win a new customer", "Conversion rate", "ROAS by calendar month", "Paid channels", "Channel performance",
      "Spend and revenue by calendar month", "What stands out", "Where every figure comes from", "Figures served for Acme as of Oct 8, 2026."];
    let at = -1;
    for (const k of order) {
      const i = t.indexOf(k, at + 1);
      expect(i, k).toBeGreaterThan(at);
      at = i;
    }
    expect(/<h1 class="h1">Acme<\/h1>\s*<p class="meta">\(project 1234\) &middot; As of Oct 8, 2026<\/p>/.test(base.html)).toBe(true);
    expect(/<span class="pb">Powered by<b>Attribution<\/b><\/span>/.test(base.html)).toBe(true); // words: the repo has no wordmark
  });

  test("every 30-day block names the settled window; changes name the prior window; no page-level date headline", () => {
    expect((base.html.match(/<p class="kp">Sep 2 to Oct 1, 2026<\/p>/g) ?? []).length).toBe(8);
    expect((visible(base.html).match(/vs Aug 3 to Sep 1 \(/g) ?? []).length).toBe(7);
    expect(/still (earning|maturing|settling)/i.test(visible(base.html))).toBe(false);
  });

  test("headline boxes: the figure exact, one change line, six months with rounded labels and the full figure in each bar's title", () => {
    const kpis = base.html.slice(base.html.indexOf('<div class="kpis">'), base.html.indexOf('<div class="card strip'));
    expect((kpis.match(/<div class="card kpi">/g) ?? []).length).toBe(4);
    expect(kpis.includes('<p class="kv">$77,556.25</p>') && kpis.includes('<p class="kv">4.54x</p>')).toBe(true);
    const k = (v: number) => { const a = Math.abs(v); const s = v < 0 ? "-" : ""; return a >= 1000 ? `${s}$${(a / 1000).toFixed(1)}k` : `${s}$${a.toFixed(0)}`; };
    const bars = [...kpis.matchAll(/<div class="mc" title="([A-Za-z]+ 2026): ([^"]+)"><span class="bl( on)?">([^<]+)<\/span>/g)];
    expect(bars.length).toBe(24);
    for (const b of bars) {
      if (b[2].endsWith("x")) expect(b[4]).toBe(b[2]);
      else expect(b[4], b[2]).toBe(k(Number(b[2].replace(/[$,]/g, ""))));
    }
    expect((kpis.match(/<span class="bl on">/g) ?? []).length).toBe(4); // the latest month highlighted
    expect((kpis.match(/<span class="on">Sep<\/span>/g) ?? []).length).toBe(4);
    // No blended floor is set, so the ROAS tile draws no dashed line (the paid target is never drawn against all-channel ROAS).
    expect(!kpis.includes("dashed line") && (kpis.match(/<u style="--f: /g) ?? []).length === 0).toBe(true);
  });

  test("change lines: costs up red, down green; everything else up green; a served percent is used as served", () => {
    const box = (label: string) => base.html.slice(base.html.indexOf(`>${label}</p>`), base.html.indexOf("</div>", base.html.indexOf(`>${label}</p>`)));
    expect(box("Ad spend").includes('<span class="dn">▲ 12.4%</span> vs Aug 3 to Sep 1 ($15,210.40)')).toBe(true);
    expect(box("Cost per order").includes('<span class="up">▼ 16.3%</span> vs Aug 3 to Sep 1 ($32.50)')).toBe(true);
    expect(box("Total revenue").includes('<span class="up">▲ 33.0%</span>')).toBe(true);
    expect(box("Conversion rate").includes('<span class="dn">▼ 0.17 pts</span> vs Aug 3 to Sep 1 (2.31%)')).toBe(true); // a rate's change is in points
    // Profit: the comparison serves 28.4%; the Total rows would give a different figure, which is never drawn.
    expect(box("Profit after ad spend").includes('<span class="up">▲ 28.4%</span>')).toBe(true);
    const d2 = appendix(base.html).match(/<dt>D2<\/dt><dd>[\s\S]*?<\/dd>/)![0];
    expect(/profit/i.test(d2.replace(/the comparison serves the percent for profit/, ""))).toBe(false);
  });

  test("the second row: the fractional-credit note under orders only; the paid note labeled the brain's calculation", () => {
    expect((base.html.match(/channels share credit for each order, so counts can be fractional/g) ?? []).length).toBe(1);
    // The page body is held to the chat's banned words, so the tile never reads "628.5 orders' worth".
    expect(/<p class="kl">Orders<\/p><p class="kp">[^<]+<\/p><p class="sv">628\.5<\/p><p class="kn">channels share credit for each order/.test(base.html)).toBe(true);
    expect(/The two shares and the paid return are the brain&#39;s calculation from the channel rows\./.test(base.html)).toBe(true);
  });

  test("every money, percent and ratio on the page is served or appears in the appendix's calculations", () => {
    const fx = load();
    const allowed = new Set<string>();
    const money = (n: number) => (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const walk = (o: any) => {
      if (typeof o === "number") { allowed.add(money(o)); allowed.add(`${o.toFixed(2)}x`); allowed.add(`${o.toFixed(2)}%`); allowed.add(`${o}%`); }
      else if (o && typeof o === "object") Object.values(o).forEach(walk);
    };
    walk(fx);
    const app = visible(appendix(base.html));
    const tokens = (t: string) => [...t.matchAll(/-?\$[\d,]+\.\d{2}|\d+(?:\.\d+)?%|\d+\.\d{2}x/g)].map((m) => m[0]);
    for (const x of tokens(app)) allowed.add(x);
    for (const x of tokens(app)) allowed.add(x.replace(/^[+-]/, ""));
    for (const t of tokens(visible(mainPart(base.html)))) expect(allowed.has(t), t).toBe(true);
  });
});

describe("The status words, by rule, in order", () => {
  test("the six words on the fixture, each where its rule says, and nothing else", () => {
    const want: Record<string, string> = {
      "Search - Brand": "above target", "Search - Generic": "below target", "Search - Product": "tracking hold", "Search - Competitor": "zero",
      "Prospecting - Broad": "losing", "Retargeting": "settling", "Prospecting - Lookalike": "settling",
      "Display - Awareness": "", "Display - Prospecting": "tracking hold", "Display - catch-all": "", "Untagged social clicks": "",
    };
    for (const [n, w] of Object.entries(want)) expect(statusOf(base.html, n), n).toBe(w);
    const words = new Set([...base.html.matchAll(/<span class="tag [^"]+">([^<]+)<\/span>/g)].map((m) => m[1]));
    for (const w of words) expect(["tracking hold", "settling", "zero", "losing", "above target", "below target"]).toContain(w);
    expect(base.html.includes('<span class="tag t-hold">tracking hold</span>') && /\.t-settling,\.t-hold\{color:#697386\}/.test(base.html)).toBe(true);
  });

  test("tracking hold is the 15.3 rule, never a list: take away the catch-all and the hold goes", () => {
    const d = load();
    const p = campaign(d, "Search", "Search - Product");
    p.lines = p.lines.filter((l: any) => l.spend > 0);
    expect(statusOf(ok(d).html, "Search - Product")).toBe("below target");
    const e = load();
    const disp = e.channels.find((c: any) => c.name === "Display");
    disp.campaigns = disp.campaigns.filter((c: any) => c.name !== "Display - catch-all");
    expect(statusOf(ok(e).html, "Display - Prospecting")).toBe("zero");
  });

  test("the hold comes before settling; zero outranks settling", () => {
    const d = load();
    campaign(d, "Search", "Search - Product").recent_spend = [1200, 300];
    campaign(d, "Search", "Search - Competitor").recent_spend = [900, null];
    const r = ok(d);
    expect(statusOf(r.html, "Search - Product")).toBe("tracking hold");
    expect(statusOf(r.html, "Search - Competitor")).toBe("zero");
  });

  test("zero with a backward view needs all three reads; orders on the presence check end it", () => {
    expect(base.html.includes("no orders on this read, the prior 30 days or the presence check.")).toBe(true);
    const d = load();
    campaign(d, "Search", "Search - Competitor").presence_orders = 1;
    expect(statusOf(ok(d).html, "Search - Competitor")).toBe("losing");
    const e = load();
    campaign(e, "Search", "Search - Competitor").prior_orders = 2;
    expect(statusOf(ok(e).html, "Search - Competitor")).toBe("losing");
  });

  test("zero with no backward view: the two forward reads, and the appendix says so", () => {
    const d = dropRead(load(), "R13");
    d.presence = { read: null, reason: "there is no backward view on this revenue setting" };
    const r = ok(d);
    expect(statusOf(r.html, "Search - Competitor")).toBe("zero");
    expect(r.html.includes("no orders on this read or the prior 30 days.")).toBe(true);
    expect(decode(appendix(r.html)).includes("No presence check: there is no backward view on this revenue setting. Zero on this page means no orders on the window read and the prior-window read.")).toBe(true);
  });

  test("a loss inside the review line gets no word; a loss past it is losing", () => {
    expect(statusOf(base.html, "Display - Awareness")).toBe("");
    const d = load();
    d.settings.values = { review_line: { value: 50, yours: true } };
    d.settings.source = "said in this chat";
    expect(statusOf(ok(d).html, "Display - Awareness")).toBe("losing");
  });

  test("What stands out: each losing, zero or held line with its figures, then the below-target count; no instructions", () => {
    const feed = visible(base.html.slice(base.html.indexOf(">What stands out<"), base.html.indexOf(APPX)));
    expect(feed.includes("Losing: Prospecting - Broad (Paid Social) $3,000.00 spent, $2,100.00 back, a loss of $900.00.")).toBe(true);
    expect(feed.includes("Zero: Search - Competitor (Search) $900.00 spent")).toBe(true);
    expect(feed.includes("Tracking hold: Search - Product (Search) Product - catch-all, a no-spend line under this campaign, holds 8 orders")).toBe(true);
    expect(feed.includes("Tracking hold: Display - Prospecting (Display) Display - catch-all, a no-spend line under Display, holds 3 orders")).toBe(true);
    expect(feed.trim().endsWith("1 campaign below target Profitable, under 2.5x. Marked below target in the channel boxes.")).toBe(true);
    expect(/settling/i.test(feed)).toBe(false);
  });
});

describe("The tile, the targets, the fold", () => {
  test("cost to win a new customer: filled from a backward first-time read, its basis named in the appendix", () => {
    expect(base.html.includes('<p class="kl">Cost to win a new customer</p><p class="kp">Sep 2 to Oct 1, 2026</p><p class="sv">$55.40</p>')).toBe(true);
    const a = decode(appendix(base.html));
    expect(a.includes('Cost to win a new customer, on "Net Revenue 30d back" (5679): a traced-back basis (a backward view), separate from the forward figures beside it.')).toBe(true);
    expect(a.includes("computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard")).toBe(true);
  });

  test("not read: gray 'not read yet', the change line blank, the appendix says why; a type other than backward or forward is refused", () => {
    const d = dropRead(load(), "R4");
    delete d.first_time;
    d.first_time_note = "The first-time purchasers report was refused on this view."; // not read, only with a reason
    const r = ok(d);
    expect(r.html.includes('<p class="kl">Cost to win a new customer</p><p class="kp">Sep 2 to Oct 1, 2026</p><p class="sv"><span class="mu">not read yet</span></p><p class="kc"></p>')).toBe(true);
    expect(/\.sv \.mu\{color:#a3acb9/.test(r.html)).toBe(true);
    expect(decode(appendix(r.html)).includes("Cost to win a new customer: not read yet.")).toBe(true);
    const e = load();
    e.first_time.direction = "look-forward"; // forward reads are taken; the type is backward or forward
    refuses(e, /first_time: direction is the attribution type the report ran with, backward or forward/);
  });

  test("B2B: the tile is absent, won deals, and only the first three words", () => {
    const d = dropRead(load(), "R4");
    delete d.first_time;
    d.meta.brain = "b2b-enterprise-slg";
    d.settings = { ...d.settings, source: "said in this chat", values: { verdict_min_spend: { value: 25, yours: true } } };
    // The B2B window is the briefing's, the last full calendar quarter, and the quarter before it.
    d.window = { start: "2026-07-01", end: "2026-09-30" };
    d.prior = { start: "2026-04-01", end: "2026-06-30" };
    d.meta.window_line = "window: 2026-07-01 to 2026-09-30, calculated by Attribution (as of 2026-10-08, sales cycle 90 days)";
    const r = ok(d);
    expect(r.html.includes("Cost to win a new customer")).toBe(false);
    expect(r.html.includes('<p class="kl">Won deals</p>') && r.html.includes('<div class="card strip s3">')).toBe(true);
    const words = new Set([...r.html.matchAll(/<span class="tag [^"]+">([^<]+)<\/span>/g)].map((m) => m[1]));
    expect([...words].sort()).toEqual(["settling", "tracking hold", "zero"]);
    expect(/\btarget\b/i.test(visible(r.html))).toBe(false); // "Retargeting" is a campaign name, not the word
    d.first_time = load().first_time;
    refuses(d, /first_time: the cost to win a new customer is an ecommerce figure/);
  });

  test("a set target: 'target 3x' and no '(default)' anywhere; a line's own target wins for that line", () => {
    const d = load();
    d.settings.source = "from this Project";
    d.settings.values = { paid_return_target: { value: 3, yours: true } };
    d.settings.line_targets = [{ channel: "Search", line: "Search - Generic", value: 1.5 }];
    const r = ok(d);
    expect(/default/i.test(r.html.replace(/<style>[\s\S]*?<\/style>/, ""))).toBe(false);
    expect(/default/i.test(r.md)).toBe(false);
    // The paid target is compared with the paid return, never drawn on the all-channel ROAS chart.
    expect(r.html.includes("ROAS by month, dashed line") || r.html.includes("target 3x</span>")).toBe(false);
    expect(r.html.includes("Paid alone is the return judged against the paid return target, 3x (yours).")).toBe(true);
    expect(statusOf(r.html, "Search - Generic")).toBe("above target");
    expect(statusOf(r.html, "Retargeting")).toBe("settling");
    const a = decode(appendix(r.html));
    expect(a.includes("Settings in force, from this Project: paid return target 3x (yours);")).toBe(true);
    expect(a.includes("Search - Generic target 1.5x (yours)") && a.includes("at or above Search - Generic's own target 1.5x")).toBe(true);
    expect(visible(r.html).includes("is a default until you set one")).toBe(false);
  });

  test("the generic target says so: the paid note and the footer", () => {
    expect((base.html.match(/target 2\.5x \(default\)/g) ?? []).length).toBe(0);
    expect(base.html.includes("Paid alone is the return judged against the paid return target, 2.5x (generic).")).toBe(true);
    expect(visible(base.html).includes("The paid return target 2.5x is a default until you set one.")).toBe(true);
    expect(decode(appendix(base.html)).includes("Settings in force, generic (none saved): paid return target 2.5x (generic);")).toBe(true);
  });

  test("unpaid rows under $500 fold into one row; the appendix lists every folded source", () => {
    expect(base.html.includes('<div class="gr8 crow fold" role="row"><span role="cell">3 more sources, $645.75 together</span>')).toBe(true);
    const a = decode(appendix(base.html));
    const d3 = a.match(/<dt>D3<\/dt><dd>[\s\S]*?<\/dd>/)![0];
    for (const s of ["Referral $450.25 (3.25 orders)", "AI Assistants $120.00 (1 order", "Organic Social $75.50 (0.75 orders)"]) expect(d3.includes(s.replace(/ \(1 order$/, " (1 orders")) || d3.includes(s), s).toBe(true);
    expect(d3.includes("3 sources, $645.75 and 5 orders together")).toBe(true);
  });

  test("the summary channel is left out of both groups and named; channels split by spend, never by name", () => {
    expect(mainPart(base.html).includes("All Paid (filter)")).toBe(false);
    expect(decode(appendix(base.html)).includes("All Paid (filter) left out (spend equality")).toBe(true); // its own entry
    const boxes = [...base.html.matchAll(/<div class="ct" role="table" aria-label="([^"]+)">/g)].map((m) => decode(m[1]));
    expect(boxes).toEqual(["Search", "Paid Social", "Display", "Unpaid sources"]);
  });

  test("earned back only from a look-forward cohort read; without one the line is not drawn and the page says why", () => {
    const e = load();
    e.earned_back.direction = "backward";
    refuses(e, /earned_back: the cohort report reads only on a look-forward view/);
    const d = dropRead(load(), "R6");
    delete d.earned_back;
    const r = ok(d);
    expect(r.html.includes("earned back so far by spend month")).toBe(false);
    expect(r.html.includes('stroke="#6250d6"')).toBe(false);
    expect(decode(r.html).includes("Earned back by spend month needs a report setting that follows each month's spend forward")).toBe(true);
  });
});

describe("A static page: print, phone, light, fonts, plain words", () => {
  const css = base.html.slice(base.html.indexOf("<style>"), base.html.indexOf("</style>"));
  test("no script, no controls, no Google Fonts link or any fetched asset; the only links are the appendix's report links", () => {
    expect(/<script|<button|<input|<select|<label|cursor:pointer/i.test(base.html)).toBe(false);
    expect(/fonts\.googleapis|fonts\.gstatic|<link\b|@import|url\(|\bsrc=/i.test(base.html)).toBe(false);
    expect(/<a\b/.test(mainPart(base.html).replace(warrHtml(load().warranty), ""))).toBe(false);
    const links = [...appendix(base.html).matchAll(/<a href="([^"]+)">open the report<\/a>/g)].map((m) => m[1]);
    const fx = load();
    expect(links.length).toBe(fx.reads.length);
    const part2 = [...appendix(base.html).matchAll(/<a href="([^"]+)">open part 2<\/a>/g)].map((m) => m[1]);
    expect(part2.length).toBe(fx.reads.filter((r: any) => r.url2).length); // a comparison's second report
    links.push(...part2);
    for (const l of links) expect(/^https:\/\/dashboard\.attributionapp\.com\/reports\/poll\/example-0\d+$/.test(l), l).toBe(true);
    expect((base.html.replace(new RegExp(`<a href="https://github\\.com/attribution/brain">`, "g"), "").match(/<a\b/g) ?? []).length).toBe(links.length);
  });

  test("print: no gradient (a thin teal rule), no shadows, the appendix on a new page only when little remains", () => {
    const print = css.slice(css.indexOf("@media print{"));
    expect(print.includes(".hero{display:none}") && print.includes(".top{border-top:4px solid #03a0b7")).toBe(true);
    expect(print.includes(".kpis{grid-template-columns:repeat(2,minmax(0,1fr))")).toBe(true); // two a row
    expect(print.includes(".card,.kpi{box-shadow:none")).toBe(true);
    expect(print.includes(".appx-lead{break-inside:avoid;padding-bottom:60mm;margin-bottom:-60mm}")).toBe(true); // a new page only when less than a quarter remains
  });

  test("phone: headline boxes one per row, the second row two, every channel row stacked with a sticky name", () => {
    const phone = css.slice(css.indexOf("@container app (max-width: 760px){"), css.indexOf("@media print{"));
    expect(phone.includes(".kpis{grid-template-columns:minmax(0,1fr)}")).toBe(true);
    expect(css.includes(".strip,.strip.s3{grid-template-columns:repeat(2,minmax(0,1fr))}")).toBe(true);
    expect(phone.includes(".gr8 > span:first-child{grid-column:1 / -1;position:sticky;")).toBe(true);
    expect(phone.includes(".gr8 > span:nth-child(2){order:1}.gr8 > span:nth-child(4){order:2}.gr8 > span:nth-child(5){order:3}")).toBe(true);
  });

  test("light scheme only, content at most 1440 wide, Inter and Poppins named first with the system fallback", () => {
    expect(base.html.includes('<meta name="color-scheme" content="light">') && css.includes(":root{color-scheme:light}")).toBe(true);
    expect(/prefers-color-scheme/.test(base.html)).toBe(false);
    expect(css.includes("max-width:1440px")).toBe(true);
    expect(css.includes('font:400 14px/20px Inter,system-ui,-apple-system,"Segoe UI",sans-serif')).toBe(true);
    expect(css.includes("Poppins,sans-serif")).toBe(true);
    expect(/@font-face/.test(css)).toBe(false); // the faces are not bundled (a later decision, recorded in the golden)
    expect(read(golden("dashboard", "dashboard.dtc.md")).includes("they are not bundled")).toBe(true);
  });

  test("plain words: no keys, no source marks, no banned words, no em-dashes, no emojis, no instructions on the page", () => {
    const t = visible(mainPart(base.html));
    expect(/\b[RD]\d+\b/.test(t), t.match(/\b[RD]\d+\b/)?.[0]).toBe(false);
    expect(/<sup|class="src"|class="fn"/.test(mainPart(base.html))).toBe(false);
    expect(/\b(MCP|pipeline|attribution model|conversion event)\b/i.test(t)).toBe(false);
    expect(/[—–]/.test(base.html)).toBe(false);
    expect(/\p{Extended_Pictographic}/u.test(base.html)).toBe(false);
    expect(/\b(pause|cut|scale up|should|recommend|consider|move budget|increase|reduce|stop)\b/i.test(t)).toBe(false);
    expect(bannedOnSurface(base.md.slice(0, base.md.indexOf("---\n")))).toEqual([]);
  });

  test("the full warranty in the footer and the markdown twin", () => {
    const W = load().warranty;
    expect(decode(base.html).includes(`<p class="warr">${warrHtml(W)}</p>`)).toBe(true);
    expect(base.md.includes(W)).toBe(true);
  });
});

describe("Refusals: the data file is checked before anything is drawn", () => {
  test("a window that is not the settled window, months out of order, recent periods off", () => {
    const d = load(); d.window.end = "2026-10-02"; refuses(d, /window \(the settled window[^)]*\): must be 2026-09-02 to 2026-10-01/);
    const e = load(); e.months.reverse(); refuses(e, /months: the last six full calendar months, 2026-04, .*2026-09, in order/);
    const f = load(); f.recent.a.start = "2026-09-25"; refuses(f, /recent\.a \(the last 14 complete days\): must be 2026-09-24 to 2026-10-07/);
  });
  test("rows that do not add to the Total row, or a summary channel left undeclared", () => {
    const d = load(); d.channels.find((c: any) => c.name === "Email").revenue = 11000; refuses(d, /a row is missing, or a summary channel is not declared/);
    const e = load(); e.settings.summary_channels = []; refuses(e, /a row is missing, or a summary channel is not declared/);
  });
  test("a setting out of range, a source not in the fixed list, a read nothing uses, a schema-1 dashboard", () => {
    const d = load(); d.settings.values = { paid_return_target: { value: 40, yours: true } }; refuses(d, /settings: paid_return_target is 40; allowed 0\.1x to 20x/);
    const e = load(); e.settings.source = "remembered"; refuses(e, /settings\.source is one of/);
    const f = load(); f.reads.push({ key: "R14", what: "x", call: "get_dashboard_report · x" }); refuses(f, /R14: listed but nothing on the page uses it/);
    const g = load(); g.schema = 1; refuses(g, /the dashboard's data file is schema 2/);
  });
  test("a zero candidate without its prior-window or presence orders", () => {
    const d = load(); delete campaign(d, "Search", "Search - Competitor").prior_orders; refuses(d, /Search - Competitor: no orders with spend at the verdict minimum, so prior_orders/);
    const e = load(); delete campaign(e, "Search", "Search - Competitor").presence_orders; refuses(e, /so presence_orders \(the presence check\) is needed/);
  });
});

describe("The skill and the README", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
  const D = flat(delivered(read(skillPath("dashboard"))));
  test("the skill: the windows, its own reads, status words not instructions, the not-read tile", () => {
    expect(/The windows\. One definition for every skill/.test(D) && /The reads: reuse, then run what is missing\. A read already in the session on the same view/.test(D)).toBe(true);
    expect(/never instructions: what to do belongs to the briefing/.test(D)).toBe(true);
    expect(/the tile shows "not read yet"/.test(D) && /B2B pages have no such tile/.test(D)).toBe(true);
    expect(/required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison, get_cohort_report, get_first_time_purchasers_report"/.test(read(skillPath("dashboard")))).toBe(true);
  });
  test("the README documents the schema-2 data file and the status order", () => {
    const R = flat(read(docPath("visual-exports")));
    expect(/## The dashboard's data file \(schema 2\)/.test(R) && /The status words, in this order, the first match wins/.test(R)).toBe(true);
  });
  test("the page contract: the light scheme and widths, sources in the appendix only, the settled window, the bar-label exemption", () => {
    const R = flat(read(docPath("visual-exports")));
    expect(/Light scheme only, content at most 1280 wide, a phone layout at 390/.test(R)).toBe(true);
    expect(/No source marks on the page: the appendix is the only place sources are named/.test(R)).toBe(true);
    expect(/Ecommerce: the settled window is the 30 days ending the settling horizon before the as-of date/.test(D)).toBe(true);
    expect(/The rounded labels above the monthly bars \(\$114\.4k\) are the page's display form, each bar's title carrying the full figure/.test(D)).toBe(true);
  });
});
