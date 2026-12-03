import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docPath, golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Print, appendix, delivery, and the release flow. The print sheet is its own
// layout (no container rule reaches it), the appendix is trimmed, empty lines are counted, order counts
// show one decimal in the tables, the renderer prints a PDF with a tool the machine already has, and chat
// gets two files, never the data file.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
// The warranty on an HTML page: its Markdown link drawn as a link.
const warrHtml = (w: string) => w.replace(/\[([^\]]+)\]\((https:[^)]+)\)/, '<a href="$2">$1</a>');
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "dashboard.dtc.json");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = () => JSON.parse(readFileSync(FX, "utf8"));
const PY = spawnSync("sh", ["-c", "command -v python3"], { encoding: "utf8" }).stdout.trim();

function render(d: any): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "page-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const base = render(load());
const css = base.html.slice(base.html.indexOf("<style>"), base.html.indexOf("</style>"));
const print = css.slice(css.indexOf("@media print{\n@page"));
const APPX = '<section class="sec appendix"';
const appendix = (html: string) => decode(html.slice(html.indexOf(APPX), html.indexOf("<footer")));
const entry = (html: string, key: string) => appendix(html).match(new RegExp(`<dt>${key}</dt><dd>[\\s\\S]*?</dd>`))![0];

describe("Print: its own layout, dense, whole cards, the page margin", () => {
  test("no container rule reaches print: the container is turned off, and the phone rules live only in container queries", () => {
    expect(base.code, base.stderr).toBe(0);
    expect(print.includes(".app{container-type:normal}")).toBe(true);
    const phone = css.slice(css.indexOf("@container app (max-width: 760px){"), css.indexOf("@media print{"));
    expect(phone.includes("position:sticky")).toBe(true);
    expect(/@media[^{]*\{[^@]*position:sticky/.test(css.replace(phone, ""))).toBe(false); // sticky and order only inside the container query
    expect(/[{;]order:\d/.test(print) || /position:sticky/.test(print)).toBe(false); // "border:1px" is not an order rule
  });

  test("the print grid: eight columns at 11px, headers over the cells, long names wrap in the first column", () => {
    expect(print.includes(".gr8{grid-template-columns:minmax(120px,1fr) 70px 80px 50px 80px 70px 50px 90px;column-gap:8px;padding:0 12px;font-size:11px")).toBe(true);
    expect(print.includes(".gr8 > span:first-child{white-space:normal;overflow-wrap:anywhere}")).toBe(true);
    expect(print.includes(".chd > span{font-size:9px")).toBe(true);
  });

  test("density: two boxes a row, the strip two by two, mini charts at 60%, the duos side by side at 1.55:1, half the gaps", () => {
    expect(print.includes(".kpis{grid-template-columns:repeat(2,minmax(0,1fr))")).toBe(true);
    expect(print.includes(".strip,.strip.s3{grid-template-columns:repeat(2,minmax(0,1fr))}")).toBe(true);
    expect(css.includes(".mb{--bh:48px;") && print.includes(".mb{--bh:29px;height:43px}")).toBe(true); // 72px to 43px
    expect(print.includes(".duo{grid-template-columns:minmax(0,1.55fr) minmax(0,1fr)")).toBe(true);
    expect(css.includes("gap:36px}") && print.includes(".main > * + *{margin-top:18px}")).toBe(true);
    // Bars are drawn as fractions of one length per chart, so print can shrink them.
    expect(/style="height: \d/.test(base.html)).toBe(false);
    expect((base.html.match(/<i class="(?:on)?" style="--f: [\d.]+"><\/i>/g) ?? []).length).toBe(24);
  });

  test("breaks: cards and channel rows whole; the appendix on a new page only when little remains; the footer and warranty kept with the last entry", () => {
    expect(print.includes(".card,.kpi{box-shadow:none;border:1px solid #dfe5ec;border-radius:8px;break-inside:avoid}")).toBe(true);
    expect(print.includes(".chd,.ctot,.crow{break-inside:avoid}") && print.includes(".appx-lead{break-inside:avoid;padding-bottom:60mm;margin-bottom:-60mm}")).toBe(true);
    expect(print.includes(".keep{break-inside:avoid}") && print.includes(".foot{display:none}")).toBe(true);
    const keep = base.html.slice(base.html.indexOf('<div class="keep">'), base.html.indexOf("</section>", base.html.indexOf('<div class="keep">')));
    const last = load().reads ? base.html.match(/<dt>(D\d+)<\/dt>/g)!.pop()! : "";
    expect(keep.includes(last) && keep.includes('<div class="foot-print"') && decode(keep).includes(warrHtml(load().warranty))).toBe(true);
  });

  test("the page margin: the as-of date and page n of N; the save-as-PDF line on screen only", () => {
    expect(css.includes('@bottom-left{content:"Acme (project 1234) \\00B7  As of Oct 8, 2026"')).toBe(true);
    expect(css.includes('@bottom-right{content:"page " counter(page) " of " counter(pages)')).toBe(true);
    expect(base.html.includes('<p class="pdf-note">To save as PDF: open this page in a browser and print.</p>')).toBe(true);
    expect(print.includes(".pdf-note{display:none}")).toBe(true);
  });

  test("a PDF's text keeps its figures: tabular figures on screen only; print turns off contextual alternates and a list number's tabular figures", () => {
    const src = readFileSync(RENDER, "utf8");
    const tabular = src.split("\n").filter((l) => l.includes("tabular-nums"));
    expect(tabular.length).toBe(2); // one rule per sheet: the board pages' and the dashboard's
    expect(tabular.every((l) => l.startsWith("@media screen{"))).toBe(true);
    // On every element and important: a `font` shorthand (the headline figures' own) resets the property where it is set.
    expect(print.includes("\n*{font-variant-ligatures:no-contextual !important}\n")).toBe(true);
    expect(src.includes("@media print{\n *{font-variant-ligatures:no-contextual !important}li::marker{font-variant-numeric:normal}\n")).toBe(true);
    expect(/font-variant-ligatures:(?!no-contextual !important)/.test(src)).toBe(false);
  });

  test("a CSS string can't break out: quotes and a closing tag in the account name are escaped", () => {
    const d = load();
    d.meta.account.name = 'Acme "A" </style><b>';
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect((r.html.match(/<\/style>/g) ?? []).length).toBe(1);
    expect(r.html.includes('content:"Acme \\"A\\" \\3C /style>\\3C b>')).toBe(true);
  });

  const chrome = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ...["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"]
    .map((b) => spawnSync("sh", ["-c", `command -v ${b}`], { encoding: "utf8" }).stdout.trim())].find((p) => p && existsSync(p));
  const pdfinfo = spawnSync("sh", ["-c", "command -v pdfinfo"], { encoding: "utf8" }).stdout.trim();
  test.skipIf(!chrome || !pdfinfo)("measured: the fixture prints in four to five Letter pages, portrait", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "r171p-"));
    const html = path.join(dir, "p.html");
    writeFileSync(html, base.html);
    spawnSync(chrome!, ["--headless", "--disable-gpu", "--no-sandbox", "--no-pdf-header-footer", `--user-data-dir=${path.join(dir, "prof")}`,
      `--print-to-pdf=${path.join(dir, "p.pdf")}`, `file://${html}`], { encoding: "utf8", timeout: 120000 });
    const info = spawnSync(pdfinfo, [path.join(dir, "p.pdf")], { encoding: "utf8" }).stdout;
    const pages = Number(info.match(/Pages:\s+(\d+)/)![1]);
    expect(pages).toBeGreaterThanOrEqual(4);
    expect(pages).toBeLessThanOrEqual(5);
    expect(/612 x 792 pts/.test(info)).toBe(true);
  }, 150000);
});

describe("The appendix trimmed; empty lines counted; one decimal in the tables", () => {
  test("the status words list only rows with a word; the rest are counted per channel, empty lines by name", () => {
    const d4 = entry(base.html, "D4");
    expect(/\(Search\): no word|: no word;/.test(d4)).toBe(false);
    expect(d4.includes("Search - Brand (Search): above target, served ROAS 4.00x")).toBe(true);
    expect(d4.includes("Search: 2 rows with no word, $0.00 spend (2 with no spend and no revenue, not drawn: Search - Old Brand, Search - Seasonal)")).toBe(true);
    expect(d4.includes("Paid Social: 2 rows with no word, $0.00 spend (1 with no spend and no revenue, not drawn: Spring Sale - paused)")).toBe(true);
    expect(d4.includes("Display: 2 rows with no word, $600.00 spend")).toBe(true);
  });

  test("paid and unpaid revenue: two short input lines, name and revenue only; the paid return its own entry", () => {
    const d1 = entry(base.html, "D1");
    const codes = [...d1.matchAll(/<code>([^<]*)<\/code>/g)].map((m) => m[1]);
    expect(codes[0]).toBe("inputs: paid rows: Search $28,540.00; Paid Social $8,060.00; Display $810.00");
    expect(codes[1].startsWith("unpaid rows: Direct Traffic $20,000.00; Email $12,000.00;")).toBe(true);
    expect(/orders|spend \$/.test(codes.slice(0, 2).join(" "))).toBe(false);
    expect(appendix(base.html).includes("<b>Return on paid alone.</b>")).toBe(true);
  });

  test("summary channels: one clause in the settings paragraph; their test and arithmetic in their own entry", () => {
    const a = appendix(base.html);
    expect(a.includes("summary channels left out: All Paid (filter).")).toBe(true);
    expect(/left out as a summary channel \(/.test(a.slice(0, a.indexOf("<h3")))).toBe(false);
    const d5 = entry(base.html, "D5");
    expect(d5.includes("<b>Summary channels left out.</b>") && d5.includes("All Paid (filter): spend $17,100.00, revenue $37,410.00")
      && d5.includes("the paid rows summed: spend $17,100.00, revenue $37,410.00") && d5.includes("(spend equality")).toBe(true);
  });

  test("a comparison's second report is an 'open part 2' link, never a raw link in the settings line", () => {
    const r2 = entry(base.html, "R2");
    expect(r2.includes('<a href="https://dashboard.attributionapp.com/reports/poll/example-0202">open part 2</a>')).toBe(true);
    expect(/<code>[^<]*http/.test(appendix(base.html))).toBe(false);
    const d = load();
    d.reads[1].call += " · https://dashboard.attributionapp.com/reports/poll/example-0202";
    const r = render(d);
    expect(r.code).toBe(2);
    expect(/reads R2: a report link goes in url \(a second report's in url2\), never in the call line/.test(r.stderr)).toBe(true);
  });

  test("empty lines are not drawn: one line at the bottom of the box counts them; a no-spend line with revenue stays", () => {
    const main = base.html.slice(0, base.html.indexOf(APPX));
    for (const n of ["Search - Old Brand", "Search - Seasonal", "Spring Sale - paused"]) expect(main.includes(n), n).toBe(false);
    expect(main.includes('<p class="cnil">2 lines with no spend and no revenue in the window</p>')).toBe(true);
    expect(main.includes('<p class="cnil">1 line with no spend and no revenue in the window</p>')).toBe(true);
    expect(main.includes('<span role="cell">Untagged social clicks</span>')).toBe(true);
    expect(base.md.includes("2 lines with no spend and no revenue in the window")).toBe(true);
  });

  test("one decimal in the Orders cells, exact in the appendix; 'about N' in prose", () => {
    const d = load();
    d.channels.find((c: any) => c.name === "Referral").orders = 3.256;
    d.channels.find((c: any) => c.name === "Direct Traffic").orders = 149.994;
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.html.includes('<span role="cell">Direct Traffic</span><span role="cell">$0.00</span><span role="cell">$20,000.00</span><span role="cell" class="mu">')
      || /<span role="cell">Direct Traffic<\/span>(?:<span[^>]*>[^<]*<\/span>){5}<span role="cell">150\.0<\/span>/.test(r.html)).toBe(true);
    expect(/3 more sources, \$645\.75 together<\/span>(?:<span[^>]*>[^<]*<\/span>){5}<span role="cell">5\.0<\/span>/.test(r.html)).toBe(true);
    const d3 = entry(r.html, "D3");
    expect(d3.includes("Referral $450.25 (3.256 orders)") && d3.includes("5.006 orders together")).toBe(true);
    const e = load();
    const sp = e.channels.find((c: any) => c.name === "Search").campaigns.find((c: any) => c.name === "Search - Product");
    sp.lines.find((l: any) => l.name === "Product - catch-all").orders = 7.6;
    const re = render(e);
    expect(re.html.includes("Product - catch-all, a no-spend line under this campaign, holds about 8 orders")).toBe(true);
    expect(entry(re.html, "D4").includes("holds 7.6 orders")).toBe(true);
  });
});

describe("A PDF from a tool the machine already has; chat gets two files", () => {
  const stubDir = () => {
    const bin = mkdtempSync(path.join(tmpdir(), "bin-"));
    const stub = path.join(bin, "chromium");
    writeFileSync(stub, '#!/bin/sh\nfor a in "$@"; do case "$a" in --print-to-pdf=*) printf "%%PDF-1.4 stub" > "${a#--print-to-pdf=}";; esac; done\n');
    chmodSync(stub, 0o755);
    return bin;
  };
  const chat = (env: NodeJS.ProcessEnv, ...extra: string[]) => {
    const work = mkdtempSync(path.join(tmpdir(), "chat-"));
    mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
    mkdirSync(path.join(work, "out"));
    writeFileSync(path.join(work, "exports/.preview/dashboard.json"), readFileSync(FX, "utf8"));
    const r = spawnSync(PY, ["-S", RENDER, "exports/.preview/dashboard.json", "--finalize", "acme-dashboard-2026-10-08a", "--outdir", "out", ...extra], { cwd: work, encoding: "utf8", env });
    return { r, files: readdirSync(path.join(work, "out")).sort(), work };
  };

  test("--pdf-probe names the first tool on the PATH, or none, and writes nothing", () => {
    const bin = stubDir();
    expect(spawnSync(PY, ["-S", RENDER, "--pdf-probe"], { encoding: "utf8", env: { PATH: bin } }).stdout.trim()).toBe("pdf: chromium");
    const empty = mkdtempSync(path.join(tmpdir(), "nopath-"));
    expect(spawnSync(PY, ["-S", RENDER, "--pdf-probe"], { encoding: "utf8", env: { PATH: empty }, cwd: empty }).stdout.trim()).toBe("pdf: print from the browser (no fit tool in this session)");
    expect(readdirSync(empty)).toEqual([]);
  });

  test("chat: the page and its markdown twin only, never the data file", () => {
    const { r, files, work } = chat({ PATH: mkdtempSync(path.join(tmpdir(), "nopath-")) });
    expect(r.status, r.stderr).toBe(0);
    expect(files).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]);
    expect(existsSync(path.join(work, "exports"))).toBe(false);
  });

  test("--pdf with a tool: the PDF is a third file, printed from the same page; with none, one line and the page anyway", () => {
    const found = chat({ PATH: stubDir() }, "--pdf");
    expect(found.r.status, found.r.stderr).toBe(0);
    expect(found.files).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md", "acme-dashboard-2026-10-08a.pdf"]);
    expect(found.r.stdout.includes("printed acme-dashboard-2026-10-08a.pdf with chromium (pdf: chromium)")).toBe(true);
    const none = chat({ PATH: mkdtempSync(path.join(tmpdir(), "nopath-")) }, "--pdf");
    expect(none.r.status, none.r.stderr).toBe(0);
    expect(none.files).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]);
    expect(none.r.stdout.includes("no PDF made (pdf: print from the browser (no fit tool in this session)). To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on).")).toBe(true);
  });

  test("a folder's finalize still keeps the data file beside the page, to redraw it", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "folder-"));
    mkdirSync(path.join(dir, "exports/.preview"), { recursive: true });
    writeFileSync(path.join(dir, "exports/.preview/dashboard.json"), readFileSync(FX, "utf8"));
    const r = spawnSync("python3", [RENDER, "exports/.preview/dashboard.json", "--finalize", "exports/dashboards/d"], { cwd: dir, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    expect(readdirSync(path.join(dir, "exports/dashboards")).sort()).toEqual(["d.html", "d.json", "d.md"]);
  });

  test("golden: chat names two files and no data file; a PDF ask with a tool names the PDF; without one, one line; the audit names the tool", () => {
    const g = read(golden("dashboard", "dashboard.dtc.md"));
    const chatPart = g.slice(g.indexOf("## In Claude chat"));
    expect(/\.json/.test(chatPart)).toBe(false);
    const sec = (h: string) => chatPart.slice(chatPart.indexOf(h), chatPart.indexOf("## ", chatPart.indexOf(h) + 3) > 0 ? chatPart.indexOf("## ", chatPart.indexOf(h) + 3) : undefined);
    const withTool = sec("## In Claude chat, as a PDF (a PDF tool in the session)");
    expect(withTool.includes("acme-dashboard-2026-10-08a.pdf") && withTool.includes("pdf: google-chrome")).toBe(true);
    const noTool = sec("## In Claude chat, as a PDF (no PDF tool in the session)");
    expect(noTool.includes("To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on).")).toBe(true);
    expect(noTool.includes(".pdf") || noTool.includes("pdf: google")).toBe(false);
    expect(noTool.includes("pdf: print from the browser (no fit tool in this session)")).toBe(true);
  });

  test("the skills: orientation's probe records the PDF tool; the dashboard delivers two files, a PDF on the ask", () => {
    const O = flat(read(skillPath("orientation")));
    expect(/The PDF tool\. In the same probe, when python3 answered, run the renderer's PDF check/.test(O) && /python3 \.\.\/dashboard\/scripts\/render\.py --pdf-probe/.test(O) && /it writes nothing, installs nothing and fetches nothing/.test(O)).toBe(true);
    const D = flat(read(skillPath("dashboard")));
    expect(/Two files: the page \(\.html\) and its markdown twin \(\.md\)/.test(D) && /the renderer hands over no \.json/.test(D) && /As a PDF\. On "make me a dashboard as a PDF"/.test(D)).toBe(true);
    expect(/Never install one, never fetch one/.test(D) && /"pdf: <the tool> \| none"/.test(D)).toBe(true);
  });
});

describe("The release flow; updates and the plugin's labels", () => {

  test("the Quickstart and the README: start a new chat after an update, the manual check, the two labels", () => {
    for (const f of ["docs/quickstart/plugin.md", "docs/dev/DEVELOPING.md"]) {
      const t = flat(read(f));
      expect(t.includes("After an update, start a new chat: a chat that's already open keeps the version it started with."), f).toBe(true);
      expect(t.includes("Manage marketplaces, pick the brain entry and click Check for updates"), f).toBe(true);
      expect(t.includes('"Can send data to other services" means the plugin talks only to the Attribution connector'), f).toBe(true);
      expect(t.includes("\"Can run code without asking\" means the brain's own page renderer and calculations run in Claude's workspace, never on your computer"), f).toBe(true);
    }
  });

  test("the README carries the second display exemption: one decimal in the channel tables, exact in the appendix", () => {
    expect(flat(read(docPath("visual-exports"))).includes("Order counts in the channel tables show one decimal (52.9), the page's display form; the appendix keeps each exact (52.928).")).toBe(true);
  });
});

describe("The renderer parses on older Python 3", () => {
  test("no backslash inside an f-string expression (valid only from Python 3.12)", () => {
    const src = read(RENDER_PATH);
    const bad = src.split("\n").filter((l) => /\bf(['"])(?:(?!\1).)*\{[^}]*\\[^}]*\}/.test(l));
    expect(bad).toEqual([]);
  });
  const old = ["/usr/bin/python3", "/usr/bin/python3.9", "/usr/bin/python3.10", "/usr/bin/python3.11"].find((p) => existsSync(p)
    && /Python 3\.(?:[89]|1[01])\./.test(spawnSync(p, ["--version"], { encoding: "utf8" }).stdout));
  test.skipIf(!old)("an older python3 on this machine compiles it", () => {
    const r = spawnSync(old!, ["-c", `import ast;ast.parse(open(${JSON.stringify(RENDER)}).read())`], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  });
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
