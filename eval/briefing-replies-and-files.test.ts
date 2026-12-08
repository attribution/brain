import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONNECTION_LABEL } from "./helpers/jargon.js";
import { brainDocPath, docPath, golden, goldenNames, goldenPath, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Briefing replies and the files handed over: a reply that does not map to a list gets one clarifying question;
// a material channel-less line gets a beat 1 prompt; the goal setting; one session, one as-of date; the tracking
// hold tested on the served lines; scheduled tasks a minute off the hour; file names; the PDF named; the record.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const RENDER = path.join(REPO_ROOT, RENDER_PATH);
const FX = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "dashboard.dtc.json");
const HOLD = path.join(REPO_ROOT, "eval", "synthetic-fixtures", "visual", "hold.live-shape.json");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const load = () => JSON.parse(readFileSync(FX, "utf8"));
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const part = (g: string, n: number) => g.slice(g.indexOf(`## Part ${n}`), g.indexOf(`## Part ${n + 1}`) > 0 ? g.indexOf(`## Part ${n + 1}`) : undefined);
const brainReply = (p: string) => p.slice(p.indexOf("**Brain:**") + 10, p.indexOf("**Customer:**", p.indexOf("**Brain:**")) > 0 ? p.indexOf("**Customer:**", p.indexOf("**Brain:**")) : undefined).trim();

function render(d: any): { code: number; stderr: string; html: string; md: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "replies-"));
  writeFileSync(path.join(dir, "d.json"), JSON.stringify(d));
  const r = spawnSync("python3", [RENDER, "d.json", "--out", "exports/pages/p"], { cwd: dir, encoding: "utf8" });
  const f = (x: string) => (existsSync(path.join(dir, x)) ? readFileSync(path.join(dir, x), "utf8") : "");
  return { code: r.status ?? -1, stderr: r.stderr, html: f("exports/pages/p.html"), md: f("exports/pages/p.md") };
}
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function statusOf(html: string, name: string): string {
  const m = html.match(new RegExp(`<div class="gr8 crow" role="row"><span role="cell">${reEsc(name)}</span>(?:<span[^>]*>[^<]*</span>){6}<span role="cell">(?:<span class="tag [^"]+">([^<]+)</span>)?</span></div>`));
  expect(m, `row ${name}`).not.toBeNull();
  return m![1] ?? "";
}
const heroLabels = (html: string) => {
  const k = html.slice(html.indexOf('<div class="kpis">'), html.indexOf('<div class="card strip'));
  return [...k.matchAll(/<p class="kl">([^<]+)<\/p>/g)].map((m) => decode(m[1]));
};
const stripLabels = (html: string) => {
  const s = html.slice(html.indexOf('<div class="card strip'), html.indexOf("</section>", html.indexOf('<div class="card strip')));
  return [...s.matchAll(/<p class="kl">([^<]+)<\/p>/g)].map((m) => decode(m[1]));
};
const withGoal = (goal: string, d = load()) => {
  d.settings.values.primary_goal = { value: goal, yours: true };
  // Under growth a profitable row at the verdict minimum carries its prior-window orders (unchanged here).
  if (goal === "growth") for (const ch of d.channels) for (const c of ch.campaigns ?? []) if (c.spend >= 25 && c.profit > 0 && c.prior_orders === undefined) c.prior_orders = c.orders;
  return d;
};

describe("A reply that does not map to the list: one clarifying question, then beat 2", () => {
  const G = read(golden("briefing", "briefing.unmapped-reply.dtc.md"));
  const OPTIONS = ["Acme Baseline PMax", "Acme Corporate PMax", "Acme Consumer Search", "Acme Shopping", "Meta - Narrow"];

  test("beat 1's list prompt numbers the lines from the start", () => {
    const close = part(G, 1);
    expect(close.includes(`how you judge them: ${OPTIONS.map((o, i) => `${i + 1} "${o}"`).join(", ")}.`)).toBe(true);
  });

  test("the unmapped reply gets one short question and nothing else: the options re-listed with numbers, the measure asked", () => {
    const reply = brainReply(part(G, 2));
    expect(reply).toBe(`Which three, and what do you judge them on: form submissions, sign-ups, or something else? ${OPTIONS.map((o, i) => `${i + 1} ${o}`).join(", ")}.`);
    expect((reply.match(/\?/g) ?? []).length).toBe(1);
    expect(/Analysis:|^#+ |judged on sales|stay judged on sales|until you say/m.test(reply)).toBe(false);
  });

  test("the answer maps: beat 2 runs on it, the three judged on the customer's measure and read back as theirs", () => {
    const p3 = part(G, 3);
    const reply = brainReply(p3);
    expect(reply.startsWith("> **Analysis: your marketing briefing for Acme (project 1234), continued**")).toBe(true);
    expect(reply.includes("- leads or awareness lines: Acme Baseline PMax (judge on form submissions), Acme Corporate PMax (judge on form submissions), Meta - Narrow (judge on form submissions) (yours)")).toBe(true);
    expect(/Because of your reply: Acme Baseline PMax, Acme Corporate PMax and Meta - Narrow run for awareness and are judged on form submissions, not sales/.test(reply)).toBe(true);
  });

  test("the rule lives in the briefing and, for any skill, in the output contract", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/A reply that does not map to the list: one clarifying question first\./.test(B)).toBe(true);
    expect(/the next output is one short question and nothing else/.test(B) && /Never judge a line on sales after the customer said it runs for awareness/.test(B)).toBe(true);
    expect(/List prompts carry numbers from the start\. A/.test(B) && /a reply that does not map to a list prompt gets the clarifying question first/.test(B)).toBe(true);
    const O = flat(read(docPath("output-formatting")));
    expect(/## List questions \(any skill\)/.test(O) && /numbers each item from the start/.test(O) && /never on the opposite of what the customer said/.test(O)).toBe(true);
  });
});

describe("A material line with no channel gets a beat 1 prompt", () => {
  const G = read(golden("briefing", "briefing.material-line.dtc.md"));
  test("the prompt sits in beat 1's close, a statement, with the line's served revenue; its share is the brain's calculation in the audit line", () => {
    const p1 = part(G, 1);
    const close = p1.slice(p1.indexOf("## Before I plan, can you tell me these?"));
    expect(close.includes("3. What Draft Orders is: a kind of order your team enters, a sales channel, or something else; who places them; and whether any of them could have started from your ads.")).toBe(true);
    expect((noComments(close).split("`Audit")[0].match(/\?/g) ?? []).length).toBe(1);
    expect(/its share of revenue 40\.8% in the recent window \(the brain's calculation: \$18,240\.00 of \$44,705\.88, \[R5\]\)/.test(p1)).toBe(true);
    expect(/at or above the 10% line/.test(p1)).toBe(true);
  });
  test("the answer makes it a kind of order: a setting, read back as the customer's", () => {
    const p2 = part(G, 2);
    expect(p2.includes("- order-type lines: Draft Orders are orders (yours)")).toBe(true);
    expect(/never read as missing sales/.test(p2)).toBe(true);
  });
  test("the B2B brain asks the same of 10% of closed-won revenue, in its own words", () => {
    const p3 = part(G, 3);
    expect(p3.includes("What Offline Deals is: a kind of deal your team enters, a sales channel, or something else; who enters them; and whether any of them could have started from your ads.")).toBe(true);
    expect(/share of revenue 18\.4%/.test(p3) && /as your revenue setting counts it/.test(p3)).toBe(true);
  });
  test("the briefing carries the rule: 10% in either window, a name that doesn't say what it is, never only in beat 2", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/each material line with no channel, when the stud/.test(B)).toBe(true);
    expect(/at least 10% of revenue in the main window or in the recent window/.test(B) && /never only in beat 2's closing/.test(B)).toBe(true);
    expect(/The B2B brain asks the same of a channel-less line carrying 10% of closed-won revenue/.test(B)).toBe(true);
    expect(/An answer that makes it a kind of order is a setting \(order-type lines\) and the read-back records it/.test(B)).toBe(true);
  });
});

describe("The goal setting", () => {
  test("the settings list and the template carry it; blended is the generic value", () => {
    const S = read(docPath("settings"));
    expect(S.includes("| `primary_goal` | goal | blended (no measure leads) | one of efficiency, growth, new customers, repeat profit, blended | `primary_goal` |")).toBe(true);
    expect(S.includes("   - goal: <efficiency | growth | new customers | repeat profit | blended> (<yours | generic>)")).toBe(true);
    // The B2B goal's clause words sit beside the ecommerce ones.
    expect(/"goal <efficiency \| growth \| new customers \| repeat profit>" \(B2B: "goal <pipeline volume \| won revenue \| cost per deal>"; blended, the generic value, is never written\)/.test(flat(S))).toBe(true);
    expect(/The decision framework's tests and caps do not change with the goal/.test(flat(S))).toBe(true);
    expect(/^- primary_goal:\s+`blended`/m.test(read(brainDocPath("dtc-ecommerce", "brain-config.md")))).toBe(true);
  });

  test("beat 1 asks it beside the target, as a statement", () => {
    const B = flat(read(skillPath("briefing")));
    expect(B.includes(`"What matters most right now: efficiency, growth, new customers, or repeat profit. I'm using blended, a generic starting value."`)).toBe(true);
    const g = read(golden("briefing", "briefing.two-beat.dtc.md"));
    expect(g.includes("Beside it, what matters most right now: efficiency, growth, new customers, or repeat profit. I'm using blended, a generic starting value.")).toBe(true);
  });

  test("the hero order follows the goal; the rest move to the second row", () => {
    const D = ["Total revenue", "Profit after ad spend", "ROAS, all channels", "Ad spend"];
    const base = render(load());
    expect(base.code, base.stderr).toBe(0);
    expect(heroLabels(base.html)).toEqual(D); // blended, the generic value: the default order
    expect(stripLabels(base.html)).toEqual(["Orders", "Cost per order", "Cost to win a new customer", "Conversion rate"]);
    const eff = render(withGoal("efficiency"));
    expect(heroLabels(eff.html)).toEqual(["ROAS, all channels", "Total revenue", "Profit after ad spend", "Ad spend"]);
    const g = withGoal("growth");
    g.months.forEach((m: any, i: number) => (m.orders = 400 + i));
    const gr = render(g);
    expect(gr.code, gr.stderr).toBe(0);
    expect(heroLabels(gr.html)).toEqual(["Total revenue", "Orders", "Profit after ad spend", "ROAS, all channels"]);
    expect(stripLabels(gr.html)).toEqual(["Ad spend", "Cost per order", "Cost to win a new customer", "Conversion rate"]);
    expect(gr.html.includes('aria-label="Orders by calendar month')).toBe(true);
    expect(gr.md.indexOf("## Total revenue") < gr.md.indexOf("## Orders") && gr.md.indexOf("## Orders") < gr.md.indexOf("## Profit after ad spend")).toBe(true);
    const nc = render(withGoal("new customers"));
    expect(heroLabels(nc.html)).toEqual(["Cost to win a new customer", "First-time share of revenue", "Total revenue", "Profit after ad spend"]);
    expect(nc.html.includes('<div class="card strip s5">')).toBe(true);
    const rp = withGoal("repeat profit");
    rp.first_time.repeat_revenue = 21480.5;
    const rr = render(rp);
    expect(rr.code, rr.stderr).toBe(0);
    expect(heroLabels(rr.html)).toEqual(["Repeat revenue", "Total revenue", "Profit after ad spend", "ROAS, all channels"]);
    expect(rr.html.includes('<p class="kv">$21,480.50</p>')).toBe(true);
  });

  test("the goal's needs are checked: growth needs each month's orders, repeat profit the served repeat revenue; a goal outside the five is refused; B2B has none", () => {
    const g = render(withGoal("growth"));
    expect(g.code).toBe(2);
    expect(/months 2026-04: orders must be the served number/.test(g.stderr)).toBe(true);
    const r = render(withGoal("repeat profit"));
    expect(r.code).toBe(2);
    expect(/first_time: repeat_revenue must be the served number/.test(r.stderr)).toBe(true);
    const bad = render(withGoal("profit"));
    expect(/settings: goal is profit; allowed efficiency, growth, new customers, repeat profit, blended/.test(bad.stderr)).toBe(true);
    const b2b = load();
    b2b.meta.brain = "b2b-enterprise-slg";
    b2b.settings.values.primary_goal = { value: "growth", yours: true };
    expect(/settings: primary_goal is not a setting this page reads for b2b-enterprise-slg/.test(render(b2b).stderr)).toBe(true);
  });

  test("the settings line names the goal, yours or generic", () => {
    const appx = (h: string) => decode(h.slice(h.indexOf('<section class="sec appendix"')));
    expect(appx(render(load()).html).includes("goal blended (generic)")).toBe(true);
    expect(appx(render(withGoal("efficiency")).html).includes("goal efficiency (yours)")).toBe(true);
  });

  test("golden, efficiency: read back as theirs; return on ad spend leads; the dashboard's boxes lead with ROAS", () => {
    const G = read(golden("briefing", "briefing.goal.efficiency.md"));
    expect(G.includes("- goal: efficiency (yours)")).toBe(true);
    expect(G.includes("Your goal is efficiency, so return on ad spend leads: each line is judged on its return against its target.")).toBe(true);
    expect(G.includes("**Probably not working: Prospecting - Broad.** A 2.10x return, under the 2.5x target (generic)")).toBe(true);
    expect(G.includes("its headline boxes lead with ROAS, then total revenue, profit after ad spend and ad spend")).toBe(true);
  });

  test("golden, growth: a line making money with orders rising is working under its target; the boxes lead with revenue then orders; the summary line leads with revenue", () => {
    const G = read(golden("briefing", "briefing.goal.growth.md"));
    expect(G.includes("- goal: growth (yours)")).toBe(true);
    expect(G.includes("Your goal is growth, so revenue and orders lead: a line that makes money with its orders rising is working, even under the 2.5x target.")).toBe(true);
    expect(/\*\*Working: Prospecting - Broad\.\*\* It made \$1,320\.00 of profit with orders up 18\.0%/.test(G)).toBe(true);
    expect(/\*\*Probably not working: Display - Prospecting\.\*\* It lost \$400\.00/.test(G)).toBe(true);
    expect(G.includes("its headline boxes lead with total revenue, then orders, then profit after ad spend and ROAS; ad spend moves to the second row")).toBe(true);
    expect(G.includes("> For Acme (project 1234); settings: goal growth. Morning check:")).toBe(true);
    const last = G.trimEnd().split("\n").pop()!;
    expect(last).toBe("Acme morning check: revenue for Oct 12 to 18 was $4,100.00 more than the week before; TikTok turned to a loss.");
    expect(last.length).toBeLessThan(200);
  });

  test("the briefing, the dashboard and the scheduled line carry their bounded effects", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/The goal frames the sort \(ecommerce, \.\.\/\.\.\/settings\.md\)/.test(B) && /the floor is break-even \(served profit above zero/.test(B)).toBe(true);
    expect(/The goal leads the headline boxes \(ecommerce/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    expect(/The goal leads the sentence \(\.\.\/\.\.\/settings\.md\)/.test(flat(read(skillPath("weekly-pacing-review"))))).toBe(true);
  });
});

describe("One session, one as-of date", () => {
  test("orientation records it at the first read; the briefing and the dashboard read from it", () => {
    const O = flat(read(skillPath("orientation")));
    expect(/^### The session's as-of date$/m.test(read(skillPath("orientation")))).toBe(true);
    expect(/One session, one as-of date\. When the session's first report read runs/.test(O) && /A chat that runs past midnight keeps its date/.test(O)).toBe(true);
    expect(/A new session gets a new date/.test(O)).toBe(true);
    expect(/From the as-of date: one session, one as-of date, the date orientation recorded/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    expect(/from the session's as-of date \(orientation, The session's as-of date\)/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });

  test("the dashboard's window is the briefing's for the same as-of date, and a rolled-over date is refused against the session's windows", () => {
    // A briefing as of Oct 21 with a 7-day horizon reads Sep 15 to Oct 14; the page, on the session's date, reads the same.
    const d = load();
    d.meta.as_of = "2026-10-21";
    const r = render(d);
    expect(r.code).toBe(2);
    expect(r.stderr.includes("window (the settled window: 30 days ending the settling horizon before the as-of date): must be 2026-09-15 to 2026-10-14 for as of 2026-10-21")).toBe(true);
    d.meta.as_of = "2026-10-22"; // the date rolled over mid-session: a different window, the disagreement the record prevents
    expect(render(d).stderr.includes("must be 2026-09-16 to 2026-10-15 for as of 2026-10-22")).toBe(true);
  });
});

describe("The tracking hold is tested on the campaign's served lines", () => {
  const fx = JSON.parse(readFileSync(HOLD, "utf8"));
  const withHoldShape = () => {
    const d = load();
    const i = d.channels.findIndex((c: any) => c.name === "Display");
    d.channels[i] = JSON.parse(JSON.stringify(fx.channel));
    return d;
  };
  test("a no-spend line holding the orders: the hold wins over a spend move above the flag line", () => {
    const r = render(withHoldShape());
    expect(r.code, r.stderr).toBe(0);
    expect(statusOf(r.html, "Acme Consumer Search")).toBe("tracking hold");
    const camp = fx.channel.campaigns[0];
    expect(Math.abs((camp.recent_spend[0] - camp.recent_spend[1]) / camp.recent_spend[1]) * 100).toBeGreaterThan(50); // the settling rule matches too
    expect(decode(r.html).includes("Acme Consumer Search (Microsoft Advertising): tracking hold, Consumer Search Catch, a no-spend line under this campaign, holds 9 orders; the lines with spend (acme gift box [exact], acme gift box [phrase]) show none")).toBe(true);
    expect(statusOf(r.html, "Acme Shopping")).toBe("zero");
  });
  test("the cause: without its lines the hold can't be tested and settling wins; a data file without them is now refused", () => {
    const d = withHoldShape();
    delete d.channels.find((c: any) => c.name === "Microsoft Advertising").campaigns[0].lines;
    const r = render(d);
    expect(r.code).toBe(2);
    expect(r.stderr.includes("channel Microsoft Advertising, campaign Acme Consumer Search: lines is needed (the served lines one level under the campaign, or [] when the read shows none): the tracking hold is tested on them")).toBe(true);
    const e = withHoldShape();
    e.channels.find((c: any) => c.name === "Microsoft Advertising").campaigns[0].lines = []; // the read shows no lines: settling wins
    expect(statusOf(render(e).html, "Acme Consumer Search")).toBe("settling");
  });
  test("the dashboard reads the lines; the README requires them; the hold is first and wins", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/The lines under each paid campaign\. The tracking hold is tested on the served lines/.test(D) && /the renderer refuses a data file without them/.test(D)).toBe(true);
    expect(/The tracking hold wins whenever its shape exists/.test(D)).toBe(true); // only held comes before it
    expect(/read only when the session already has them/.test(D)).toBe(false);
    expect(/are required on each paid campaign at the verdict minimum spend with orders/.test(flat(read(docPath("visual-exports"))))).toBe(true);
  });
});

describe("Scheduled tasks a minute off the hour", () => {
  test("the create-on-yes path never sets :00 or :30; each task its own minute; a named hour takes a few minutes before it", () => {
    const G = noComments(read(golden("orientation", "scheduled-task.create-on-yes.md")));
    const times = [...G.matchAll(/at (\d{1,2}):(\d{2}) AM/g)];
    expect(times.length).toBeGreaterThan(4);
    for (const t of times) if (!G.slice(t.index! - 40, t.index!).includes("want")) expect(["00", "30"], t[0]).not.toContain(t[2]);
    expect(G.includes("Weekdays at 6:52 AM") && G.includes("Weekly on Mondays at 6:47 AM")).toBe(true);
    expect(G.includes("I'd change its time to 7:56 AM, a few minutes before 8")).toBe(true);
    const W = flat(read(skillPath("weekly-pacing-review")));
    expect(/A minute off the hour \(the jitter rule\)/.test(W) && /never sets one on :00 or :30/.test(W)).toBe(true);
    expect(/The time in the proposal line is the time created, minute for minute/.test(W)).toBe(true);
  });
});

describe("File names: <account-slug>-<kind>-<as-of date><letter>", () => {
  const chat = (name: string, d = load(), work = mkdtempSync(path.join(tmpdir(), "chat-"))) => {
    mkdirSync(path.join(work, "exports/.preview"), { recursive: true });
    mkdirSync(path.join(work, "out"), { recursive: true });
    writeFileSync(path.join(work, "exports/.preview/dashboard.json"), JSON.stringify(d));
    const r = spawnSync("python3", ["-S", RENDER, "exports/.preview/dashboard.json", "--finalize", name, "--outdir", "out"], { cwd: work, encoding: "utf8" });
    return { r, work, files: readdirSync(path.join(work, "out")).sort() };
  };
  test("the renderer refuses any other name in chat, and a name already handed over, naming the next letter", () => {
    for (const bad of ["dashboard-2026-10-08", "acme-dashboard-2026-10-08", "acme-dashboard-2026-10-09a", "beta-dashboard-2026-10-08a", "acme-board-2026-10-08a"]) {
      const { r } = chat(bad);
      expect(r.status, bad).toBe(2);
      expect(r.stderr.includes("a page handed over is named acme-dashboard-2026-10-08<letter>"), bad).toBe(true);
    }
    const first = chat("acme-dashboard-2026-10-08a");
    expect(first.r.status, first.r.stderr).toBe(0);
    expect(first.files).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md"]);
    const again = chat("acme-dashboard-2026-10-08a", load(), first.work);
    expect(again.r.status).toBe(2);
    expect(again.r.stderr.includes("a rebuild takes the next letter, acme-dashboard-2026-10-08b")).toBe(true);
    const b = chat("acme-dashboard-2026-10-08b", load(), first.work);
    expect(b.r.status, b.r.stderr).toBe(0);
    expect(b.files).toEqual(["acme-dashboard-2026-10-08a.html", "acme-dashboard-2026-10-08a.md", "acme-dashboard-2026-10-08b.html", "acme-dashboard-2026-10-08b.md"]);
  });
  test("the slug: lower case, other characters a hyphen", () => {
    const d = load();
    d.meta.account.name = "Blue Fern";
    d.meta.as_of = "2026-10-08";
    expect(chat("blue-fern-dashboard-2026-10-08a", d).r.status).toBe(0);
    expect(chat("blue fern-dashboard-2026-10-08a", d).r.status).toBe(2);
  });
  test("the rule of record and every kind: dashboard, board, trend, hand-off list, recap, settings, plan", () => {
    const S = flat(read(docPath("state")));
    expect(/File names\. Every file the brain hands over, in chat or into a folder, is named <account-slug>-<kind>-<as-of date><letter>\.<ext>/.test(S)).toBe(true);
    for (const k of ["dashboard", "board", "trend", "handoff-<team>", "recap", "settings", "plan"]) expect(S.includes(`${k}`), k).toBe(true);
    expect(/blue-fern-handoff-search-team-2026-10-22a\.md and \.\.\.22a\.csv; a rebuild the same day is \.\.\.22b/.test(S)).toBe(true);
    // A page is shown, never handed over: it has a name for the renderer's call and no file.
    expect(/A page has a name and no file: its name goes in the renderer's call, and no reply shows it\./.test(S)).toBe(true);
    expect(/\.pdf/.test(S), "no PDF file is named: the renderer makes none").toBe(false);
    expect(/acme-handoff-search-team-2026-10-08a\.md/.test(flat(read(skillPath("handoff-list"))))).toBe(true);
    expect(/acme-recap-2026-10-08a\.md/.test(flat(read(skillPath("recap"))))).toBe(true);
    expect(/<account-slug>-settings-<as-of date><letter>\.md/.test(flat(read(docPath("settings"))))).toBe(true);
    expect(/attribution-settings-/.test(read(docPath("settings")))).toBe(false);
    expect(/acme-plan-2026-10-08a\.md/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("goldens: every file handed over follows the rule; a same-day rebuild takes the next letter", () => {
    const NAME = /\b[a-z0-9]+(?:-[a-z0-9]+)*-(?:dashboard|board|trend|handoff-[a-z0-9-]+|recap|settings|plan)-\d{4}-\d{2}-\d{2}[a-z]\.(?:html|md|pdf|json|csv)\b/;
    for (const f of ["recap.board-page.md", "handoff-list.chat.md", "handoff-list.search-team.md"]) {
      const g = noComments(read(goldenPath(f))).replace(/exports\/\.preview\/[\w.-]+/g, ""); // the preview is not a file handed over
      const files = [...g.matchAll(/\b[\w.-]+\.(?:html|pdf|csv|json)\b|\b[\w-]+-\d{4}-\d{2}-\d{2}[a-z]?\.md\b/g)].map((m) => m[0]);
      expect(files.length, f).toBeGreaterThan(0);
      for (const x of files) expect(NAME.test(x), `${f}: ${x}`).toBe(true);
    }
    // A page is shown, never handed over: the dashboard's replies name no file, and a rebuild points at the page above.
    const g = noComments(read(golden("dashboard", "dashboard.dtc.md")));
    expect(/acme-dashboard-|\.html\b|\.pdf\b/.test(g), "no page file is named").toBe(false);
    expect(g.includes("rebuilt on the same reads' dates. The earlier page, above in this conversation, is unchanged.")).toBe(true);
  });
});

describe("A page is shown, never handed over: no file named, no PDF", () => {
  test("the dashboard reply names no file; asked for a PDF, it draws the page and gives the one no-file line", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/The reply follows the first line of the tool's result \(step 3 there\): when the page was shown, one line saying what it is and its period, naming no file; when it was not, that step's line/.test(D)).toBe(true);
    expect(/No file: the page is shown in the conversation and is not handed over, and neither is its markdown twin/.test(D)).toBe(true);
    const g = read(golden("dashboard", "dashboard.dtc.md"));
    const pdf = g.slice(g.indexOf("## In Claude chat, as a PDF"), g.indexOf("## Where the app shows no inline page"));
    expect(/acme-dashboard-|\.html\b|\.pdf\b/.test(pdf), "no file is claimed").toBe(false);
    expect(pdf.includes("Here's your dashboard for Sep 2 to Oct 1, 2026. The page is shown here in the conversation only; it can't be downloaded, printed or saved as a PDF yet.")).toBe(true);
    expect(pdf.includes("To save a PDF"), "the browser line needs a file the customer does not have").toBe(false);
  });
  test("the dashboard skill: no file of a page is handed over, and the brain never makes one in the renderer's place", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/no file of a page is handed over for now, and the brain never makes one in the renderer's place\./.test(D)).toBe(true);
    expect(D.includes("The page is shown here in the conversation only; it can't be downloaded, printed or saved as a PDF yet.")).toBe(true);
    expect(/Never install a PDF tool, never fetch one, never write the page out by hand\./.test(D)).toBe(true);
    expect(/wkhtmltopdf|WeasyPrint|Chromium/.test(D)).toBe(false);
  });
});

describe("The label on figures the reporting connection computes", () => {
  const NEW = "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard";
  const OLD = /from Attribution's\s+reporting\s+connection;\s+the\s+dashboard\s+does\s+not\s+show/;
  test("one fixed label, everywhere it appears; the old wording is gone from every carrier", () => {
    expect(CONNECTION_LABEL).toBe(NEW);
    const carriers = [docPath("output-formatting"), skillPath("new-vs-returning-split"),
      skillPath("weekly-pacing-review"), RENDER_PATH,
      ...goldenNames().map((f) => goldenPath(f))];
    for (const f of carriers) expect(OLD.test(read(f).replace(/the earlier wording \("[^"]*"\)/g, "")), f).toBe(false); // the contract quotes it once, as history
    for (const f of [golden("cohort-payback-review", "cohort-payback-review.2024-04_2024-07.md"), golden("break-even-payback-by-channel", "break-even-payback-by-channel.2026-03_2026-07.md"),
      golden("briefing", "briefing.question-led.2026-Q3.md"), golden("weekly-pacing-review", "weekly-pacing-review.2024-07-14.md"), golden("recap", "recap.2026-10-20.md")])
      expect(read(f).includes(`(${NEW})`), f).toBe(true);
    expect(read("plugin/evals/new-vs-returning/graders/first-use-label.md").includes("reporting connection, not by the brain; not shown in the Attribution dashboard")).toBe(true);
  });
  test("the dashboard's appendix says the first-time CAC is the connection's, not the brain's", () => {
    const r = render(load());
    expect(decode(r.html).includes(`First-time CAC is ${NEW}.`)).toBe(true);
  });
  test("new vs returning: the label on its figures, and one sentence before the table in the session's first output", () => {
    const g = read(golden("new-vs-returning-split", "new-vs-returning-split.acme-2026-10-11.md"));
    expect(g.includes("### By channel (as served)\n\nEvery figure in this table is served by Attribution's reporting connection; the brain's own calculations are marked.\n\n| Channel")).toBe(true);
    expect(g.includes(`CAC (New) and First-Time ROAS are ${NEW}.`)).toBe(true);
    const N = flat(read(skillPath("new-vs-returning-split")));
    expect(/The label says who computed it: these are served columns/.test(N) && /The first output of this skill in a session also carries one sentence directly before the table/.test(N)).toBe(true);
  });
  test("the served note: quoted, and the phrase once per output in place of the per-figure label", () => {
    const g = noComments(read(golden("cohort-payback-review", "dashboard-hidden.served-note.md")));
    expect(g.includes(NEW)).toBe(false);
    expect(g.split("computed by Attribution's reporting connection, not by the brain").length - 1).toBe(1);
    expect(/The brain quotes the note/.test(flat(read(docPath("output-formatting")))) && /not by the brain" once per output, in place of the per-figure label/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
});

describe("The record and the version", () => {
  test("package.json and package-lock.json carry the same version", () => {
    expect(JSON.parse(read("package.json")).version).toBe(JSON.parse(read("package-lock.json")).version);
  });
});
