import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface } from "./helpers/jargon.js";

// The standard-library renderer (the dashboard skill's scripts/render.py).
// Vitest spawns python3 against the synthetic fixtures: a snapshot per page, then the page's own
// guarantees - every number on the page is in the data file, no scripts, nothing external, the
// warranty word for word, read keys only in the appendix - and the refusals.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual");
const SNAP = path.join(REPO_ROOT, "eval", "visual-snapshots");
// The dashboard has its own design and data file (schema 2); its guarantees are in dashboard-page.test.ts.
const NAMES = ["board.dtc", "board.b2b-no-payback", "trend.dtc"];
const ALL = [...NAMES, "dashboard.dtc"];
const WARRANTY =
  "Attribution is not responsible for recommendations made by the brain with AI. You can tune, test and validate the brain by saving preferences to a Claude Project or forking it from the [GitHub repo](https://github.com/attribution/brain).";
// On the HTML page the warranty's Markdown link is a link: its one fixed outbound address.
const REPO = "https://github.com/attribution/brain";
const WARRANTY_HTML = WARRANTY.replace(`[GitHub repo](${REPO})`, `<a href="${REPO}">GitHub repo</a>`);

type Data = Record<string, any>;
const load = (n: string): Data => JSON.parse(readFileSync(path.join(FX, `${n}.json`), "utf8"));

function render(data: Data, out = "exports/pages/page"): { code: number; stderr: string; html: string; md: string; dir: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "render-"));
  const file = path.join(dir, "data.json");
  writeFileSync(file, JSON.stringify(data));
  const r = spawnSync("python3", [RENDER, file, "--out", out], { cwd: dir, encoding: "utf8" });
  const html = existsSync(path.join(dir, `${out}.html`)) ? readFileSync(path.join(dir, `${out}.html`), "utf8") : "";
  const md = existsSync(path.join(dir, `${out}.md`)) ? readFileSync(path.join(dir, `${out}.md`), "utf8") : "";
  return { code: r.status ?? -1, stderr: r.stderr, html, md, dir };
}

const decode = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** The page's visible text, without styles, footnote markers or source lines (which are the audit layer). */
function visibleText(html: string): string {
  return decode(
    html.replace(/<style>[\s\S]*?<\/style>/g, "")
      .replace(/<sup class="fn">[\s\S]*?<\/sup>/g, "")
      .replace(/<p class="src">[\s\S]*?<\/p>/g, "")
      .replace(/<[^>]+>/g, " "),
  );
}
const mainBody = (html: string) => html.slice(0, html.indexOf('<section class="appendix">'));
const moneyTokens = (t: string) => [...t.matchAll(/[-+]?\$[\d,]+(?:\.\d+)?[kKmM]?|[-+]?\d[\d,]*(?:\.\d+)?%|\b\d+(?:\.\d+)?x\b|about \d[\d,]*/g)].map((m) => m[0]);

/** A board's appendix figure list: label, the page's compact form, the full figure. */
function figureList(md: string): { label: string; compact: string; full: string }[] {
  return [...md.matchAll(/^\| (.+?) \| (.+?) \| (.+?) \| \d+ \([RDS]\d+\) \|$/gm)].map((m) => ({ label: m[1], compact: m[2], full: m[3] }));
}
/** Independent check of the renderer's rounding: the compact form is within half its last shown unit of the value. */
function compactFits(compact: string, value: number): boolean {
  const m = compact.match(/^(about )?([-+])?\$?([\d,]+)(?:\.(\d+))?([KM]?)(%|x)?$/);
  if (!m) return false;
  const mult = m[5] === "M" ? 1e6 : m[5] === "K" ? 1e3 : 1;
  const n = Number(m[3].replace(/,/g, "") + (m[4] ? "." + m[4] : "")) * mult * (m[2] === "-" ? -1 : 1);
  return Math.abs(n - value) <= 0.5 * 10 ** -(m[4]?.length ?? 0) * mult + 1e-9;
}

describe("The renderer: snapshots and the page's own guarantees", () => {
  for (const n of NAMES) {
    describe(n, () => {
      const data = load(n);
      const r = render(data);
      const displays = new Set(Object.values(data.figures as Record<string, { display: string }>).map((f) => f.display));
      // A board shows the renderer's compact forms; each is listed in the appendix and checked against its value.
      const compacts = data.kind === "board" ? figureList(r.md) : [];
      for (const c of compacts) displays.add(c.compact);
      for (const t of [...displays]) displays.add(t.replace(/^[+-]/, "")); // a size after a direction word
      const raw = readFileSync(path.join(FX, `${n}.json`), "utf8");

      test("renders, and matches its snapshot (HTML and markdown)", async () => {
        expect(r.code, r.stderr).toBe(0);
        await expect(r.html).toMatchFileSnapshot(path.join(SNAP, `${n}.html`));
        await expect(r.md).toMatchFileSnapshot(path.join(SNAP, `${n}.md`));
      });

      test("every money, share and ratio figure on the page is a figure display from the data file", () => {
        for (const t of moneyTokens(visibleText(mainBody(r.html)))) expect(displays.has(t), t).toBe(true);
        const mdBody = r.md.slice(0, r.md.indexOf("## Appendix"));
        for (const t of moneyTokens(mdBody.replace(/\[\d+\]/g, ""))) expect(displays.has(t), t).toBe(true);
      });

      test("every number in the page's visible text occurs in the data file, or is a checked compact form", () => {
        const nums = visibleText(r.html).match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
        const ok = new Set(compacts.flatMap((c) => c.compact.match(/\d[\d,]*(?:\.\d+)?/g) ?? []));
        for (const x of nums) expect(raw.includes(x) || ok.has(x), x).toBe(true);
      });

      test("self-contained: no script, no external stylesheet, font or image; links only to reports and footnotes", () => {
        expect(/<script/i.test(r.html)).toBe(false);
        expect(/\bsrc=|@import|url\(|<link\b/i.test(r.html)).toBe(false);
        const hrefs = [...r.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        for (const h of hrefs) expect(/^#src-\d+$|^https:\/\/dashboard\.attributionapp\.com\//.test(h) || h === REPO, h).toBe(true);
        const external = hrefs.filter((h) => h.startsWith("https://") && h !== REPO);
        expect(external.length).toBe((data.reads as { url?: string }[]).filter((x) => x.url).length);
        expect(r.html.replace(REPO, "").indexOf("https://")).toBeGreaterThan(r.html.indexOf('<section class="appendix">'));
      });

      test("the full warranty, word for word, in the HTML footer and in the markdown", () => {
        expect(decode(r.html).includes(WARRANTY_HTML)).toBe(true);
        expect(/<footer class="board-foot">[\s\S]*Attribution is not responsible for recommendations/.test(r.html)).toBe(true);
        expect(r.md.includes(WARRANTY)).toBe(true);
      });

      test("plain words in the main body: no read or calculation keys, no field names, no setup words", () => {
        const body = visibleText(mainBody(r.html));
        expect(/\b[RDS]\d+\b/.test(body), body.match(/\b[RDS]\d+\b/)?.[0]).toBe(false);
        expect(bannedOnSurface(r.md.slice(0, r.md.indexOf("---\n")))).toEqual([]);
      });

      test("the HTML and the markdown carry the same figures", () => {
        const inHtml = new Set(moneyTokens(visibleText(mainBody(r.html))));
        const inMd = new Set(moneyTokens(r.md.slice(0, r.md.indexOf("## Appendix")).replace(/\[\d+\]/g, "")));
        expect([...inHtml].sort()).toEqual([...inMd].sort());
      });

      test("print: system fonts, one accent, the appendix starts on a new page", () => {
        expect(/-apple-system,BlinkMacSystemFont,"Segoe UI"/.test(r.html)).toBe(true);
        expect((r.html.match(/--accent:#[0-9a-f]{6}/g) ?? []).length).toBe(1);
        expect(/\.appendix\{break-before:page/.test(r.html)).toBe(true);
        expect(/@page\{margin:14mm\}/.test(r.html)).toBe(true);
        if (data.kind === "board") expect(/\.board\{break-after:page/.test(r.html)).toBe(true);
      });
    });
  }
});

describe("The board page's shape", () => {
  test("DTC: wins before problems, one ask, the payback chart present", () => {
    const r = render(load("board.dtc"));
    r.html = decode(r.html);
    expect(r.html.indexOf("What went well")).toBeLessThan(r.html.indexOf("Problems, and what we are doing"));
    expect((r.html.match(/The one ask/g) ?? []).length).toBe(1);
    expect(r.html.includes("What each month's spend has earned so far")).toBe(true);
  });

  test("B2B with no spend-forward lens: no payback chart, never an empty one; the gap named under Still unknown", () => {
    const d = load("board.b2b-no-payback");
    expect((d.charts as { kind: string }[]).some((c) => c.kind === "paired")).toBe(false);
    const r = render(d);
    r.html = decode(r.html);
    expect(/earned so far|payback chart/i.test(visibleText(mainBody(r.html)).replace(/Payback by spend month needs/, ""))).toBe(false);
    expect(/Payback by spend month needs a report setting that follows each month's spend forward/.test(r.html)).toBe(true);
  });

  test("every change on a tile is a served delta or a code-tool calculation, listed in the appendix", () => {
    for (const n of ["board.dtc", "board.b2b-no-payback"]) {
      const d = load(n);
      for (const t of d.tiles as { sub?: { figure: string }[] }[]) {
        for (const s of t.sub ?? []) {
          const src = d.figures[s.figure].source as string;
          expect(/^R\d+$|^D\d+$/.test(src), `${n} ${s.figure}`).toBe(true);
          if (src.startsWith("D")) expect((d.calcs as { key: string }[]).some((c) => c.key === src)).toBe(true);
        }
      }
    }
  });
});

describe("The board page reads like a board page", () => {
  const boards = ["board.dtc", "board.b2b-no-payback"];
  const body = (html: string) => decode(html.slice(html.indexOf('<section class="board">'), html.indexOf("</section>", html.indexOf('<section class="board">'))));

  test("compact figures on the summary; every one listed in the appendix beside its full figure, the rounding checked", () => {
    for (const n of boards) {
      const d = load(n);
      const r = render(d);
      const list = figureList(r.md);
      const figs = Object.values(d.figures as Record<string, { label: string; display: string; value: number }>);
      expect(list.length).toBe(figs.length);
      for (const f of figs) {
        const row = list.find((x) => x.label === f.label);
        expect(row, f.label).toBeDefined();
        expect(row!.full).toBe(f.display);
        expect(compactFits(row!.compact.replace(/^about /, ""), f.value), `${f.label}: ${row!.compact}`).toBe(true);
      }
      const shownOnPage = moneyTokens(visibleText(body(r.html)));
      // A figure after a direction word shows its size ({F:id:abs}): the listed compact form without its sign.
      for (const t of shownOnPage) expect(list.some((x) => x.compact === t || x.compact.replace(/^[+-]/, "") === t), `${n}: ${t}`).toBe(true);
      expect(/\$\d{1,3},\d{3}/.test(visibleText(body(r.html))), "full-precision money on the summary").toBe(false);
    }
    const r = render(load("board.dtc"));
    expect(visibleText(body(r.html)).includes("$412.9K")).toBe(true);
    expect(visibleText(body(r.html)).includes("4.28x")).toBe(true);
  });

  test("the dashboard and the trend pack keep full precision", () => {
    for (const n of ["trend.dtc"]) {
      const d = load(n);
      const r = render(d);
      const t = visibleText(mainBody(r.html));
      expect(/\$\d{1,3}(?:,\d{3})+\.\d{2}/.test(t), n).toBe(true);
      expect(/\$\d+(?:\.\d)?K\b/.test(t), n).toBe(false);
    }
  });

  test("no footnote markers on the summary, one quiet sourcing line under the header", () => {
    for (const n of boards) {
      const r = render(load(n));
      expect(body(r.html).includes('class="fn"')).toBe(false);
      expect(body(r.html).includes('<p class="src">')).toBe(false);
      expect(body(r.html).indexOf("Every figure is sourced in the appendix.")).toBeGreaterThan(body(r.html).indexOf("</header>"));
      expect(r.md.slice(0, r.md.indexOf("## Appendix")).match(/\[\d+\]/)).toBeNull();
    }
  });

  test("a neutral arrow before each change on a tile, never colour", () => {
    const r = render(load("board.b2b-no-payback"));
    const b = body(r.html);
    expect(b.includes('<span class="dir">▲</span> <span class="fig">+40.2%</span>')).toBe(true);
    expect(b.includes('<span class="dir">▼</span> <span class="fig">-13.2%</span>')).toBe(true);
    expect(/\.dir\{[^}]*color:var\(--muted\)/.test(r.html)).toBe(true);
    expect(r.md.includes("▲ +40.2% vs Q3 2025; ▼ -13.2% vs Q2 2026")).toBe(true);
  });

  test("the headline is not repeated under What went well", () => {
    for (const n of boards) {
      const d = load(n);
      const head = new Set([...String(d.meta.headline).matchAll(/\{F:([^}]+)\}/g)].map((m) => m[1]));
      for (const w of d.wins as string[]) for (const m of w.matchAll(/\{F:([^}]+)\}/g)) expect(head.has(m[1]), `${n}: ${w}`).toBe(false);
    }
  });

  test("a fractional count reads 'about N' on the summary; the explainer is in the appendix, not under Still unknown", () => {
    const r = render(load("board.b2b-no-payback"));
    expect(visibleText(body(r.html)).includes("about 38")).toBe(true);
    expect(/fractional/i.test(body(r.html))).toBe(false);
    expect(/Channels share credit for each conversion, so counts can be fractional/.test(decode(r.html.slice(r.html.indexOf('<section class="appendix">'))))).toBe(true);
    expect(figureList(r.md).find((x) => x.compact === "about 38")?.full).toBe("38.4");
  });

  test("the footer is worded for an outside reader, then the full warranty", () => {
    for (const n of boards) {
      const r = render(load(n));
      expect(decode(r.html).includes("<footer class=\"board-foot\"><p>Prepared from Attribution data read on 2026-10-08 (no new data pulled).</p><p>" + WARRANTY_HTML + "</p></footer>")).toBe(true);
    }
  });
});

describe("Refusals: a data file not fit to render writes nothing", () => {
  const base = () => load("board.dtc");
  const refuses = (d: Data, re: RegExp, out?: string) => {
    const r = render(d, out);
    expect(r.code).toBe(2);
    expect(re.test(r.stderr), r.stderr).toBe(true);
    expect(r.html).toBe("");
  };
  test("a figure with no listed source", () => { const d = base(); d.figures.rev.source = "R9"; refuses(d, /figure rev: its source R9 is not a listed/); });
  test("a display that doesn't match its value", () => { const d = base(); d.figures.rev.display = "$412,880.00"; refuses(d, /figure rev: shows \$412,880\.00 but its value is/); });
  test("a number typed into text", () => { const d = base(); d.wins[0] = "Revenue rose 17% this quarter."; refuses(d, /wins: a number typed into text must be a figure/); });
  test("the warranty changed", () => { const d = base(); d.warranty = d.warranty.replace("not ", ""); refuses(d, /the warranty text is not the canonical boundary/); });
  test("more than three wins on a board", () => { const d = base(); d.wins.push("Another win.", "And another.");  refuses(d, /board: at most 3 wins/); });
  test("a win that repeats the headline", () => { const d = base(); d.wins.push("Revenue reached {F:rev} in Q3 2026."); refuses(d, /a win repeats the headline's figure rev/); });
  test("the fractional-count line under Still unknown", () => { const d = load("board.b2b-no-payback"); d.unknowns.push("Deal counts can be fractional."); refuses(d, /fractional-count line belongs in chat and the appendix/); });
  test("a board figure without a label", () => { const d = base(); delete d.figures.rev.label; refuses(d, /figure rev: a board figure needs a label/); });
  test("a board footer label in chat wording", () => { const d = base(); d.meta.label = "Analysis: recap for leadership (no new data pulled)"; refuses(d, /the footer label reads "Prepared from Attribution data read on/); });
  test("no wins at all is allowed (the section is dropped)", () => {
    const d = base(); d.wins = [];
    delete d.figures.meta_rev;
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.html.includes("What went well")).toBe(false);
  });
  test("a display may be the renderer's compact form of its value", () => { const d = base(); d.figures.rev.display = "$412.9K"; expect(render(d).code).toBe(0); });
  test("no ask on a board", () => { const d = base(); d.ask = ""; refuses(d, /board: exactly one ask/); });
  test("a read no figure uses", () => { const d = base(); d.reads.push({ key: "R5", what: "x", call: "get_dashboard_report · x" }); refuses(d, /R5: listed but no figure on the page uses it/); });
  test("keys with a gap", () => { const d = base(); d.calcs[1].key = "D7"; refuses(d, /calcs: keys must run D1, D2/); });
  test("an output path outside exports/", () => { refuses(base(), /pages go under exports\/ in this folder/, "../elsewhere/page"); });
  test("dates, years, quarters and quoted names are allowed in text", () => {
    const d = base();
    d.wins[1] = "\"Search - Brand 05\" held steady from Jul 1 to Sep 30, 2026 (Q3).";
    expect(render(d).code).toBe(0);
  });
});

const DISCLOSE = "I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no.";
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const NO_TOOLS_LINE = "This connection to Attribution does not have the page tools; your Attribution admin can widen its access, then ask me to make the page again.";

describe("The recap's board page and the trend pack", () => {
  const R = flat(withTopics(readFileSync(path.join(REPO_ROOT, skillPath("recap")), "utf8"), skillPath("recap")));
  const README = flat(readFileSync(path.join(REPO_ROOT, docPath("visual-exports")), "utf8"));
  const G = readFileSync(path.join(REPO_ROOT, golden("recap", "recap.board-page.md")), "utf8");

  test("the recap: what feeds each tile and chart, a missing lens named, the shape, the trend pack ask, the write", () => {
    expect(/## The board page /.test(R)).toBe(true);
    expect(/A missing lens is named, never drawn empty/.test(R)).toBe(true);
    expect(/Payback by spend month needs a report setting that follows each month's spend forward/.test(R)).toBe(true);
    expect(/Wins first, other than the headline's result \(up to three, or none\)/.test(R) && /Exactly one ask/.test(R) && /"Prepared from Attribution data read on <date> \(no new data pulled\)\."\) with the full warranty beneath it/.test(R)).toBe(true);
    expect(/I can add a six-month trend against the same months last year\. It takes six more reads\. Want it\?/.test(R)).toBe(true);
    expect(/This is the one exception to "no new data pulled"( \(SPEC §18\.3\))?; the footer label then names it/.test(R)).toBe(true);
    expect(/the comparison Summary's served change, or a code-tool calculation listed in the appendix; never typed/.test(R)).toBe(true);
  });

  test("the renderer's README says why it is code, and that the plugin ships none; the recap makes the opt-in trend pack the one exception to no new data", () => {
    expect(/It is code, never the model, because chart geometry is numbers/.test(README) && /a bar the model drew by hand would be a number the model invented/.test(README)).toBe(true);
    expect(/It runs on Attribution's side, behind the Attribution MCP: the plugin ships no code, and the brain runs no script for a page, a window or a status word/.test(README)).toBe(true);
    // In chat the page comes first and the offer follows it; in a folder it is asked before building.
    expect(/The trend pack \(opt-in\)\. In Claude chat the page comes first/.test(R) && /In a folder it is asked once before building/.test(R) && /no new data pulled beyond a six-month trend, six reads run on request/.test(R)).toBe(true);
  });

  test("the README: the four tools, the page with no check call before it, and the line when a tool is missing", () => {
    const raw = readFileSync(path.join(REPO_ROOT, docPath("visual-exports")), "utf8");
    for (const row of ["| the window mode | `get_brain_windows` |", "| the status mode | `get_brain_status_words` |", "| the check mode | `check_brain_page` |", "| the page | `render_brain_page` |"])
      expect(raw.includes(row), row).toBe(true);
    expect(/The page\. Call renderbrainpage with the data and the page's name/.test(README) && /It checks the data first and refuses what breaks a rule \(When the renderer refuses, below\), so no check call comes before it/.test(README)).toBe(true);
    expect(/checkbrainpage runs the same checks and draws nothing: call it only when the twin's text is wanted and no page is to be shown/.test(README)).toBe(true);
    expect(/Where the app has that view, the page carries a button to show it full screen/.test(README) && /never stand in for the renderer, and never fail silently/.test(README)).toBe(true);
    // No file of a page reaches the customer for now: no download, no print, no PDF.
    expect(/the customer gets no file of it, so it cannot be downloaded, printed or saved as a PDF/.test(README)).toBe(true);
    expect(/download buttons|buttons to download/.test(README)).toBe(false);
    expect(README.includes(NO_TOOLS_LINE)).toBe(true);
    // No install step survives: nothing runs on the customer's side.
    expect(/xcode-select|install Python|python3/.test(README)).toBe(false);
  });

  test("golden: the trend pack asked once, the page shown and no file of it named, no preview and no gate line, then the no-tools ending", () => {
    expect(G.includes("Here's the board page.\n")).toBe(true);
    expect(/acme-board-2026-10-08[a-z]\.(?:html|md|pdf)/.test(G), "a page is shown, never handed over").toBe(false);
    expect(G.includes("## At a glance")).toBe(false); // the page is shown, never retold in chat
    expect((G.match(/It takes six more reads\. Want it\?/g) ?? []).length).toBe(1);
    // The brain writes no file for the page: no preview, no working copy, no yes.
    const before = G.slice(0, G.indexOf("## Ending 2"));
    expect(/exports\/|working copy|Nothing is written until you say yes|If you say yes/.test(before)).toBe(false);
    // The gate line stays only where it is still true: the recap's text file, offered when the page tools are missing.
    const ending2 = G.slice(G.indexOf("## Ending 2"));
    expect(/## Ending 2 - the connection has no page tools/.test(G) && ending2.includes(NO_TOOLS_LINE)).toBe(true);
    expect(ending2.includes("`exports/recaps/acme-recap-2026-10-08a.md`") && ending2.includes("Nothing is written until you say yes.")).toBe(true);
    expect(/acme-board-2026-10-08a/.test(ending2), "no page is claimed where none was drawn").toBe(false);
    expect(/xcode-select|python/i.test(G)).toBe(false);
  });
});

describe("The dashboard skill", () => {
  const D = flat(withTopics(readFileSync(path.join(REPO_ROOT, skillPath("dashboard")), "utf8"), skillPath("dashboard")));
  const G = readFileSync(path.join(REPO_ROOT, golden("dashboard", "dashboard.dtc.md")), "utf8");

  test("a runnable shared skill: the operator board; no tracking-health or dated-plan panel", () => {
    expect(/runnable shared skill, brain-agnostic by design/i.test(D)).toBe(true);
    expect(/radio buttons|sorts? by spend/.test(D)).toBe(false); // static, nothing that looks clickable
    expect(/Two panels are not on it: tracking health stays in the briefing and orientation, and the plan's dated items stay in the check-in and the recap; the page draws neither\./.test(D)).toBe(true);
    expect(/every re-check: date/.test(D) || /the chart's note says fixing tracking/.test(D)).toBe(false);
    expect(/trend pack/i.test(D)).toBe(false); // the six calendar-month charts are the dashboard's own reads
    expect(D.includes("working copy in exports/.preview")).toBe(false); // no preview file, so no disclosure line
    const snap = readFileSync(path.join(SNAP, "dashboard.dtc.md"), "utf8");
    expect(/Tracking health|Dated items/.test(snap)).toBe(false);
  });

  test("golden: the page is the renderer's drawing, shown and never retold; no file of it is named; no path, no gate line", () => {
    expect(/verbatim, never retyped, never a text description of it/.test(D)).toBe(true);
    expect(G.includes("Here's your dashboard for Sep 2 to Oct 1, 2026. It shows the account against")).toBe(true);
    expect(/acme-dashboard-2026-10-08[a-z]\.(?:html|md|pdf)/.test(G), "a page is shown, never handed over").toBe(false);
    expect(G.includes("## At a glance")).toBe(false); // no markdown retelling of the page in chat
    expect(/exports\/|working copy|Nothing is written until you say yes|If you say yes/.test(G)).toBe(false);
    // Where the app shows no inline page: the one line and nothing else.
    const none = G.slice(G.indexOf("## Where the app shows no inline page"), G.indexOf("## In Claude chat, rebuilt the same day"));
    expect(none.includes("This app does not show pages; ask in Claude on the web or in the desktop app and I will build it from the same reads.")).toBe(true);
    expect(/acme-dashboard|Audit:/.test(none)).toBe(false);
  });
});

// No files before the yes, then the board page's polish: the one preview file, wins on page 1, shares and signs.
import { readdirSync, statSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { docPath, golden, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

function tree(root: string, rel = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const n of readdirSync(path.join(root, rel))) {
    const r = rel ? `${rel}/${n}` : n;
    const full = path.join(root, r);
    if (statSync(full).isDirectory()) { out[`${r}/`] = "dir"; Object.assign(out, tree(root, r)); }
    else out[r] = createHash("sha256").update(readFileSync(full)).digest("hex");
  }
  return out;
}
function check(data: Data, cwd?: string) {
  const dir = cwd ?? mkdtempSync(path.join(tmpdir(), "check-"));
  const r = spawnSync("python3", [path.join(dir, RENDER_PATH), "-", "--check"], { cwd: dir, input: JSON.stringify(data), encoding: "utf8" });
  return { code: r.status ?? -1, out: r.stdout, err: r.stderr, dir };
}
function folder(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "folder-"));
  mkdirSync(path.join(dir, path.dirname(RENDER_PATH)), { recursive: true });
  copyFileSync(RENDER, path.join(dir, RENDER_PATH));
  writeFileSync(path.join(dir, "README.md"), "a customer folder\n");
  return dir;
}

describe("No files before the yes: the check mode reads standard input and writes nothing", () => {
  test("a dry run leaves the folder byte-identical (no data file, no page, no cache folder) and prints the preview", () => {
    for (const n of ALL) {
      const dir = folder();
      const before = tree(dir);
      const r = check(load(n), dir);
      expect(r.code, r.err).toBe(0);
      expect(tree(dir)).toEqual(before);
      expect(r.out.includes(readFileSync(path.join(SNAP, `${n}.md`), "utf8")), n).toBe(true);
    }
  });

  test("a refused dry run writes nothing either", () => {
    const dir = folder();
    const before = tree(dir);
    const d = load("board.dtc"); d.figures.rev.source = "R9";
    expect(check(d, dir).code).toBe(2);
    expect(tree(dir)).toEqual(before);
  });

  test("pages are written only from a data file under exports/, never straight from standard input", () => {
    const dir = folder();
    const r = spawnSync("python3", [RENDER_PATH, "-", "--out", "exports/pages/p"], { cwd: dir, input: JSON.stringify(load("board.dtc")), encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(existsSync(path.join(dir, "exports"))).toBe(false);
  });

  test("the recap, the dashboard and the README: no draft files, no scratch folders, no helper scripts, never imported", () => {
    for (const f of [skillPath("recap"), skillPath("dashboard"), docPath("visual-exports")]) {
      const t = flat(withTopics(readFileSync(path.join(REPO_ROOT, f), "utf8"), f));
      expect(/no draft files, no scratch folders, no helper scripts, in the customer's folder or anywhere else \(no \/tmp, no temp directories\)/i.test(t), f).toBe(true);
      expect(/the renderer is reached only through its tools/i.test(t), f).toBe(true);
    }
    expect(/It goes in the tool call and is never written to a file/.test(flat(readFileSync(path.join(REPO_ROOT, docPath("visual-exports")), "utf8")))).toBe(true);
  });

});

describe("The board page", () => {
  const long = () => {
    const d = load("board.dtc");
    d.unknowns = [...d.unknowns, "Payback on the newest spend month is too young to judge.", "Some orders reach the store with no visit recorded.", "Shared credit shows which channels touched an order, not what caused it."];
    d.actions = [...d.actions, { ...d.actions[0], problem: d.actions[1].problem }, { ...d.actions[1], problem: d.actions[0].problem }];
    return d;
  };

  test("one page guaranteed: an overfull summary keeps the headline, tiles, first two charts, top three actions and the ask; the rest moves to More detail, said in one line", () => {
    const d = long();
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const board = r.html.slice(r.html.indexOf('<section class="board">'), r.html.indexOf('<section class="more">'));
    expect(r.html.includes('<section class="more"><h2 class="more-h">More detail</h2>')).toBe(true);
    expect((board.match(/<figure class="chart/g) ?? []).length).toBeLessThanOrEqual(2);
    expect((board.match(/<span class="prob">/g) ?? []).length).toBeLessThanOrEqual(3);
    expect(board.includes("The one ask") && board.includes("So the summary fits one page, more detail follows it on the next page.")).toBe(true);
    expect(board.includes("Still unknown")).toBe(false);
    expect(r.md.includes("## More detail")).toBe(true);
    for (const n of ["board.dtc", "board.b2b-no-payback"]) expect(render(load(n)).html.includes('class="more"'), n).toBe(false);
  });

  test("a summary that can't fit even with the detail moved is refused with what to shorten", () => {
    const d = load("board.dtc");
    d.meta.headline = Array(90).fill("Revenue grew in Q3 2026 while spend stayed close to plan.").join(" ") + " {F:rev} {F:rev_vs_ly}";
    expect(render(d).stderr).toMatch(/too much text for one printed page/);
  });

  test("chart labels never clip: full month names shorten, the label column fits the longest label", () => {
    const d = load("board.dtc");
    d.charts[0].bars = d.charts[0].bars.map((b: any, i: number) => ({ ...b, label: ["September 2026", "August 2026", "September 2025"][i] }));
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const labs = [...r.html.matchAll(/<text x="([\d.]+)" y="[\d.]+" text-anchor="end" class="lab">([^<]+)<\/text>/g)];
    expect(labs.map((m) => m[2]).slice(0, 3)).toEqual(["Sep 2026", "Aug 2026", "Sep 2025"]);
    for (const m of labs) expect(Number(m[1])).toBeGreaterThanOrEqual(m[2].length * 12.5 * 0.55);
  });

  test("the trend's end labels are pushed apart when the last points are close", () => {
    const d = load("trend.dtc");
    const last = d.trend.points[d.trend.points.length - 1];
    d.figures[last.last] = { ...d.figures[last.this], source: d.figures[last.last].source };
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const y = (name: string) => Number(r.html.match(new RegExp(`y="([\\d.]+)" class="lab sm(?: now)?">${name}<`))![1]);
    expect(Math.abs(y("This year") - y("Last year"))).toBeGreaterThanOrEqual(14);
  });

  test("split: each part its own shade with a matching legend key; a thin part gets its name and value outside the bar", () => {
    const d = load("board.b2b-no-payback");
    const split = d.charts.find((c: any) => c.kind === "split");
    d.figures.paid = { ...d.figures.paid, display: "$7,500.00", value: 7500 };
    d.calcs[3].inputs = "total and paid"; // the fixture's calc text names old values; the page doesn't show it
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.html.includes('class="seg0"') && r.html.includes('class="seg1"')).toBe(true);
    expect(r.html.includes("key key-seg0") && r.html.includes("key key-seg1")).toBe(true);
    expect(new RegExp(`class="lab sm">${split.parts[0].label} \\$7\\.5K<`).test(r.html)).toBe(true);
  });

  test("no guesses and no chat wording on the page; the dashboard keeps its operator wording", () => {
    const d = load("board.dtc");
    d.unknowns.push("The jump most likely means tracking started in July 2025.");
    expect(render(d).stderr).toMatch(/"most likely" is a guess/);
    const e = load("board.dtc"); e.meta.audience = "for your boss";
    expect(render(e).stderr).toMatch(/"your boss" is chat wording/);
    const f = load("board.dtc"); f.meta.label = "Prepared from Attribution data read on 2026-10-08 (six reads run on your yes).";
    expect(render(f).stderr).toMatch(/"(on )?your yes" is chat wording/);
    expect(render(load("dashboard.dtc")).code).toBe(0);
  });

  test("a read's channel scope is in the appendix call text, HTML and markdown", () => {
    const d = load("board.dtc");
    d.reads[0].scope = "rows scoped to Direct Traffic (1234), totals all channels";
    const r = render(d);
    expect(decode(r.html).includes(`${d.reads[0].call} · rows scoped to Direct Traffic (1234), totals all channels`)).toBe(true);
    expect(r.md.includes("rows scoped to Direct Traffic (1234), totals all channels")).toBe(true);
  });

  test("the recap: the session's reads only, a missing tile named, the trend offer after the page in chat and before building in a folder", () => {
    const R = flat(withTopics(readFileSync(path.join(REPO_ROOT, skillPath("recap")), "utf8"), skillPath("recap")));
    expect(/It uses this session's reads only\. The one way a new read happens is the trend pack/.test(R)).toBe(true);
    expect(/shown in the reply that asks for it, and the offer follows it, once/.test(R)).toBe(true);
    expect(/the tile is left out and Still unknown says why/.test(R)).toBe(true);
    expect(/asked once before building \(never after the page\)/.test(R)).toBe(true);
    expect(/Never for the board page/.test(R)).toBe(true);
  });
});

describe("The one preview file: check, finalize, discard (rule 11 amended in place)", () => {
  const prep = (n = "board.dtc") => {
    const dir = folder();
    mkdirSync(path.join(dir, "exports", ".preview"), { recursive: true });
    writeFileSync(path.join(dir, "exports", ".preview", "board.json"), readFileSync(path.join(FX, `${n}.json`), "utf8"));
    return dir;
  };
  const run = (dir: string, ...args: string[]) => spawnSync("python3", [RENDER_PATH, ...args], { cwd: dir, encoding: "utf8" });

  test("check on the preview file writes nothing and prints the renderer's markdown, the preview shown verbatim", () => {
    const dir = prep();
    const before = tree(dir);
    const r = run(dir, "exports/.preview/board.json", "--check");
    expect(r.status, r.stderr).toBe(0);
    expect(tree(dir)).toEqual(before);
    expect(r.stdout.includes(readFileSync(path.join(SNAP, "board.dtc.md"), "utf8"))).toBe(true);
  });

  test("finalize writes the pages from that same file, matching the preview, and leaves no preview file", () => {
    const dir = prep();
    const preview = run(dir, "exports/.preview/board.json", "--check").stdout;
    const data = readFileSync(path.join(dir, "exports/.preview/board.json"), "utf8");
    const r = run(dir, "exports/.preview/board.json", "--finalize", "exports/recaps/board");
    expect(r.status, r.stderr).toBe(0);
    expect(preview.includes(readFileSync(path.join(dir, "exports/recaps/board.md"), "utf8"))).toBe(true);
    expect(readFileSync(path.join(dir, "exports/recaps/board.json"), "utf8")).toBe(data);
    expect(existsSync(path.join(dir, "exports/recaps/board.html"))).toBe(true);
    expect(existsSync(path.join(dir, "exports/.preview"))).toBe(false);
  });

  test("discard removes the preview file and nothing else; a refused preview can still be discarded", () => {
    const dir = prep();
    const d = JSON.parse(readFileSync(path.join(dir, "exports/.preview/board.json"), "utf8"));
    d.figures.rev.source = "R9";
    writeFileSync(path.join(dir, "exports/.preview/board.json"), JSON.stringify(d));
    const before = tree(dir);
    expect(run(dir, "exports/.preview/board.json", "--check").status).toBe(2);
    const r = run(dir, "exports/.preview/board.json", "--discard");
    expect(r.status, r.stderr).toBe(0);
    const after = tree(dir);
    expect(Object.keys(after).filter((k) => k.startsWith("exports"))).toEqual([]); // the emptied exports/ goes too
    for (const k of Object.keys(before).filter((k) => !k.startsWith("exports"))) expect(after[k]).toBe(before[k]);
  });

  test("finalize and discard take only a file in exports/.preview/; pages never go into exports/.preview/", () => {
    const dir = prep();
    writeFileSync(path.join(dir, "notes.json"), "{}");
    expect(run(dir, "notes.json", "--discard").status).toBe(2);
    expect(existsSync(path.join(dir, "notes.json"))).toBe(true);
    expect(run(dir, "README.md", "--discard").status).toBe(2);
    expect(run(dir, "exports/.preview/board.json", "--finalize", "exports/.preview/board").status).toBe(2);
    expect(existsSync(path.join(dir, "exports/.preview/board.json"))).toBe(true);
  });

  test("no preview file any more: the page data goes in the call; the recap, dashboard and README keep the verbatim page", () => {
    const V = flat(readFileSync(path.join(REPO_ROOT, docPath("visual-exports")), "utf8"));
    expect(/exports\/\.preview|--finalize|--discard|before the yes/.test(V)).toBe(false);
    expect(/The brain writes no file for a page, so the ask-then-write rule has nothing to guard/.test(V)).toBe(true);
    for (const f of [skillPath("recap"), skillPath("dashboard"), docPath("visual-exports")]) {
      const t = flat(withTopics(readFileSync(path.join(REPO_ROOT, f), "utf8"), f));
      expect(t.includes(DISCLOSE), f).toBe(false);
      expect(/verbatim, never retyped/.test(t), f).toBe(true);
    }
    // Nothing is left for orientation to find or discard at session start.
    const O = flat(withTopics(readFileSync(path.join(REPO_ROOT, skillPath("orientation")), "utf8"), skillPath("orientation")));
    expect(/exports\/\.preview|stale page preview/.test(O)).toBe(false);
  });
});

describe("Wins stay on page 1; no double negatives", () => {
  test("an overfull board keeps what went well on the summary; the kept set is headline, tiles, wins, two charts, three actions, the ask", () => {
    const d = load("board.dtc");
    d.unknowns = [...d.unknowns, "Payback on the newest spend month is too young to judge.", "Some orders reach the store with no visit recorded.", "Shared credit shows which channels touched an order, not what caused it."];
    d.actions = [...d.actions, { ...d.actions[0], problem: d.actions[1].problem }, { ...d.actions[1], problem: d.actions[0].problem }];
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const board = r.html.slice(r.html.indexOf('<section class="board">'), r.html.indexOf('<section class="more">'));
    const more = r.html.slice(r.html.indexOf('<section class="more">'), r.html.indexOf('<section class="appendix">'));
    expect(board.includes("What went well")).toBe(true);
    expect(more.includes("What went well")).toBe(false);
    const order = ["headline", "tiles", "What went well", "The one ask"].map((k) => board.indexOf(k));
    expect(order.every((x) => x > -1)).toBe(true);
  });

  test('a loss word before a negative figure is refused; {F:id:abs} reads "lost $266"', () => {
    const d = load("board.dtc");
    d.figures.loss = { label: "Profit (loss), a campaign, Q3 2026", display: "-$265.76", value: -265.76, unit: "USD", period: "Q3 2026", source: "R1" };
    d.unknowns.push("A campaign lost {F:loss} in Q3 2026.");
    expect(render(d).stderr).toMatch(/a double negative \(\{F:loss\} shows a minus sign in prose\)/);
    d.unknowns[d.unknowns.length - 1] = "A campaign lost {F:loss:abs} in Q3 2026.";
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(visibleText(r.html).replace(/\s+/g, " ").includes("A campaign lost $266 in Q3 2026.")).toBe(true);
    expect(r.md.includes("A campaign lost $266 in Q3 2026.")).toBe(true);
  });
});

describe("No unkeyed shares; signs in prose; a fuller page 1; discard tidies exports/", () => {
  test("the briefing's checklist requires a key on every share", () => {
    const B = flat(withTopics(readFileSync(path.join(REPO_ROOT, skillPath("briefing")), "utf8"), skillPath("briefing")));
    expect(/Every share has a key/.test(B) && /a value the code tool printed this session/.test(B) && /Never divide in your head/.test(B)).toBe(true);
  });

  const withFigs = (text: string) => {
    const d = load("board.dtc");
    d.figures.loss = { label: "Profit (loss), a campaign, Q3 2026", display: "-$398.54", value: -398.54, unit: "USD", period: "Q3 2026", source: "R1" };
    d.figures.gain = { label: "Revenue change on Q2 2026", display: "+$75,100.00", value: 75100, unit: "USD", period: "Q3 2026", source: "R1" };
    d.figures.gain2 = { label: "Revenue change on Q3 2025", display: "+$98,300.00", value: 98300, unit: "USD", period: "Q3 2026", source: "R1" };
    d.unknowns.push(text);
    return d;
  };
  const ok = (text: string) => {
    const d = withFigs(text);
    d.unknowns.push("Also {F:gain} and {F:gain2}, with a loss of {F:loss:abs}."); // every listed figure is shown
    return render(d);
  };

  test('a negative figure in prose is its size after a loss word: "made -$399, a loss" is refused, "a loss of $399" reads', () => {
    expect(ok("A campaign made {F:loss} in Q3 2026, a loss.").stderr).toMatch(/a double negative \(\{F:loss\} shows a minus sign in prose\)/);
    expect(ok("A campaign made {F:loss:abs} in Q3 2026.").stderr).toMatch(/\{F:loss:abs\} is a loss shown as a positive amount/);
    const r = ok("A campaign ran at a loss of {F:loss:abs} in Q3 2026.");
    expect(r.code, r.stderr).toBe(0);
    expect(r.md.includes("A campaign ran at a loss of $399 in Q3 2026.")).toBe(true);
    expect(/(?:lost|loss of|made)\s+-\$/.test(r.md)).toBe(false);
  });

  test('a figure after a direction word shows unsigned: "up +$75.1K" is refused, "up $75.1K" reads', () => {
    expect(ok("Revenue was up {F:gain} on Q2 2026.").stderr).toMatch(/\{F:gain\} shows its sign after a direction word/);
    expect(ok("Revenue was up {F:gain:abs} on Q2 2026 and {F:gain2} on Q3 2025.").stderr).toMatch(/\{F:gain2\} shows its sign after a direction word/);
    const r = ok("Revenue was up {F:gain:abs} on Q2 2026 and {F:gain2:abs} on Q3 2025.");
    expect(r.code, r.stderr).toBe(0);
    expect(r.md.includes("Revenue was up $75.1K on Q2 2026 and $98.3K on Q3 2025.")).toBe(true);
    expect(/\b(?:up|down|rose|fell)\s+[+-]\$/.test(r.md)).toBe(false);
  });

  test("the one-page estimate is in Letter's column (the binding page) with one line of headroom", () => {
    const src = readFileSync(RENDER, "utf8");
    expect(/^PAGE_W, PAGE_H = 710\.0, 935\.0\b/m.test(src)).toBe(true);
    // Each chart's height comes from its own drawing, not an approximation by kind.
    expect(/def _chart_h[\s\S]*?SVG\[c\["kind"\]\]\(d, notes, c, FULL if wide else HALF\)/.test(src)).toBe(true);
  });

  test("discard removes an exports/ folder the preview left empty, and keeps one with other files", () => {
    const dir = folder();
    mkdirSync(path.join(dir, "exports", ".preview"), { recursive: true });
    writeFileSync(path.join(dir, "exports", ".preview", "board.json"), readFileSync(path.join(FX, "board.dtc.json"), "utf8"));
    const before = tree(dir);
    expect(spawnSync("python3", [RENDER_PATH, "exports/.preview/board.json", "--discard"], { cwd: dir, encoding: "utf8" }).status).toBe(0);
    expect(existsSync(path.join(dir, "exports"))).toBe(false);
    for (const k of Object.keys(before).filter((k) => !k.startsWith("exports"))) expect(tree(dir)[k]).toBe(before[k]);
    mkdirSync(path.join(dir, "exports", ".preview"), { recursive: true });
    writeFileSync(path.join(dir, "exports", ".preview", "board.json"), readFileSync(path.join(FX, "board.dtc.json"), "utf8"));
    writeFileSync(path.join(dir, "exports", "recap.md"), "kept");
    expect(spawnSync("python3", [RENDER_PATH, "exports/.preview/board.json", "--discard"], { cwd: dir, encoding: "utf8" }).status).toBe(0);
    expect(existsSync(path.join(dir, "exports", ".preview"))).toBe(false);
    expect(readFileSync(path.join(dir, "exports", "recap.md"), "utf8")).toBe("kept");
  });
});
