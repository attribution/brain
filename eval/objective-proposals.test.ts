import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface, customerSurface, progressLineViolations, workingLineViolations } from "./helpers/jargon.js";
import { readdirSync } from "node:fs";
import { brainDocPath, docPath, goldenNames, goldenPath, PLUGIN_REL, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Judging measures as setups, settling as a read length, the zero rule, forward views, the proposal road, labels,
// a task's Project, surface hygiene and the 1.1.0 migrations. One block per requirement. Everything is synthetic
// (Acme, project 1234, setups 9001 to 9003).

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
const section = (g: string, heading: string) => {
  const a = g.indexOf(heading);
  expect(a, heading).toBeGreaterThan(-1);
  const b = g.indexOf("\n### ", a + heading.length);
  return g.slice(a, b < 0 ? undefined : b);
};

const RENDER = path.join(REPO_ROOT, RENDER_PATH);
type Data = Record<string, any>;
const visual = (n: string): Data => JSON.parse(read(`eval/synthetic-fixtures/visual/${n}.json`));
function render(d: Data, args: string[] = []): { code: number; stderr: string; stdout: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "objective-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", ...(args.length ? args : ["--out", "exports/pages/p"])], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, stdout: r.stdout, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}

/** Every SKILL.md and shared doc's text, as [path, text]. */
function execSkills(): [string, string][] {
  const out: [string, string][] = [];
  const walk = (d: string) => { for (const e of readdirSync(path.join(REPO_ROOT, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (p.endsWith(".md")) out.push([p, read(p)]); } };
  walk(PLUGIN_REL);
  out.push(["docs/forking-a-brain.md", read("docs/forking-a-brain.md")]);
  return out;
}

const KW = JSON.parse(read("eval/synthetic-fixtures/keyword-purpose/keywords.json"));

describe("The judging measure for a purpose-tagged line is a setup, not an event name", () => {
  const SETTINGS = flat(read(docPath("settings")));
  // Every skill that judges a leads-or-awareness line reads its stored setup.
  const JUDGES = [
    skillPath("briefing"),
    skillPath("keyword-leak-report"),
    skillPath("handoff-list"),
    skillPath("dashboard"),
    skillPath("weekly-pacing-review"),
    docPath("small-n-verdict-suppression"),
    docPath("config-resolution"),
  ];

  test("the settings doc stores the measure as a setup: what it counts, the setup's id and its filter", () => {
    expect(/The judging measure is a setup, not an event name\./.test(SETTINGS)).toBe(true);
    expect(SETTINGS.includes('"Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page)"')).toBe(true);
    expect(SETTINGS.includes("never the bare event on the session's view")).toBe(true);
    expect(/leads or awareness lines: <"<line> \(judge on <setup>\)"/.test(SETTINGS)).toBe(true);
    expect(SETTINGS.includes("leads lines: <line> (judge on <setup>)")).toBe(true);
    expect(/(judge on <measure>\)", or none> \(<yours)/.test(SETTINGS)).toBe(false);
  });

  test("only an event named: the brain lists the setups that carry it and asks which", () => {
    expect(SETTINGS.includes("the brain finds the setups whose conversion event is that event")).toBe(true);
    const p1 = part(golden("settings.purpose-setup.md"), 1);
    expect(/Attribution setup 9001\), and every form on the site, newsletter sign-ups included \(Attribution setup 9003\)\. Which one should judge Acme Corporate PMax\?/.test(p1)).toBe(true);
    expect(/Your settings for/.test(p1)).toBe(false);
  });

  test("the read-back carries the setup; no setup carries the event: the caveat in the setting and the admin line", () => {
    const g = golden("settings.purpose-setup.md");
    expect(part(g, 2).includes("- leads or awareness lines: Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page) (yours)")).toBe(true);
    const p3 = part(g, 3);
    expect(p3.includes("Meta - Awareness (judge on every Newsletter Signup on the site; no Attribution setup counts only these sign-ups yet)")).toBe(true);
    expect(p3.includes("Your Attribution admin can create a setup that counts only these sign-ups; when one exists, I'll offer to switch to it.")).toBe(true);
    expect(SETTINGS.includes("When a later read-back finds a setup carrying that event, it offers the switch through the gate")).toBe(true);
    expect(part(g, 4).includes("leads lines: Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page)")).toBe(true);
    for (const n of [2, 3]) expect(bannedOnSurface(part(g, n)), `Part ${n}`).toEqual([]);
  });

  test("every skill that judges such a line reads the stored setup, never the bare event", () => {
    // 6(c): the briefing judges such a line through the ladder (the small-N doc, also in JUDGES), so it names the home.
    for (const f of JUDGES) expect(/stored setup/.test(flat(read(f))) || (f === skillPath("briefing") && /small-n-verdict-suppression\.md, Verdicts vs test-eligibility/.test(flat(read(f)))), f).toBe(true);
    const K = flat(read(skillPath("keyword-leak-report")));
    expect(K.includes("the same read with that event")).toBe(false);
    expect(K.includes("the same read on that rule's stored setup")).toBe(true);
    expect(K.includes("never the rule's event on the session's view")).toBe(true);
    // No skill describes a purpose-line read on the bare event when a setup is stored.
    for (const f of JUDGES) expect(/(?:purpose|leads or awareness|judging rule)[^.]{0,80}\bon the (?:bare|form) event\b(?! with its caveat)(?![^.]{0,40}(?:never|when a setup))/i.test(flat(read(f))), f).toBe(false);
  });

  test("the keyword golden (synthetic fixture): the forms read is on the setup, and the unfiltered counts never keep a keyword off", () => {
    const g = golden("keyword-leak-report.purpose-setup.dtc.md");
    const r2 = g.slice(g.indexOf("- **[R2]"), g.indexOf("- **[R3]"));
    expect(r2.includes('"Acme Corporate Form" (9001)')).toBe(true);
    expect(r2.includes("no event passed")).toBe(true);
    expect(/Form Submitted/.test(r2)).toBe(false);
    const listed = section(g, "### Keywords with no orders");
    const keptOff = listed.slice(listed.indexOf("Kept off by your rule"));
    for (const k of KW.keywords.filter((x: any) => x.corporate)) {
      if (k.forms_on_setup === 0 && k.orders === 0) {
        expect(listed.includes(`"${k.keyword}"`), k.keyword).toBe(true);
        expect(keptOff.includes(`"${k.keyword}"`), `${k.keyword} is never kept off by the unfiltered event's ${k.forms_unfiltered} forms`).toBe(false);
        expect(listed.includes(`${k.forms_unfiltered} forms`)).toBe(false);
      } else {
        expect(keptOff.includes(`"${k.keyword}" (Google Ads, ${k.campaign}) had no orders`), k.keyword).toBe(true);
        expect(keptOff.includes(`${k.forms_on_setup} corporate gift forms [R2]`)).toBe(true);
      }
    }
    expect(bannedOnSurface(g)).toEqual([]);
  });

  test("the older keyword golden's judging rule moved onto a stored setup", () => {
    const g = golden("keyword-leak-report.dtc.md");
    expect(g.includes("Lead Submitted")).toBe(false);
    expect(g.includes('"Acme Corporate Leads" (9002)')).toBe(true);
  });

  test("the page prints the stored setup in a held line's reason; a measure on a line not listed by the setting is refused", () => {
    const d = visual("dashboard.dtc");
    const ch = d.channels.find((c: any) => (c.campaigns || []).some((x: any) => x.spend > 0));
    const line = ch.campaigns.find((x: any) => x.spend > 0).name;
    d.held_for_purpose = [{ channel: ch.name, line, why: "yours", measure: "corporate gift forms, Attribution setup 9001, forms on the corporate gifts page" }];
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    expect(r.md.includes("judged on its own measure, corporate gift forms, Attribution setup 9001, forms on the corporate gifts page, not sales")).toBe(true);
    d.held_for_purpose = [{ channel: ch.name, line, why: "pending", measure: "corporate gift forms" }];
    const bad = render(d);
    expect(bad.code).not.toBe(0);
    expect(bad.stderr).toMatch(/measure is the stored setup of a line the setting lists/);
  });
});

const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function statusOf(html: string, name: string): string {
  const m = html.match(new RegExp(`<div class="gr8 crow" role="row"><span role="cell">${reEsc(name)}</span>(?:<span[^>]*>[^<]*</span>){6}<span role="cell">(?:<span class="tag [^"]+">([^<]+)</span>)?</span></div>`));
  expect(m, `row ${name}`).not.toBeNull();
  return m![1] ?? "";
}
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** The dashboard fixture under the growth goal, the as-of month (October) inside a period, peak or not. */
// The ramp block carries the two served weekly order counts and the latest week's Monday; the word is the renderer's.
const RAMP_WEEK = "2026-09-28"; // the latest complete Monday-to-Sunday week before the fixture's as-of date (Oct 8, 2026)
const WEEK_ORDERS: Record<string, number[] | null> = { held: [40, 42], improved: [40, 60], fell: [40, 20] };
function ramped(opts: { peak?: boolean; goal?: string; week?: string | null; claim?: boolean } = {}): Data {
  const d = visual("dashboard.dtc");
  d.settings.values = { ...(d.settings.values || {}), primary_goal: { value: opts.goal ?? "growth", yours: true } };
  d.months.forEach((m: Data, i: number) => { m.orders = 400 + i * 10; });
  for (const ch of d.channels) for (const c of ch.campaigns ?? []) if (c.spend > 0 && c.prior_orders === undefined) c.prior_orders = c.orders;
  d.settings.objective = { periods: [{ name: "holiday", from: 9, to: 12, ...(opts.peak === false ? {} : { peak: true }) }] };
  const rt = d.channels.find((c: Data) => c.name === "Paid Social").campaigns.find((c: Data) => c.name === "Retargeting");
  if (opts.claim !== false) {
    const w = opts.week === undefined ? "held" : opts.week;
    rt.ramp = w === null ? { orders: null } : { orders: WEEK_ORDERS[w], week: RAMP_WEEK };
  }
  return d;
}

describe("Growth vs settling: settling is a read length, not a hold", () => {
  test("ramped by the customer, above its floor, latest week held: ramping, eligible for one more step", () => {
    const r = render(ramped());
    expect(r.code, r.stderr).toBe(0);
    expect(statusOf(r.html, "Retargeting")).toBe("ramping");
    expect(decode(r.md).includes("Retargeting (Paid Social): ramping, latest week orders 40 to 42 (held, within 10%, generic); eligible for one more step inside the cap")).toBe(true);
  });
  test("latest week fell: ramping, hold", () => {
    const r = render(ramped({ week: "fell" }));
    expect(r.code, r.stderr).toBe(0);
    expect(decode(r.md).includes("Retargeting (Paid Social): ramping, latest week orders 40 to 20 (fell, down more than 10%, generic): hold")).toBe(true);
  });
  test("no weekly read covered it: eligible on its next weekly re-read, never stepped", () => {
    const r = render(ramped({ week: null }));
    expect(decode(r.md).includes("Retargeting (Paid Social): ramping, ramped by you, no weekly read yet: eligible on its next weekly re-read")).toBe(true);
  });
  test("a move the customer has not claimed, off-peak, or another goal: settling stands", () => {
    for (const d of [ramped({ claim: false }), ramped({ peak: false }), ramped({ goal: "efficiency" })]) {
      const r = render(d);
      expect(r.code, r.stderr).toBe(0);
      expect(statusOf(r.html, "Retargeting")).toBe("settling");
      expect(decode(r.md).includes("Retargeting (Paid Social): settling, spend moved +175%")).toBe(true);
    }
  });
  test("under its floor: ramping, a hold naming the floor; zero still outranks it", () => {
    const d = ramped();
    d.settings.objective.periods[0].paid_floor = 4;
    expect(decode(render(d).md).includes("Retargeting (Paid Social): ramping, latest week orders 40 to 42 (held, within 10%, generic), under the holiday paid floor 4x: hold")).toBe(true);
    const z = ramped();
    const comp = z.channels.find((c: Data) => c.name === "Search").campaigns.find((c: Data) => c.name === "Search - Competitor");
    comp.recent_spend = [900, 100];
    comp.ramp = { orders: [40, 42], week: RAMP_WEEK };
    expect(statusOf(render(z).html, "Search - Competitor")).toBe("zero");
  });
  test("a malformed ramp or peak is refused", () => {
    const d = ramped();
    d.channels.find((c: Data) => c.name === "Paid Social").campaigns.find((c: Data) => c.name === "Retargeting").ramp = { latest_week: "up" };
    const r = render(d);
    expect(r.code).not.toBe(0);
    expect(r.stderr).toMatch(/ramp is the customer's own move/);
    const p = ramped();
    p.settings.objective.periods[0].peak = "yes";
    const rp = render(p);
    expect(rp.code).not.toBe(0);
    expect(rp.stderr).toMatch(/peak is true when the customer/);
  });
  test("the briefing and the framework carry the rule; under growth the plan prints the cap and the horizon", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/Ramping: settling is a read length, not a hold\./.test(B)).toBe(true);
    expect(B.includes('"ramp read: 1 of 1"')).toBe(true);
    expect(B.includes('"step cap 25% (generic); settling horizon 7 days (generic)"')).toBe(true);
    expect(B.includes("Off-peak, or with any other goal, the 14-day read plus settling stands.")).toBe(true);
    expect(/Settling is a read length, not a hold\./.test(flat(read(docPath("decision-framework"))))).toBe(true);
    const g = golden("briefing.growth-ramping.dtc.md");
    expect(g.includes("Retargeting (Paid Social): ramping, latest week orders 31 to 34 (held, within 10%, generic); eligible for one more step inside the cap")).toBe(true);
    expect(g.includes("Meta - Lookalike (Paid Social): ramping, latest week orders 12 to 9 (fell, down more than 10%, generic): hold")).toBe(true);
    expect(g.includes("Search - Seasonal (Search): settling")).toBe(true);
    expect(/step cap 25% \(generic\); settling horizon 7 days \(generic\)/.test(g)).toBe(true);
    expect(g.includes("ramp read: 1 of 1")).toBe(true);
    expect(bannedOnSurface(g)).toEqual([]);
  });
});

describe("The zero rule: age and activity, on the halves read already served", () => {
  const K = flat(read(skillPath("keyword-leak-report")));
  const g = golden("keyword-leak-report.stopped-and-young.dtc.md");
  const zero = KW.keywords.filter((k: any) => k.orders === 0 && !(k.forms_on_setup > 0));
  const isStopped = (k: any) => k.spend_B > 0 && k.spend_A === 0;
  const isYoung = (k: any) => (k.spend_B === 0 && k.spend_A > 0) || k.parent_settling;
  test("the skill: a test only when it spent in both halves; stopped and young come off the test list, no extra read", () => {
    expect(K.includes("a pause-test candidate only when it spent in the window's second half and in its first")).toBe(true);
    expect(K.includes('"already stopped, confirm it was intended"')).toBe(true);
    expect(K.includes("First spend inside the last <half> days:") && K.includes("Under a line you ramped:")).toBe(true);
    expect(K.includes("(step 6's comparison: its served spend in A and in B; no other read)")).toBe(true);
    expect(K.includes("### Already stopped: confirm it was intended") && K.includes("### Too young to judge: watching")).toBe(true);
  });
  test("the golden (synthetic fixture): each zero keyword lands in the one section its halves say", () => {
    const tests = section(g, "### Keywords with no orders");
    const stopped = section(g, "### Already stopped: confirm it was intended");
    const young = section(g, "### Too young to judge: watching");
    const plan = section(g, "### What you should do");
    expect(zero.length).toBe(6);
    for (const k of zero) {
      const q = `"${k.keyword}"`;
      const want = isStopped(k) ? stopped : isYoung(k) ? young : tests;
      for (const s of [tests, stopped, young]) expect(s.includes(q), `${k.keyword}`).toBe(s === want);
    }
    expect(plan.includes("Pause-test the two corporate keywords")).toBe(true);
    expect(young.includes("first spent inside the last 45 days")).toBe(true);
    expect(young.includes("Under a line you ramped:\n- \"advent calendar for adults\"")).toBe(true);
    expect(stopped.match(/Nothing is running to pause; confirm it was meant to stop\./g)?.length).toBe(2);
    expect(g.includes("age and activity from [R3]'s served spend per half, no other read")).toBe(true);
    expect(bannedOnSurface(g)).toEqual([]);
  });
  test("the hand-off carries both sections, after the test lines, and the CSV's section column names them", () => {
    const H = flat(read(skillPath("handoff-list")));
    expect(/The keyword report's two age sections travel/.test(H)).toBe(true);
    expect(/the "already stopped" and "watch" for the two age sections/.test(H)).toBe(true);
    const h = golden("handoff-list.stopped-young.md");
    const iT = h.indexOf("In the pause test proposed today"), iS = h.indexOf("Already stopped: confirm it was intended"), iY = h.indexOf("Too young to judge: watching");
    expect(iT > -1 && iT < iS && iS < iY).toBe(true);
    const rows = h.slice(h.indexOf("```csv"), h.lastIndexOf("```")).split("\n").filter((l) => l.includes(",Google Ads,"));
    const sec = (kw: string) => rows.find((r) => r.startsWith(`${kw},`))!.split(",").pop();
    for (const k of zero) expect(sec(k.keyword), k.keyword).toBe(isStopped(k) ? "already stopped" : isYoung(k) ? "watch" : "test");
  });
});

describe("One rule for forward views and the cohort read", () => {
  const LFA = flat(read(docPath("look-forward-attribution")));
  test("the one statement: event or event filter serves the read; a revenue group is a different basis, asked first", () => {
    expect(/Which forward view serves the cohort read \(the one statement every skill follows\)\./.test(LFA)).toBe(true);
    expect(LFA.includes("A look-forward view narrowed only by its conversion event or an event property filter (a form setup filtered to one page, say) serves the cohort read")).toBe(true);
    expect(LFA.includes("A forward view narrowed by its revenue group (one product's revenue) is a different basis: reading it is asked first")).toBe(true);
  });
  test("the briefing, the dashboard, the payback review and the cohort doc point to it", () => {
    for (const f of [skillPath("briefing"), skillPath("dashboard"), skillPath("cohort-payback-review"), docPath("cohort-payback-discipline")])
      expect(flat(read(f)).includes("Which forward view serves the cohort read"), f).toBe(true);
    expect(flat(read(skillPath("dashboard"))).includes("never refused for the filter")).toBe(true);
  });
  test("the page draws earned-back from a filtered forward view with the caption naming it; a revenue-group view needs the yes", () => {
    const d = visual("dashboard.dtc");
    d.earned_back.view = { name: "Acme Corporate Form", narrowed_by: "event and event filter" };
    const r = render(d);
    expect(r.code, r.stderr).toBe(0);
    const cap = "From the Acme Corporate Form spend-forward numbers; the cohort read uses its revenue setting only.";
    expect(decode(r.html).includes(cap)).toBe(true);
    expect(r.md.includes(cap)).toBe(true);
    d.earned_back.view = { name: "Acme Gift Box Revenue", narrowed_by: "revenue group" };
    const no = render(d);
    expect(no.code).not.toBe(0);
    expect(no.stderr).toMatch(/narrowed by its revenue group is a different basis; ask first/);
    d.earned_back.view.asked = true;
    const yes = render(d);
    expect(yes.code, yes.stderr).toBe(0);
    expect(decode(yes.html).includes("From the Acme Gift Box Revenue spend-forward numbers, on your yes; its revenue covers only what that setup counts.")).toBe(true);
  });
});

describe("The proposal road's floors come from their own series, never the study window", () => {
  const B = flat(read(skillPath("briefing")));
  const G = golden("briefing.objective-proposed.dtc.md");
  test("the rule: lowest month at or above break-even, one decimal, the generic beside it, no clamp; the window is where you are now", () => {
    expect(/The floors, never from the study window\./.test(B)).toBe(true);
    expect(B.includes("the lowest month whose all-channel return (the served ROAS of the Total row) is at or above break-even, 1.0x, rounded to one decimal by the code tool")).toBe(true);
    expect(B.includes("the summary channels left out")).toBe(true);
    expect(B.includes("No clamp to the generic:")).toBe(true);
    expect(B.includes("fewer than six months with spend in the series, no month at or above 1.0x")).toBe(true);
    expect(B.includes("never as the floor")).toBe(true);
    expect(B.includes("each at its period's served figure or the generic value")).toBe(false);
  });
  test("golden, with the month report: the floors from the months, the window's figures beside them, never as the floor", () => {
    const p1 = part(G, 1);
    const item = p1.split("\n").find((l) => l.startsWith("2. "))!;
    expect(item.startsWith("2. **All year: a blended floor of 3.2x and a paid floor of 1.6x.**")).toBe(true);
    expect(item.includes("the generic values are no blended floor and a 2.5x paid floor")).toBe(true);
    expect(item.includes("Where you are now: all channels 4.54x and paid alone 2.19x in Sep 2 to Oct 1 [R2]")).toBe(true);
    // The window's figures never become a floor.
    expect(/floor of (?:4\.5|2\.2)x/.test(item)).toBe(false);
    expect(/12 with spend; lowest at or above 1\.0x/.test(p1)).toBe(true);
  });
  test("golden, without it: the generic values, said why, and the window still printed as where you are now", () => {
    const p2 = part(G, 2);
    expect(p2.includes("2. **All year: no blended floor and a 2.5x paid floor (generic).** The month report isn't on this connection")).toBe(true);
    expect(p2.includes("Where you are now: all channels 4.54x")).toBe(true);
    expect(bannedOnSurface(G)).toEqual([]);
  });
});

describe("The proposal road's goal comes from the reads, by a fixed table", () => {
  const B = flat(read(skillPath("briefing")));
  const G = golden("briefing.objective-goal-proposal.dtc.md");
  test("the table: growth, efficiency, blended inside ±10% (generic), anything else blended with the evidence", () => {
    expect(/The goal, from the reads, and the step cap/.test(B)).toBe(true);
    expect(B.includes("growth, for the peak period: spend and revenue both rose against the prior window and against the year-ago window, and item 1 named a peak period")).toBe(true);
    expect(B.includes("efficiency: spend rose against the prior window and the return (served ROAS) fell")).toBe(true);
    expect(B.includes("each change inside ±10% (the flat band, generic, printed as generic)")).toBe(true);
    expect(B.includes("anything else: blended, with the evidence shown")).toBe(true);
    expect(B.includes('Never "the reads do not argue for another" over reads that do.')).toBe(true);
    expect(B.includes("at their generic values unless the reads suggest otherwise")).toBe(false);
  });
  test("golden: each case proposes its row, with the served evidence and the flat band named generic", () => {
    const want = ["growth, for the peak", "efficiency", "blended", "blended"];
    for (const [i, w] of want.entries()) {
      const p = part(G, i + 1);
      expect(p.includes(`7. **Goal: ${w}; step cap 25% (generic).**`), `Part ${i + 1}`).toBe(true);
      expect(/\[R2\]/.test(p) && /flat band ±10% \(generic\)/.test(p)).toBe(true);
    }
    expect(part(G, 1).includes("[R3], in the peak of item 1")).toBe(true);
    expect(part(G, 4).includes("the reads point no clear way")).toBe(true);
    expect(golden("briefing.objective-proposed.dtc.md").includes("7. **Goal: growth, for the peak; step cap 25% (generic).**")).toBe(true);
    expect(bannedOnSurface(G)).toEqual([]);
  });
});

describe("Labels on the objective block: the customer's words are (yours) everywhere", () => {
  const S = flat(read(docPath("settings")));
  const G = golden("settings.objective-floors-once.md");
  test("the all-year line carries one label per value; the rule names every place it is printed", () => {
    expect(S.includes("- all year: blended floor <n>x or none (<yours | generic>); paid floor <n>x (<yours | generic>); step cap <n>% (<yours | generic>)")).toBe(true);
    expect(/Every value its own label\./.test(S)).toBe(true);
    expect(S.includes("Only an item the customer did not touch is \"(generic)\"")).toBe(true);
  });
  test("golden: the floors set once read (yours) on every line that prints them; only the untouched step cap is (generic)", () => {
    const p1 = part(G, 1);
    expect(p1.includes("I read your 2.5x and 2x as the all-year floors")).toBe(true);
    expect(p1.includes("- all year: blended floor 2.5x (yours); paid floor 2x (yours); step cap 25% (generic)")).toBe(true);
    expect(p1.includes("- paid return target: 2x (yours)")).toBe(true);
    for (const l of p1.split("\n").filter((x) => /^- holiday, /.test(x))) expect(l.trimEnd().endsWith("(yours)"), l).toBe(true);
    // No line that prints a value the customer said ends in (generic).
    for (const l of p1.split("\n").filter((x) => /\b(?:2\.5x|2x)\b/.test(x) && /^- /.test(x))) expect(/(?:2\.5x|2x) \(generic\)/.test(l), l).toBe(false);
    expect(/blended floor 2\.5x \(yours\)/.test(p1.slice(p1.indexOf("`Audit:")))).toBe(true);
    expect(golden("settings.objective-periods.md").includes("- all year: blended floor none (generic); paid floor 2.5x (generic); step cap 25% (generic)")).toBe(true);
  });
});

describe("A task's Project is fixed at creation; an update never asserts it", () => {
  const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
  test("settings, pacing and the Quickstart: create the task from a chat inside the Project; no Advanced settings Project field", () => {
    const S = flat(read(docPath("settings")));
    expect(S.includes("create the task from a chat inside the account's Project; its Project is fixed at creation and shown on the task's page")).toBe(true);
    expect(S.includes("the app's Advanced settings, Project")).toBe(false);
    const W = flat(read(skillPath("weekly-pacing-review")));
    expect(W.includes("create the task from a chat inside the account's Project; its Project is fixed at creation and shown on the task's page")).toBe(true);
    expect(/except Project: the customer's Claude Project/.test(W)).toBe(false);
    expect(W.includes('"The run reads your plan only if this task was created from this Project; its page shows which."')).toBe(true);
    const Q = flat(read("docs/quickstart/plugin.md"));
    expect(Q.includes("Create the task from a chat inside your account's Project")).toBe(true);
    expect(/choose your account's Project under Project/.test(Q)).toBe(false);
  });
  // 5(b): which Project a task reads is said where a task is created or updated: weekly pacing's set-up and the settings
  // reference's task-prompt update.
  test("the set-up and the settings reference carry it", () => {
    expect(flat(read(skillPath("weekly-pacing-review"))).includes("Updating an existing task's prompt never asserts its Project")).toBe(true);
    expect(flat(read("plugin/attribution-brain/settings.md")).includes("When the brain updates an existing task's prompt it never asserts the binding")).toBe(true);
  });
  test("goldens: created from the Project, the preview may say the run reads the plan; an update never asserts it", () => {
    const c = golden("scheduled-task.created-in-project.md");
    expect(part(c, 1).includes("Each run reads your plan from this Project to see what is due.")).toBe(true);
    expect(part(c, 2).includes("you'll see the Project on the task's page")).toBe(true);
    const u = golden("scheduled-task.update-binding-unknown.md");
    const p2 = part(u, 2);
    expect(p2.match(/The run reads your plan only if this task was created from this Project; its page shows which\./g)?.length).toBe(2);
    const body = u.replace(/<!--[\s\S]*?-->/g, "");
    expect(/read(?:s)? your plan from this Project/.test(body)).toBe(false);
    expect(/both runs also read/i.test(body)).toBe(false);
    for (const g of [c, u]) expect(bannedOnSurface(g)).toEqual([]);
  });
});

describe("Surface hygiene: the wait line, the progress line, and nothing of the brain's own steps", () => {
  const STEP_LINES = [
    "Checking the briefing steps for the required opening wording.",
    "Planning the structure of an upcoming briefing response.",
    "Setting up a morning check-in routine.",
    "I'll load the Attribution brain's orientation to set up your morning check against your saved plan.",
    "The empty 'change' cell picked up a stray apostrophe; fixing that.",
  ];
  test("lines that narrate the brain's own steps, and their shapes, fail the surface guard and the working-line guard", () => {
    for (const l of STEP_LINES) {
      expect(bannedOnSurface(l).some((h) => h.startsWith("the brain's own steps")), l).toBe(true);
      expect(workingLineViolations(["Studying your data now.", l]), l).toEqual([l]);
    }
    for (const l of ["Planning the format of the page.", "Loading the skill instructions now.", "A blank 'spend' cell needed a fix; fixing that."])
      expect(bannedOnSurface(l).length, l).toBeGreaterThan(0);
    // The customer's own words about checking are not the brain's steps.
    for (const l of ["Checking your last 7 days against the 7 before.", "14 reads issued; waiting on Attribution"]) expect(bannedOnSurface(l), l).toEqual([]);
  });
  test("the only working line after the opening one is the fixed progress line", () => {
    expect(progressLineViolations(["Studying ...", "14 reads issued; waiting on Attribution", "1 read issued; waiting on Attribution"])).toEqual([]);
    expect(progressLineViolations(["Studying ...", "Still working through your data."]).length).toBe(1);
    const q = golden("first-contact.question-led.md");
    const after = q.slice(q.indexOf("**After the yes (every word before the briefing):**") + 52, q.indexOf("**Then the briefing:**")).split("\n").map((l) => l.trim()).filter(Boolean);
    expect(progressLineViolations(after)).toEqual([]);
  });
  test("the wait line: 10 to 15 minutes on a first run, longer on a large account, everywhere", () => {
    const W = "This usually takes 10 to 15 minutes on a first run, longer on a large account; I'll post the briefing when it's ready.";
    // Since the floor amendment the working lines' one home is the rules file; the briefing points at it.
    expect(flat(read("plugin/attribution-brain/always-on.md")).includes(W)).toBe(true);
    expect(/the working line for the account's kind, word for word, is the first-contact gate's/.test(flat(read(skillPath("briefing"))))).toBe(true);
    for (const g of ["first-contact.saved-account.md", "briefing.objective-stated.dtc.md"]) expect(golden(g).includes(W), g).toBe(true);
    for (const f of [skillPath("briefing"), goldenPath("first-contact.question-led.md"), goldenPath("first-contact.saved-account.md")])
      expect(/up to 10 minutes|a few minutes/.test(read(f)), f).toBe(false);
  });
  test("rule 10 carries the fixed progress line in the rules file; the leaked sentence is in no skill", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(t.includes('the fixed progress line "<n> reads issued; waiting on Attribution"'), f).toBe(true);
      expect(/at most short plain progress notes, no more than one per stretch/.test(t), f).toBe(false);
    }
    const skills = execSkills();
    // Quoted once in orientation as a counterexample; never written as a line for the brain to say.
    for (const [f, t] of skills) expect(/I'll load the Attribution brain's orientation to set up/i.test(flat(t)), f).toBe(false);
  });
});

describe("The small batch", () => {
  test("(a) the leads lines print once, in the settings block; the fences line refers to them", () => {
    const S = flat(read(docPath("settings")));
    expect(S.includes("- fences: never touch <lines>, or none (<yours | generic>); lines judged on their own measure: the leads or awareness lines above")).toBe(true);
    expect(/The leads or awareness lines print once:/.test(S)).toBe(true);
    for (const g of ["settings.objective-periods.md", "settings.objective-floors-once.md"]) {
      const t = golden(g);
      expect(t.includes("lines judged on their own measure: the leads or awareness lines above"), g).toBe(true);
      expect((t.match(/judge on /g) ?? []).length <= 1, g).toBe(true);
    }
  });
  test("(b) one clause word for the all-year paid floor, \"target <n>x\"; the migration rule in shared/settings", () => {
    const S = flat(read(docPath("settings")));
    expect(/"paid floor" is written only inside a period's part\)/.test(S)).toBe(true);
    expect(S.includes('A 1.1.0 prompt that carries "paid floor <n>x" outside a period part is read as "target <n>x"')).toBe(true);
    // No golden task prompt carries both words for the all-year value.
    for (const f of goldenNames()) {
      for (const m of read(goldenPath(f)).matchAll(/For Acme \(project 1234\); settings: ([^.]*)\./g)) {
        const outside = m[1].replace(/period [^;]*/g, "");
        expect(/\btarget \d/.test(outside) && /\bpaid floor \d/.test(outside), `${f}: ${m[1]}`).toBe(false);
      }
    }
  });
  test("(c) a test fired by the long keyword read: 14 days plus settling against the 14 days before the pause, printed with the test", () => {
    const F = flat(read(brainDocPath("dtc-ecommerce", "decision-framework.md")));
    expect(/A test fired by a long read \(the keyword leak report's window\)/.test(F)).toBe(true);
    expect(F.includes("the long read is named as the trigger, never as the baseline")).toBe(true);
    expect(F.includes("The B2B brain keeps its sales cycle.")).toBe(true);
    const C = read(brainDocPath("dtc-ecommerce", "brain-config.md"));
    expect(C.includes("- long_read_test_window_days: `14`") && /- long_read_days:\s+`30`/.test(C)).toBe(true);
    expect(flat(read(skillPath("keyword-leak-report"))).includes("14 days plus the settling horizon, judged against the 14 days before the pause, the 90-day read named as the trigger")).toBe(true);
    for (const g of ["keyword-leak-report.purpose-setup.dtc.md", "keyword-leak-report.stopped-and-young.dtc.md"]) {
      const t = golden(g);
      expect(t.includes("against the 14 days before the pause (Oct 13 to Oct 26); the 90-day read [R1] [R2] is why the test started"), g).toBe(true);
      expect(t.includes("re-check: 2026-11-17 (the brain's calculation: start 2026-10-27 + 14 days + 7 days for orders to settle)"), g).toBe(true);
    }
  });
  test("(d) a month read scoped to keep it short says so and never names the line", () => {
    expect(flat(read(skillPath("dashboard"))).includes('"scoped to one small line to keep the read short"')).toBe(true);
    const d = visual("dashboard.dtc");
    const mk = d.months[0].read;
    const r = d.reads.find((x: Data) => x.key === mk);
    r.scope = "rows scoped to Search - Seasonal (4411), from the filter tree";
    r.what = "Dashboard report, April 2026. Total row only; scoped to one small line to keep the read short.";
    const okr = render(d);
    expect(okr.code, okr.stderr).toBe(0);
    r.what = "Dashboard report, April 2026. Total row only; scoped to Search - Seasonal to keep the read short.";
    const bad = render(d);
    expect(bad.code).not.toBe(0);
    expect(bad.stderr).toMatch(/says "scoped to one small line to keep the read short"/);
    r.what = "Dashboard report, April 2026. Total row only; scoped to one small line to keep the read short (Search - Seasonal).";
    expect(render(d).stderr).toMatch(/never names the line it was scoped to \(Search - Seasonal\)/);
  });
  test("(e) the Project plan doc names the rule in plain words; codes stay in chat audit lines", () => {
    const R = flat(read(docPath("config-resolution")));
    expect(R.includes("- audit: framework rule: a test settles an unclear result")).toBe(true);
    expect(R.includes("the code stays in chat audit lines only")).toBe(true);
    const g = golden("plan-doc.outcome-block.md");
    const doc = g.slice(g.indexOf("### T-20261019-01"), g.indexOf("## Part 4"));
    expect(/DF-[A-Z]+/.test(doc)).toBe(false);
    expect(doc.includes("- audit: framework rule: a test settles an unclear result")).toBe(true);
  });
});

describe("The record and the version", () => {
  test("the changelog carries 1.1.1; the version is current", () => {
    const c = read("CHANGELOG.md");
    expect(c.indexOf("## 1.1.1 (2026-10-26)") > 0 && c.indexOf("## 1.1.1") < c.indexOf("## 1.1.0 (2026-10-26)")).toBe(true);
    // The version pin is in eval/ramping-and-public-docs.test.ts.
    const lock = JSON.parse(read("package-lock.json"));
    expect(lock.version).toBe(JSON.parse(read("package.json")).version);
  });
});

describe("Migration 1. The peak flag on a period 1.1.0 saved", () => {
  const flagless = (name: string, peak?: boolean) => {
    const d = ramped();
    d.settings.objective.periods = [{ name, from: 9, to: 12, ...(peak === undefined ? {} : { peak }) }];
    return d;
  };
  test("a flagless period named peak, any case, is the peak; R1 fires on it; a flag of false stands; another name is not the peak", () => {
    for (const n of ["peak", "Peak", "PEAK"]) expect(statusOf(render(flagless(n)).html, "Retargeting"), n).toBe("ramping");
    expect(statusOf(render(flagless("peak", false)).html, "Retargeting")).toBe("settling");
    expect(statusOf(render(flagless("holiday")).html, "Retargeting")).toBe("settling");
  });
  test("the rule: name read as the peak, \"(peak)\" in the read-back, the flag offered through the gate in one line; the proposal sets it", () => {
    const S = flat(read(docPath("settings")));
    expect(/The peak flag on a saved period \(the 1\.1\.0 migration\)\./.test(S)).toBe(true);
    expect(S.includes('one whose name is "peak" (any case) is read as the peak, and the read-back prints "(peak)"')).toBe(true);
    expect(S.includes('"I\'m treating your September to December period as the peak; say so if another one is."')).toBe(true);
    expect(S.includes("offers the flag through the gate with the next save, never a write of its own")).toBe(true);
    expect(/The proposed peak carries the peak flag, read back "\(peak\)"/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("golden: a 1.1.0 doc read by 1.1.1, the offer line, and R1 firing on the period read as the peak", () => {
    const g = golden("settings.migrate-peak-flag.md");
    expect(part(g, 1).includes("- peak, September to December: paid floor 2x")).toBe(true);
    const p2 = part(g, 2);
    expect(p2.includes("- peak, September to December (peak): paid floor 2x; Search - Brand expected 4x to 6x; step cap 40% (yours)")).toBe(true);
    expect(p2.includes("I'm treating your September to December period as the peak; say so if another one is.")).toBe(true);
    expect(/nothing written/.test(p2)).toBe(true);
    expect(part(g, 3).includes("Retargeting (Paid Social): ramping, latest week orders 31 to 34 (held, within 10%, generic); eligible for one more step inside the cap")).toBe(true);
    for (const n of [2, 3]) expect(bannedOnSurface(part(g, n))).toEqual([]);
  });
});

describe("Migration 2. A bare event 1.1.0 saved as a purpose line's measure", () => {
  const S = flat(read(docPath("settings")));
  test("the rule: asked once on the first read, stored through the gate, then the clause offered; the caveat until then; a scheduled run never asks", () => {
    expect(/A bare event saved before 1\.1\.1 \(the 1\.1\.0 migration\)\./.test(S)).toBe(true);
    expect(S.includes("the brain runs the names-only-an-event path above once")).toBe(true);
    expect(S.includes("and then offers the task-clause update for every task whose prompt names the project")).toBe(true);
    expect(S.includes("Until the customer answers, the bare event is used with its caveat printed wherever the line is judged")).toBe(true);
    expect(S.includes("A scheduled run never asks:")).toBe(true);
    expect(flat(read(skillPath("weekly-pacing-review"))).includes('"Which Attribution setup judges <line>: your next chat will ask."')).toBe(true);
    expect(/A bare event in a saved measure \(the 1\.1\.0 migration\)\./.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
  test("golden, the chat path: the caveat and one question, the setup stored on the yes, then the clause offered and updated on its own yes", () => {
    const g = golden("settings.migrate-bare-event.chat.md");
    const p2 = part(g, 2);
    expect(p2.includes("judged on every Form Submitted on the site until you pick the setup that counts only these forms")).toBe(true);
    expect((p2.match(/\?/g) ?? []).length).toBe(1); // the beat 1 close heading only; its prompts are statements
    expect(p2.includes("1. The Attribution setup that should judge Acme Corporate PMax:")).toBe(true);
    expect(part(g, 3).includes("Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page) (yours)")).toBe(true);
    expect(part(g, 3).includes("say yes to save")).toBe(true);
    const p4 = part(g, 4);
    expect(p4.indexOf("Saved to this Project as acme/settings.md") < p4.indexOf("Shall I update the morning check")).toBe(true);
    expect(p4.includes("Audit: tasks: listed 1; no change")).toBe(true);
    const p5 = part(g, 5);
    expect(p5.includes("Audit: tasks: updated 'Acme morning check' prompt on your yes")).toBe(true);
    expect(p5.includes("The run reads your plan only if this task was created from this Project; its page shows which.")).toBe(true);
    for (const n of [2, 3, 4, 5]) expect(bannedOnSurface(part(g, n)), `Part ${n}`).toEqual([]);
  });
  test("golden, the scheduled path: the caveat, the open question named, nothing asked, nothing written, the summary clean", () => {
    const g = golden("scheduled-run.bare-event-caveat.md");
    const body = g.replace(/<!--[\s\S]*?-->/g, "");
    expect(body.includes("judged on every Form Submitted on the site until you pick the setup that counts only these forms")).toBe(true);
    expect(body.includes("- Which Attribution setup judges Acme Corporate PMax: your next chat will ask.")).toBe(true);
    expect(body.includes("open: which Attribution setup judges Acme Corporate PMax") && body.includes("plan: nothing written")).toBe(true);
    const brain = body.slice(body.indexOf("**Brain:**"));
    expect(/\?/.test(brain.replace("Need help?", ""))).toBe(false);
    const last = body.trimEnd().split("\n").pop()!;
    expect(last.startsWith("Acme morning check:") && !/setup/i.test(last)).toBe(true);
    expect(bannedOnSurface(body)).toEqual([]);
  });
});
