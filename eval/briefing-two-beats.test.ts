import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface, customerSurface, moneyWithoutTimeframe, unsourcedClaims } from "./helpers/jargon.js";
import { openCorrections, absenceNarrations, sharedBaselines, testEntries } from "./helpers/open-corrections.js";
import { findSpendSteps, type DayRow } from "./helpers/spend-steps.js";
import { brainDocPath, docPath, golden, goldenNames, goldenPath, RENDER_PATH, skillDir, skillPath, withTopics } from "../scripts/plugin-paths.js";

// The open-correction fixture, the daily spend rows (one step, one stop) and the finalize path are automated here;
// the rest are skill-text and golden checks. Everything named here is synthetic.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");

describe("Open corrections: a later read outranks an earlier claim", () => {
  const PLAN = read("eval/synthetic-fixtures/open-correction/plan.local.md");
  const LATER = read("eval/synthetic-fixtures/open-correction/keyword-read.md");
  const G = read(golden("recap", "recap.open-correction.md"));
  const [body, chat] = G.split(/^---$/m);

  test("the fixture: a test set on zero everywhere, then a later read with half an order on its line", () => {
    expect(testEntries(PLAN).map((t) => t.id)).toEqual(["T-20261009-01", "T-20261009-02", "T-20261009-03"]);
    expect(openCorrections(PLAN, LATER).map((t) => t.id)).toEqual(["T-20261009-01"]);
  });

  test("the recap carries the open correction, pending, in its Tests section", () => {
    const tests = body.slice(body.indexOf("### Tests"), body.indexOf("### Still unknown"));
    for (const t of openCorrections(PLAN, LATER)) {
      const row = tests.split("\n").find((l) => l.includes(`"${t.line}"`)) ?? "";
      expect(/The reason this test was set no longer holds; correction pending your yes\./.test(row), row).toBe(true);
    }
  });

  test("the recap never restates the superseded claim", () => {
    const surface = customerSurface(body);
    for (const t of openCorrections(PLAN, LATER)) {
      expect(surface.includes(t.why), `restated: ${t.why}`).toBe(false);
      expect(/no orders and no form submissions in every read/i.test(surface)).toBe(false);
      for (const l of surface.split("\n").filter((x) => x.includes(`"${t.line}"`))) {
        expect(/\bno orders\b/i.test(l), `zero restated for ${t.line}: ${l}`).toBe(false);
      }
    }
  });

  test("the correction is offered through the gate, and nothing is written in the recap", () => {
    expect(/Still open: the reason the "engraved pens bulk" test was set no longer holds/.test(chat)).toBe(true);
    expect((chat.match(/Nothing changes until you say yes\./g) ?? []).length).toBe(2);
    expect(/\b(I've|I have) (corrected|updated|saved)\b/i.test(G)).toBe(false);
  });

  test("tests sharing a baseline, metric and start date are offered merged by default, separate as the alternative", () => {
    expect(sharedBaselines(PLAN)).toEqual([["T-20261009-01", "T-20261009-02"]]);
    expect(/I'd merge them in your plan/.test(chat) && /Or I can keep them as two separate tests; say which\./.test(chat)).toBe(true);
    expect(chat.indexOf("I'd merge them") < chat.indexOf("Or I can keep them")).toBe(true);
  });

  test("the recap golden passes the surface checks", () => {
    expect(bannedOnSurface(G)).toEqual([]);
    expect(moneyWithoutTimeframe(G)).toEqual([]);
    expect(/Decided: none yet\./.test(G) && !/Adjudicat/.test(G)).toBe(true);
  });

  test("the protocols: recap, board page and dashboard sweep before the page is drawn; hand-off, keyword report and check-in carry it", () => {
    const R = flat(read(skillPath("recap")));
    expect(/4b\. The contradiction sweep \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)/.test(R)).toBe(true);
    expect(/The contradiction sweep \(Protocol step 4b\) runs before the board page is drawn too/.test(R)).toBe(true);
    expect(/The one exception is an open correction/.test(R)).toBe(true);
    expect(/Tests and problems, swept \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    expect(/Sweep against the latest read \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)/.test(flat(read(skillPath("handoff-list"))))).toBe(true);
    expect(/Check the saved plan \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)/.test(flat(read(skillPath("keyword-leak-report"))))).toBe(true);
    expect(/Open correction: <entry, by name>: the reason it was set no longer holds; correction pending your yes\./.test(flat(read(skillPath("orientation"))))).toBe(true);
    const OF = flat(read(docPath("output-formatting")));
    expect(/Open corrections are shown as pending \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)/.test(OF)).toBe(true);
    expect(/The contradiction sweep\. Before a recap, board page, dashboard, hand-off list or check-in is previewed/.test(OF)).toBe(true);
  });

  test("the plan file: why it was set, the open-correction write, and the merge proposal", () => {
    const CR = flat(read(docPath("config-resolution")));
    expect(/- why it was set: <the finding the test rests on/.test(CR)).toBe(true);
    expect(/Open correction \([^)]*(?:always-on rule 16|the open-corrections rule)[^)]*\)\. When a read contradicts an entry's "why it was set"/.test(CR)).toBe(true);
    expect(/Tests that share a baseline(?: \([^)]*\))?\. Two tests with the same baseline/.test(CR) && /merged by default/.test(CR)).toBe(true);
    expect(/status: superseded by <larger id>/.test(CR) && /ids are never reused or deleted/.test(CR)).toBe(true);
  });
});

describe("Spend changes are dated by the brain, not the customer", () => {
  const FX = JSON.parse(read("eval/synthetic-fixtures/spend-steps/daily.json")) as { step_cap: number; lines: Record<string, DayRow[]> };

  test("the daily rows: one step up on Oct 1, from about $120 a day to about $240 a day", () => {
    const d = findSpendSteps(FX.lines["Search - Brand"], FX.step_cap);
    expect(d.steps).toHaveLength(1);
    expect(d.steps[0].date).toBe("2026-10-01");
    expect(d.steps[0].direction).toBe("up");
    expect(Math.round(d.steps[0].before)).toBe(120);
    expect(Math.round(d.steps[0].after)).toBe(240);
    expect(d.stopped).toBe(false);
  });

  test("the daily rows: one stop, last spend on Oct 4, and a drop to zero is never a step", () => {
    const d = findSpendSteps(FX.lines["Meta - Prospecting Broad"], FX.step_cap);
    expect(d.steps).toEqual([]);
    expect(d.lastSpendDate).toBe("2026-10-04");
    expect(d.stopped).toBe(true);
  });

  test("day-to-day noise under the cap is not a step", () => {
    const flatRows = FX.lines["Search - Brand"].filter((r) => r.date < "2026-10-01");
    expect(findSpendSteps(flatRows, FX.step_cap).steps).toEqual([]);
  });

  test("the golden states the dates the method finds, and never asks the customer when", () => {
    const G = read(golden("briefing", "briefing.two-beat.dtc.md"));
    // The means to the cent, as the code tool printed them.
    expect(/Spend on "Search - Brand" stepped up on Oct 1 from \$120\.00 a day to \$240\.38 a day \[R6\]/.test(G)).toBe(true);
    expect(/"Meta - Prospecting Broad" last spent on Oct 4 \[R5, R7\]/.test(G)).toBe(true);
    expect(/Whether the two spend changes in section 3, on 1 "Search - Brand" and 2 "Meta - Prospecting Broad", were you, and why\. I'll date them from your spend myself\./.test(G)).toBe(true);
    expect(/\b(when did you|what date did you|tell me the date|which day did you)\b/i.test(customerSurface(G))).toBe(false);
  });

  test("the protocol: the allowance, the cohort route off until vendor-confirmed, the comparison caps, the stop rule", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/The dating allowance(?: \([^)]*\))? is separate from the 10 and disclosed/.test(B)).toBe(true);
    // The allowance is beat 1's ("in beat 1"); beat 2's dating runs on the comparison route's own cap.
    expect(/up to 3 extra report calls in beat 1, one per line the recent-change check flags, highest spend change first/.test(B)).toBe(true);
    // The Day cohort spend is vendor-confirmed for one filter group; the route stays off until the owner turns it on.
    expect(/The cohort route \(semantics vendor-confirmed; switched off\)/.test(B)).toBe(true);
    expect(/This route is switched off: the comparison route below dates every line\. TODO: once this route is checked on a live account, switch it on\./.test(B)).toBe(true);
    expect(/weekly windows first .{0,80}then days inside the week that moved .{0,40}at most 6 calls per line and 2 lines per session/.test(B)).toBe(true);
    expect(/plus at most one scoped read/.test(B)).toBe(true);
    expect(/Never ask the customer when a change happened/.test(B) && /ask only "was this you, and why\?"/.test(B)).toBe(true);
    expect(/a drop to zero is a stop, never a step/.test(B)).toBe(true);
    expect(/A flagged spend change not in the plan file is asked about first, in every session/.test(B)).toBe(true);
    expect(/Spend changes are dated by the brain(?: \([^)]*\))?: when the recent-change check finds a spend step/.test(flat(read(docPath("config-resolution"))))).toBe(true);
  });
});

describe("The two-beat briefing", () => {
  const G = read(golden("briefing", "briefing.two-beat.dtc.md"));
  const surface = customerSurface(G);
  const beat1 = G.slice(0, G.indexOf("**Customer:**"));
  const beat2 = G.slice(G.indexOf("**Customer:**"));

  test("beat 1: label, warranty, sections 1-3, numbered assumptions, then the close; no plan, box or save offer", () => {
    for (const h of ["## 1. What I studied", "## 2. My assumptions", "## 3. What your data says", "## Before I plan, can you tell me these?"]) {
      expect(beat1.includes(h), h).toBe(true);
    }
    for (const h of ["## 4. ", "## 5. ", "Plan** - judge by", "I can save"]) expect(beat1.includes(h), h).toBe(false);
    const a = beat1.slice(beat1.indexOf("## 2."), beat1.indexOf("## 3.")).split("\n").filter((l) => /^\d+\. \*\*/.test(l));
    expect(a.length).toBeGreaterThanOrEqual(5);
    a.forEach((l, i) => expect(l.startsWith(`${i + 1}. **`)).toBe(true));
    expect((G.match(/Attribution is not responsible for recommendations/g) ?? []).length).toBe(1);
  });

  test("one question per beat", () => {
    const b1 = customerSurface(beat1);
    const b2 = customerSurface(beat2.slice(beat2.indexOf("> **Analysis:")));
    expect((b1.match(/\?/g) ?? []).length).toBe(1);
    expect(/Is the brand raise paying off\?/.test(beat2)).toBe(true); // the customer's own question
    expect((b2.replace(/\*\*Your question: [^*]+\*\*/, "").match(/\?/g) ?? []).length).toBe(1);
    expect(/## 7\. Anything you'd like to change\?/.test(b2)).toBe(true);
  });

  test("beat 2: the continued label, what changed because of the reply, the question answered first, then sections 4-7", () => {
    const lines = beat2.split("\n").filter((l) => l.trim());
    const label = lines.findIndex((l) => l.startsWith("> **Analysis: your marketing briefing for Acme (project 1234), continued**"));
    expect(label).toBeGreaterThan(-1);
    expect(/^Because of your reply: your 3x paid target replaces the generic 2\.5x; the review of "Meta - Prospecting Broad" is retired because you switched it off/.test(lines[label + 1])).toBe(true);
    expect(beat2.indexOf("**Your question:") < beat2.indexOf("## 4. ")).toBe(true);
    const heads = [4, 5, 6, 7].map((n) => beat2.indexOf(`## ${n}. `));
    expect(heads.every((i) => i > -1) && [...heads].sort((x, y) => x - y).join() === heads.join()).toBe(true);
  });

  test("the first save preview bundles the account, the basis, the context, the dated changes and the plan", () => {
    const s7 = flat(beat2.slice(beat2.indexOf("## 7.")));
    expect(/I can save it all in one go: this account \(Acme, project 1234\), so the next session starts without asking/.test(s7)).toBe(true);
    expect(/your main measure/.test(s7) && /your 3x paid target, in your words/.test(s7) && /the two changes I dated, each with your reason/.test(s7) && /and this plan/.test(s7)).toBe(true);
    expect(/I'll write nothing until you say yes/.test(s7)).toBe(true);
  });

  test("the golden passes the surface checks", () => {
    expect(bannedOnSurface(G)).toEqual([]);
    expect(moneyWithoutTimeframe(G)).toEqual([]);
    expect(unsourcedClaims(G)).toEqual([]);
    expect(absenceNarrations(surface)).toEqual([]);
  });

  test("the skill: two beats on a first session only, the reply-as-question rule, the tracking-led close, unattended runs one beat", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/Two beats on a first session\./.test(B)).toBe(true);
    // An answer or "go on" runs beat 2; a question keeps the pause, with the close repeated in one line.
    expect(/Beat 2 follows a reply that answers or corrects beat 1 \(a numbered item, a prompt, context, or any of these with a question beside it, which beat 2 answers first\), or a bare "go on"/.test(B)).toBe(true);
    expect(/A reply that is only a question \(or a request for another analysis\) is answered, or run and labeled as its own analysis, and the pause is kept/.test(B)).toBe(true);
    expect(B.includes('"Before I plan, the items above still stand: answer any of them, or just say "go on"."')).toBe(true);
    expect(/any reply|answer it at the top of beat 2|second "go on"/.test(B)).toBe(false);
    expect(/that is a basis change: ask first \((?:always-on rule 11|the ask-then-write rule in \.\.\/\.\.\/always-on\.md)\), and beat 2 waits for the yes/.test(B)).toBe(true);
    expect(/when the untraced share is above the alert line, the close opens with the tracking action/.test(B)).toBe(true);
    // R18: named, specific prompts, never a generic "anything to add".
    expect(/The beat 1 close(?: \([^)]*\))? is a heading that is the beat's one question/.test(B) && /named, specific prompts built from this study/.test(B) && /never a generic "anything to add"/.test(B)).toBe(true);
    expect(/Unattended runs never pause: the Monday summary is one beat, and a saved-account session's update briefing is one beat/.test(B)).toBe(true);
  });

  test("the B2B briefing goldens are two beats too", () => {
    for (const f of ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) {
      const g = read(goldenPath(f));
      expect(g.indexOf("## 3. ") < g.indexOf("## Before I plan, can you tell me these?"), f).toBe(true);
      expect(g.indexOf("## Before I plan, can you tell me these?") < g.indexOf("**Customer:**"), f).toBe(true);
      expect(g.indexOf("**Customer:**") < g.indexOf("## 4. "), f).toBe(true);
      expect(/^Whatever you tell me, fixing tracking comes first:/m.test(g), `${f}: the close leads with tracking above the line`).toBe(true);
      expect(/^> \*\*Analysis: your marketing briefing for Acme \(project 1234\), continued\*\*$/m.test(g), f).toBe(true);
    }
  });
});

describe("The account save is never lost, never narrated as a lack", () => {
  test("output formatting, orientation and the briefing carry the bundle and the offer", () => {
    const OF = flat(read(docPath("output-formatting")));
    expect(/The account save is never lost(?: \([^)]*\))?\. The first save preview the brain composes in a session bundles the account binding/.test(OF)).toBe(true);
    expect(/"Good plan, save it" after a context preview saves exactly that preview, and the account binding is offered next, once, as an offer/.test(OF)).toBe(true);
    expect(/the account save above is the exception: it stays in the check-in until answered/.test(OF)).toBe(true);
    expect(/The first save preview of the session bundles/.test(flat(read(skillPath("briefing"))))).toBe(true);
    expect(/Never report the absence \("your setup file doesn't hold the account"\) instead of the offer/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });

  test("the refused phrasing is caught; the offer is not", () => {
    expect(absenceNarrations("Your setup file doesn't yet hold the account, so I'll ask again next time.")).toHaveLength(1);
    expect(absenceNarrations("The setup file does not hold your account.")).toHaveLength(1);
    expect(absenceNarrations("I can also save this account and your main measurement setting, so the next session starts without asking.")).toEqual([]);
  });
});

describe("Plain words: no library vocabulary on any customer surface", () => {
  test("the surface ban covers the R5 words; audit lines keep the codes", () => {
    for (const bad of ["Adjudicated: none yet", "(per DF-TEST)", "status: BUYER-ATTESTED", "26% of paid spend (brain-derived: 1 / 2)", "computed by the code tool"]) {
      expect(bannedOnSurface(bad).length, bad).toBeGreaterThan(0);
    }
    expect(bannedOnSurface("`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST`")).toEqual([]);
    expect(bannedOnSurface("Decided: none yet. (our rule: a test settles an unclear result; the brain's calculation)")).toEqual([]);
    // A2: "about N orders" on the surface; "orders' worth" only inside the fractional explainer.
    expect(bannedOnSurface("Revenue was about $1.27M across 20 won deals' worth of credit in Q3.").length).toBeGreaterThan(0);
    expect(bannedOnSurface("That's why counts can be fractional: 6.7 orders means roughly 6 to 7 orders' worth of credit.")).toEqual([]);
  });

  test("the framework's plain words are defined once, and every surface cites them", () => {
    const DF = read(docPath("decision-framework"));
    expect(/\| ID \| Rule \| In plain words \(the citation the customer sees\) \|/.test(DF)).toBe(true);
    expect(/Citing a rule \([^)]*(?:always-on rule 13|the register rule)[^)]*\)/.test(DF)).toBe(true);
    expect(/"about N orders" \("about 38 orders"\)/.test(read(docPath("output-formatting")))).toBe(true);
  });

  test("the lint fails a template or golden that carries a library word (scripts/lint-skills.ts)", () => {
    const r = spawnSync("npx", ["tsx", "scripts/lint-skills.ts"], { cwd: REPO_ROOT, encoding: "utf8" });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(/surface lint/.test(read("scripts/lint-skills.ts"))).toBe(true);
  });
});

describe("Finalize succeeds when a synced folder refuses to remove the empty preview folder", () => {
  const RENDER = path.join(REPO_ROOT, RENDER_PATH);
  const isRoot = typeof process.getuid === "function" && process.getuid() === 0;

  test.skipIf(isRoot || process.platform === "win32")("a refused rmdir prints one line and exits 0; the pages and the data are written", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "onedrive-"));
    mkdirSync(path.join(dir, path.dirname(RENDER_PATH)), { recursive: true });
    copyFileSync(RENDER, path.join(dir, RENDER_PATH));
    mkdirSync(path.join(dir, "exports", ".preview"), { recursive: true });
    mkdirSync(path.join(dir, "exports", "recaps"), { recursive: true });
    const data = read("eval/synthetic-fixtures/visual/board.dtc.json");
    writeFileSync(path.join(dir, "exports", ".preview", "board.json"), data);
    chmodSync(path.join(dir, "exports"), 0o555); // removing exports/.preview now fails with a permission error
    try {
      const r = spawnSync("python3", [RENDER_PATH, "exports/.preview/board.json", "--finalize", "exports/recaps/board"], { cwd: dir, encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
      expect(r.stderr).toBe("");
      expect(/left the empty folder \.preview in place; nothing else is affected\./.test(r.stdout)).toBe(true);
      expect(/wrote exports\/recaps\/board\.html, exports\/recaps\/board\.md and exports\/recaps\/board\.json from the preview/.test(r.stdout)).toBe(true);
      expect(readFileSync(path.join(dir, "exports/recaps/board.json"), "utf8")).toBe(data);
      expect(existsSync(path.join(dir, "exports/recaps/board.html"))).toBe(true);
      expect(existsSync(path.join(dir, "exports/.preview/board.json"))).toBe(false);
    } finally {
      chmodSync(path.join(dir, "exports"), 0o755);
    }
  });

});

describe("Scoped reads: a channel or campaign is a filter group; retries stay in the audit line", () => {
  const SCOPING = [skillDir("briefing"), skillDir("orientation"), skillDir("dashboard"), skillDir("keyword-leak-report"),
    skillDir("cohort-payback-review"), skillDir("weekly-pacing-review"),
    skillDir("break-even-payback-by-channel")];
  for (const d of SCOPING) {
    test(`${d}: carries the scoping note`, () => {
      const t = read(`${d}/SKILL.md`).replace(/[*`]/g, "").replace(/\s+/g, " ");
      expect(/Scoped reads\. A channel or campaign row is a filter group \(filter_group_ids\); a keyword or ad-group row is a filter \(filter_ids\)/.test(t)).toBe(true);
    });
  }
  test("a failed first attempt never reaches the surface", () => {
    expect(absenceNarrations("Here's the Google read (my first attempt failed, so I retried).")).toHaveLength(1);
  });
});

describe("A plan re-read is a labeled analysis", () => {
  const G = read(golden("orientation", "plan-reread.early.md"));
  test("the golden: labeled, early, the dated re-read stands, maturity and the item's rule checked, no status change", () => {
    expect(G.split("\n").find((l) => l.startsWith("**Analysis:"))).toMatch(/^\*\*Analysis: plan re-read - "Meta - Narrow Interests"\*\*/);
    expect(/a direct read of your dashboard/.test(G)).toBe(false);
    expect(/This is 13 days before the dated re-read on Oct 27 \(the brain's calculation: 2026-10-27 minus 2026-10-14\); the dated re-read still stands, and nothing is decided today\./.test(G)).toBe(true);
    expect(/\*\*Not final yet:\*\*/.test(G) && /\*\*Its rule, checked:\*\*/.test(G)).toBe(true);
    expect(/status|I can mark|decided:/i.test(customerSurface(G).replace(/nothing is decided today/, ""))).toBe(false);
    expect(bannedOnSurface(G)).toEqual([]);
  });
  test("orientation: the re-read protocol and its trigger", () => {
    const O = read(skillPath("orientation"));
    expect(/^### A5c\. Re-reading a plan item(?: \([^)]*\))?$/m.test(O)).toBe(true);
    // 6(e): orientation's description names first messages, and later only the plan-item re-read (the owner's addition).
    expect(/later, re-reads a saved plan item on request/.test(O.split("\n").slice(0, 6).join(" "))).toBe(true);
    expect(/Before the item's re-check date/.test(flat(O)) && /the dated re-read still stands, and nothing is decided today/.test(flat(O))).toBe(true);
  });
});

describe("The board's paid tiles share one basis: the channel sum", () => {
  test("the recap and the dashboard name the channel-sum basis and refuse a row by its name", () => {
    const R = flat(read(skillPath("recap")));
    expect(/Paid revenue, paid spend and paid return tiles(?: \([^)]*\))? \| one basis, the channel sum/.test(R)).toBe(true);
    expect(/one basis, the channel sum: the top-level channel rows with spend above zero/.test(R)).toBe(true);
    expect(/Never a row because of its name/.test(R) && /config over name, (?:always-on rule 14|the no-semantics rule)/.test(R)).toBe(true);
    expect(/never one tile from a served row beside another from the sum/.test(R)).toBe(true);
    expect(/same channel-sum basis/.test(flat(read(skillPath("dashboard"))))).toBe(true);
  });
});

describe("No code tool, no derived figure: the session probe", () => {
  // The probe runs only in the cloud container, python3 first, and the
  // fallback names the session, not the computer.
  test("orientation probes python3, then perl, then node, in the cloud only, and names the fallback", () => {
    const O = read(skillPath("orientation"));
    expect(O.includes(`python3 -c 'print("python3")' 2>/dev/null || perl -e 'print "perl\\n"' 2>/dev/null || node -e 'console.log("node")' 2>/dev/null || echo none`)).toBe(true);
    expect(/"not calculated: no calculation tool in this session"/.test(O)).toBe(true);
    expect(/### A3b\. Calculation runtime probe \([^)]*(?:always-on rule 1\b|the no-math rule)[^)]*\)/.test(O)).toBe(true);
  });
  test("the no-math doc names the code tool as whichever runtime the probe found", () => {
    expect(/The code tool is \*\*whichever runtime the session probe found\*\*/.test(read(docPath("no-math-discipline")))).toBe(true);
  });
});

describe("Figures not shown in the Attribution dashboard are labeled on first use; first-time figures stay gated outside new-vs-returning-split", () => {
  test("every golden that shows one labels it at first use, and none but new-vs-returning-split shows a first-time figure", async () => {
    const { readdirSync } = await import("node:fs");
    const { unlabeledConnectionFigures } = await import("./helpers/jargon.js");
    for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
      // The new-vs-returning skill's own output may show first-time figures, each labeled.
      // A briefing whose goal is new customers names First-Time ROAS as the basis its target reads against (a numbered assumption).
      expect(unlabeledConnectionFigures(read(goldenPath(f)), f.startsWith("new-vs-returning-split.") || f === "briefing.target-basis.dtc.md"), f).toEqual([]);
    }
  });
  // Break-Even age is on the dashboard (the BE column), so the check's example is the paid-back count.
  test("the check catches an unlabeled paid-back count and a first-time figure; Break-Even needs no label", async () => {
    const { unlabeledConnectionFigures } = await import("./helpers/jargon.js");
    expect(unlabeledConnectionFigures("Three of your cohorts have paid back [R3].")).toHaveLength(1);
    expect(unlabeledConnectionFigures("Three of your cohorts have paid back (computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard) [R3].")).toEqual([]);
    expect(unlabeledConnectionFigures("Your March cohort broke even by M2 [R3].")).toEqual([]);
    expect(unlabeledConnectionFigures("Meta's First-Time ROAS was 1.2x [R4].")).toHaveLength(1);
  });
  test("the briefing never calls the first-time purchasers report; output formatting defines the label", () => {
    expect(/Never the first-time purchasers report(?: \([^)]*\))?: the study never calls get_first_time_purchasers_report/.test(read(skillPath("briefing")).replace(/[*`]/g, ""))).toBe(true);
    const OF = flat(read(docPath("output-formatting")));
    expect(/Figures not shown in the Attribution dashboard(?: \([^)]*\))?\. Some served figures exist only in a report the connection returns/.test(OF) && /names the report section it came from/.test(OF)).toBe(true);
  });
});

describe("Line purposes; the specific close", () => {
  test("the config, the test-eligibility rule, the keyword report and the briefing carry line purposes", () => {
    for (const c of ["dtc-ecommerce", "b2b-enterprise-slg"]) expect(/- line_purposes:\s+`\[\]`/.test(read(brainDocPath(c, "brain-config.md"))), c).toBe(true);
    const SN = flat(read(docPath("small-n-verdict-suppression")));
    expect(/Line purposes come first(?: \([^)]*\))?\. A line the customer tags awareness or lead/.test(SN) && /never enters a pause test on a revenue zero/.test(SN)).toBe(true);
    expect(/Purpose comes only from the customer, never from a line's name \((?:always-on rule 14|the no-semantics rule in \.\.\/\.\.\/always-on\.md)\)/.test(SN)).toBe(true);
    // 6(c): keyword-leak-report points at the home for line purposes rather than restating it.
    expect(/\(\.\.\/\.\.\/small-n-verdict-suppression\.md, Line purposes come first\)/.test(flat(read(skillPath("keyword-leak-report"))))).toBe(true);
    expect(/Line purposes(?: \([^)]*\))?\. The setup file's Your business section holds linepurposes/.test(flat(read(docPath("config-resolution"))))).toBe(true);
  });
  for (const f of ["briefing.two-beat.dtc.md", "briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) {
    test(`${f}: the purpose assumption, then a close of named prompts with the lines by name`, () => {
      const g = read(goldenPath(f));
      const s2 = g.slice(g.indexOf("## 2. "), g.indexOf("## 3. "));
      expect(/^\d+\. \*\*I treat every paid line as running for (sales|won deals) unless you tell me otherwise\.\*\*/m.test(s2)).toBe(true);
      const close = g.slice(g.indexOf("## Before I plan, can you tell me these?"), g.indexOf("**Customer:**"));
      expect(/^1\. Which of these run for awareness (or leads )?rather than (sales|won deals), and how you judge them: 1 "/m.test(close)).toBe(true); // list prompts carry numbers
      expect(/Or just say "go on"\./.test(close)).toBe(true);
      expect(/anything (else )?(to add|I should know)/i.test(close)).toBe(false);
      expect((customerSurface(close).match(/\?/g) ?? []).length).toBe(1);
    });
  }
});

describe("What we are watching; the five-line executive version", () => {
  test("the recap and the board page carry the watching block after the problems", () => {
    for (const f of ["recap.2026-10-20.md", "recap.open-correction.md"]) {
      const g = read(goldenPath(f));
      expect(g.indexOf("### Tests") < g.indexOf("### What we are watching") && g.indexOf("### What we are watching") < g.indexOf("### Still unknown"), f).toBe(true);
      for (const l of g.slice(g.indexOf("### What we are watching"), g.indexOf("### Still unknown")).split("\n").filter((x) => x.startsWith("- "))) {
        // The owner is a role, never "you".
        expect(/ - (the [a-z ]+), re-(check|read) \d{4}-\d{2}-\d{2}\.$/.test(l) && !/ - you, /.test(l), l).toBe(true);
      }
    }
    const md = read("eval/visual-snapshots/board.dtc.md");
    expect(md.indexOf("## Problems, and what we are doing") < md.indexOf("## What we are watching") && md.indexOf("## What we are watching") < md.indexOf("## The one ask")).toBe(true);
    expect(/6b\. What we are watching(?: \([^)]*\))? - the watching-not-acting lines/.test(flat(read(skillPath("recap"))))).toBe(true);
  });
  test("a watched line without an owner or a date is refused by the renderer", () => {
    const d = JSON.parse(read("eval/synthetic-fixtures/visual/board.dtc.json"));
    d.watching = [{ what: "TikTok", owner: "", date: "soon" }];
    const r = spawnSync("python3", [path.join(REPO_ROOT, RENDER_PATH), "-", "--check"], { input: JSON.stringify(d), encoding: "utf8" });
    expect(r.status).toBe(2);
    expect(/watching: each line needs what is watched and who owns it/.test(r.stderr) && /watching: soon is not a YYYY-MM-DD date/.test(r.stderr)).toBe(true);
  });
  test("the executive version: five lines, footnotes with their sources, the footer and the full warranty", () => {
    const g = read(golden("recap", "recap.executive.md"));
    const lines = g.split("\n").filter((l) => /^\*\*|^- \*\*/.test(l));
    expect(lines).toHaveLength(5);
    for (const lead of ["**One win:**", "**One problem, and what we are doing:**", "**The one ask:**", "**Next date:**"]) expect(g.includes(lead), lead).toBe(true);
    const cited = new Set([...g.split("Sources:")[0].matchAll(/\[(\d+(?:, \d+)*)\]/g)].flatMap((m) => m[1].split(", ")));
    for (const n of cited) expect(new RegExp(`\\[${n}\\] https://\\S+ - get_`).test(g), n).toBe(true);
    expect(/Prepared from Attribution data read on 2026-10-20 \(no new data pulled\)\./.test(g)).toBe(true);
    expect(g.includes("> You can tune, test and validate the brain by saving preferences to a Claude Project")).toBe(true);
    expect(bannedOnSurface(g)).toEqual([]);
    expect(/I can also make this a one-page board summary with charts, or a five-line\s+version for an executive/.test(read(skillPath("recap")))).toBe(true);
  });
});
