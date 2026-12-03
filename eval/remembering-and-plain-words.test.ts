import { describe, expect, test } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bannedOnSurface, customerSurface, unexplainedFirstUse, snakeCaseInConfigPreview, productsNamedFromEvents, comparisonsMissingTo, testsOnHeldLines, type PlanItem } from "./helpers/jargon.js";
import { brainDocPath, docPath, golden, goldenNames, goldenPath, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Remembering through the gate, plain words and the saved account. Presence anchors on
// source files plus checks over the goldens, in the style of the other guards:
// whitespace-collapsed, markup-insensitive.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");

function readUtf8(rel: string): string {
  return withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
}
function flat(s: string): string {
  return s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
}
function goldens(): { name: string; text: string }[] {
  return goldenNames()
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({ name: f, text: readFileSync(path.join(REPO_ROOT, goldenPath(f)), "utf8") }));
}

// A first-person claim that something was kept for later. Allowed only after
// the gate: a preview ("Nothing is saved until you say yes") and then a
// customer yes, both earlier in the same golden.
export const SAVED_CLAIM =
  /\bI(?:'ve| have)? (?:saved|remembered|noted)\b|\bI'm saving\b|\bso I don't lose\b|\bI'll remember\b|\binto later sessions\b|^Saved to your\b/im;

export function unGatedSavedClaims(text: string): string[] {
  const bad: string[] = [];
  const lines = text.split("\n");
  let previewSeen = false;
  let yesAfterPreview = false;
  for (const line of lines) {
    if (/Nothing is saved until you say yes|write nothing until you say yes/i.test(line)) previewSeen = true;
    if (previewSeen && /^\*\*Customer:\*\*.*\byes\b/i.test(line)) yesAfterPreview = true;
    if (SAVED_CLAIM.test(line) && !yesAfterPreview) bad.push(line.trim());
  }
  return bad;
}

describe("A1. Remembering is writing", () => {
  const CR = flat(readUtf8(docPath("config-resolution")));
  const OF = flat(readUtf8(docPath("output-formatting")));

  test("config-resolution: the two stores, the banned words, no other store, what goes where", () => {
    expect(/Remembering is writing/.test(CR)).toBe(true);
    expect(/exactly two places to remember anything between sessions: the local setup file and the plan ledger/.test(CR)).toBe(true);
    expect(/Never say a thing is "saved", "remembered", "noted for next time"/.test(CR)).toBe(true);
    expect(/not Claude Code's own memory/.test(CR)).toBe(true);
    expect(/Your business section/.test(CR) && /Changes you made section/.test(CR)).toBe(true);
    expect(/A standing instruction is obeyed in the session whether or not it is saved/.test(CR)).toBe(true);
  });

  test("the ledger gains a Changes-you-made section, buyer-attested, K- ids", () => {
    expect(/\(d\) Changes you made\. Changes the customer reports making/.test(CR)).toBe(true);
    expect(/K-YYYYMMDD-NN/.test(CR) && /BUYER-ATTESTED/.test(CR)).toBe(true);
  });

  test("output-formatting: saved means written", () => {
    expect(/Saved means written/.test(OF) && /"I can save", "nothing is saved until you say yes"/.test(OF)).toBe(true);
  });

  for (const brain of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
    test(`${brain} config: the Your business section, empty, gate-only`, () => {
      const c = readUtf8(brainDocPath(brain, "brain-config.md"));
      expect(/## Your business \(the customer's own words, saved only through the gate\)/.test(c)).toBe(true);
      for (const f of ["business_goals", "seasonal_plan", "standing_instructions", "judging_rules", "order_subtypes"]) {
        expect(new RegExp(`- ${f}:\\s+\`\\[\\]\``).test(c), `${brain}: ${f} missing or not empty`).toBe(true);
      }
    });
  }

  test("orientation loads the saved standing instructions before the first read", () => {
    const o = flat(readUtf8(skillPath("orientation")));
    expect(/Load the customer's own rules\. When the local setup file has a Your business section/.test(o)).toBe(true);
    expect(/before the first report read and obey them all session/.test(o)).toBe(true);
  });

  test("no golden claims a save before a preview and a customer yes", () => {
    for (const g of goldens()) {
      expect(unGatedSavedClaims(g.text), `${g.name}: a save claimed without the gate`).toEqual([]);
    }
  });

  test("the claim check catches two ungated save claims and passes the gated form", () => {
    expect(unGatedSavedClaims("I'm saving this context so I don't lose it.").length).toBe(1);
    expect(unGatedSavedClaims("I've saved that rule so it carries into later sessions.").length).toBe(1);
    expect(unGatedSavedClaims("Nothing is saved until you say yes.\n**Customer:** Yes, save it.\nSaved to your setup file: the rule.")).toEqual([]);
  });
});

describe("A3. The customer's basis comes first", () => {
  const BS = flat(readUtf8(docPath("basis-selection")));

  test("basis-selection step 0: named basis is primary, standing instructions obeyed, revenue setting checked before every read", () => {
    expect(/## 0\. The customer's basis comes first/.test(BS)).toBe(true);
    expect(/becomes the session's primary basis/.test(BS)).toBe(true);
    expect(/Before every read, check the view's revenue setting against the basis/.test(BS)).toBe(true);
    expect(/is not read until the customer says yes/.test(BS)).toBe(true);
    expect(/never describe what the other setting counts from its name/.test(BS)).toBe(true);
  });

  test("tie-breakers share the revenue setting; never missing sales from a name", () => {
    expect(/A tie-breaker lens shares the session basis's revenue setting/.test(BS)).toBe(true);
    expect(/Never narrate a channel as missing sales from its name/.test(BS)).toBe(true);
    expect(/offer to save it as an order sub-type/.test(BS)).toBe(true);
  });

  test("the briefing runs step 0 first and names applied standing instructions", () => {
    const b = flat(readUtf8(skillPath("briefing")));
    expect(/step 0 first/.test(b) && /names each standing instruction applied, in the customer's words/.test(b)).toBe(true);
  });

  test("golden: the differing-setting read is asked first, and the draft-order line is not called missing sales", () => {
    const g = readUtf8(golden("orientation", "standing-instructions.md"));
    expect(/uses a different revenue setting from the one you chose, so I haven't run it/.test(g)).toBe(true);
    const surface = customerSurface(g);
    expect(/I'm not treating it as missing sales/.test(surface)).toBe(true);
    expect(/missing (?:sales|orders)\b(?! or)/i.test(surface.replace(/not treating it as missing sales|never read that line as missing sales/g, ""))).toBe(false);
  });
});

describe("A4. Held offers", () => {
  test("output-formatting: held, repeated once as a statement, then dropped; declined never re-asked", () => {
    const of = flat(readUtf8(docPath("output-formatting")));
    expect(/Held offers(?: \([^)]*\))?\. A save offer the customer has not answered/.test(of)).toBe(true);
    expect(/Repeat it once, as a statement/.test(of) && /then drop it/.test(of)).toBe(true);
    expect(/Never re-ask an offer the customer declined/.test(of)).toBe(true);
  });

  test("golden: after the tour detour the offer comes back exactly once, as a statement", () => {
    const g = readUtf8(golden("orientation", "standing-instructions.md"));
    const tour = g.slice(g.indexOf("can you give me the quick tour"), g.indexOf("Yes, save it"));
    expect((tour.match(/Still open: I can save your rule/g) ?? []).length).toBe(1);
    expect(/Still open:[^\n?]*\?/.test(tour)).toBe(false);
  });
});

describe("A2. Plain words", () => {
  test("the lexicon catches 'adjudicate', 'leaf' and the analyst family", () => {
    expect(bannedOnSurface("**Plan** - adjudicate: won deals from every source").length).toBeGreaterThan(0);
    expect(bannedOnSurface("A leaf needs at least $25 of spend.").length).toBeGreaterThan(0);
    for (const w of ["below the materiality floor", "never an operand", "the deltas below", "Sign-flips: none",
      "Verdict-eligible losers", "the review rung", "(Signal 2)", "provisional", "on the same basis as [R2]",
      "the two never reconcile", "a data-instrumentation task", "triangulated", "a roll-up", "the default blanket_roas",
      "per shared/small-n-verdict-suppression"]) {
      expect(bannedOnSurface(w).length, w).toBeGreaterThan(0);
    }
  });

  test("the lexicon passes the plain forms, URLs and the export's column name", () => {
    for (const w of ["**Plan** - judge by: won deals", "A line needs at least $25 of spend.", "flipped from profit to loss",
      "that leaves you $200 short", "https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin", "keyed on week_start"]) {
      expect(bannedOnSurface(w), w).toEqual([]);
    }
  });

  test("output-formatting's translation table carries the adjudicate and leaf rows and the explained-once rule", () => {
    const of = flat(readUtf8(docPath("output-formatting")));
    expect(/\| adjudicate \| "judge by"/.test(of)).toBe(true);
    expect(/\| leaf \/ leaves \/ terminal units \| "line"/.test(of)).toBe(true);
    expect(/Marketer words kept, explained once\./.test(of)).toBe(true);
  });

  test("the Plan line template says judge by, never adjudicate", () => {
    const of = readUtf8(docPath("output-formatting"));
    expect(/\*\*Plan\*\* - judge by: <metric>/.test(of)).toBe(true);
    for (const f of [docPath("output-formatting"), docPath("decision-framework"), skillPath("orientation")]) {
      expect(/Plan\*\* - adjudicate|adjudicate what we have so far/.test(readUtf8(f)), f).toBe(false);
    }
  });

  test("every golden explains holdout and incrementality the first time each appears", () => {
    for (const g of goldens()) expect(unexplainedFirstUse(g.text), g.name).toEqual([]);
    expect(unexplainedFirstUse("Run a holdout test.").length).toBe(1);
    expect(unexplainedFirstUse("Run a holdout test, which keeps a region away from the ads as a comparison.")).toEqual([]);
  });
});

describe("A5. Quickstart and the working line", () => {
  test("time to first briefing says 10 to 15 minutes on a first run everywhere; never a couple of minutes", () => {
    // Since the floor amendment the working line's words are the rules file's; the briefing points at them.
    for (const f of ["plugin/attribution-brain/always-on.md", golden("orientation", "first-contact.question-led.md")]) {
      const t = flat(readUtf8(f));
      expect(/couple of minutes/.test(t), f).toBe(false);
      expect(/10 to 15 minutes on a first run/.test(t), f).toBe(true);
    }
  });

  test("the briefing batches independent reads and the composed skill reads", () => {
    const b = flat(readUtf8(skillPath("briefing")));
    expect(/every read that does not depend on another goes out in one parallel batch/.test(b)).toBe(true);
    expect(/the composed SKILL\.md files are read in one parallel batch too/.test(b)).toBe(true);
  });
});

describe("Topline first", () => {
  const B = flat(readUtf8(skillPath("briefing")));

  test("the briefing: 10 report calls, the two topline reads reserved, the recent-change read before payback", () => {
    expect(/At most 10 report calls and 4 metadata calls/.test(B)).toBe(true);
    expect(/2\. the topline against the same period last year/.test(B) && /3\. the topline against the prior period/.test(B)).toBe(true);
    expect(/Priorities 1-6 are reserved/.test(B)).toBe(true);
    expect(B.indexOf("7. the recent-change read") < B.indexOf("8. payback")).toBe(true);
  });

  test("the briefing: topline first, both comparisons, paid against unpaid by the code tool, the no-data line", () => {
    expect(/Topline first, then diagnose\. Section 3 opens with the whole business/.test(B)).toBe(true);
    expect(/against the prior period and the same period last year \(seasonality\)/.test(B)).toBe(true);
    expect(/paid against unpaid revenue is a code-tool split/.test(B)).toBe(true);
    expect(/Attribution shows no data for the same period last year, so I compare with the prior period only/.test(B)).toBe(true);
    expect(/never narrate it as a collapse/.test(B)).toBe(true);
  });

  for (const g of ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md", "topline.dtc-no-last-year.md"]) {
    test(`${g}: section 3 opens with the whole business, cited to its comparison reads`, () => {
      const t = readUtf8(goldenPath(g));
      const s3 = t.slice(t.indexOf("## 3. What your data says"));
      const first = s3.split("\n").filter((l) => l.trim())[1];
      expect(/^\*\*Your whole (business|store) first, /.test(first), first).toBe(true);
      expect(/\[R\d+, R\d+\]:\*\*/.test(first)).toBe(true);
      expect(/the (quarter|four weeks) before/.test(first)).toBe(true);
      // Exact served figures; the paid split is the brain's sum, to the cent.
      expect(/Paid channels brought \$[\d,]+\.\d{2} of/.test(first) && /the brain's calculation/.test(first)).toBe(true);
    });
  }

  test("B2B goldens compare with the same quarter last year; the DTC golden says no data in one line", () => {
    expect(/the same quarter last year \(Jul 1 to Sep 30, 2025\)/.test(readUtf8(golden("briefing", "briefing.2026-Q3.md")))).toBe(true);
    const d = readUtf8(golden("briefing", "topline.dtc-no-last-year.md"));
    expect((d.match(/Attribution shows no data for the same four weeks last year, so I compare with the four weeks before only/g) ?? []).length).toBe(1);
    expect(/fell|dropped|collapse/i.test(customerSurface(d))).toBe(false);
  });
});

describe("Business context after the briefing; the recent-change check", () => {
  const B = flat(readUtf8(skillPath("briefing")));

  test("the briefing asks once after the briefing and routes the answer through the gate", () => {
    // Two-beat briefings ask in the beat 1 close; the context question stays for one-beat briefings.
    expect(/After a one-beat briefing: business context, once\./.test(B)).toBe(true);
    expect(/Two-beat briefings ask for context in the beat 1 close and skip this step/.test(B)).toBe(true);
    expect(/what have you changed recently, and what are your goals and seasonal plans for the next few months\?/.test(B)).toBe(true);
    expect(/Nothing is saved until you say yes/.test(B)).toBe(true);
  });

  test("the recent-change check: code-tool share against the config line, the statement form in a briefing", () => {
    expect(/The recent-change check\. Before prescribing on a line, check whether it may already have changed/.test(B)).toBe(true);
    expect(/recent_spend_change_share/.test(readUtf8(skillPath("briefing"))) && /\|A - B\| \/ B/.test(B)).toBe(true);
    // The flag stays; the brain dates the change and asks only why.
    expect(/flags the line\. Never prescribe on a flagged line as if it were untouched/.test(B)).toBe(true);
    expect(/Never ask the customer when a change happened/.test(B) && /was this you, and why\?/.test(B)).toBe(true);
  });

  test("both configs carry the recent-change line at 50%, loud-marked", () => {
    for (const c of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
      const t = readUtf8(brainDocPath(c, "brain-config.md"));
      expect(/- recent_spend_change_share:\s+`50%`\s+> NOTE — Generic/.test(t.replace(/\n\s*\n/g, "\n")), c).toBe(true);
    }
  });

  test("golden: the context question once; a reported change revises the plan; the entries previewed, nothing saved", () => {
    const g = readUtf8(golden("briefing", "after-briefing-context.md"));
    expect((g.match(/what have you changed recently, and what are your goals and seasonal plans/g) ?? []).length).toBe(1);
    expect(/you already cut it on Oct 1, so I've taken the trim out of the plan/.test(g)).toBe(true);
    expect(/Goal \(2026-10-08\): "hold paid return at 3x through Q4"/.test(g)).toBe(true);
    expect(/2026-10-01: "cut the Google 'Shopping - All Products' budget in half"/.test(g)).toBe(true);
    expect(unGatedSavedClaims(g)).toEqual([]);
  });

  test("the B2B golden's recent-change read clears the lines the plan touches, with its code-tool shares", () => {
    const g = readUtf8(golden("briefing", "briefing.2026-Q3.md"));
    expect(/\[R8\] Has anything just changed: the last 14 days against the 14 before, by channel/.test(g)).toBe(true);
    expect(/Nothing the plan touches changed sharply in the last two weeks/.test(g)).toBe(true);
    expect(/C14 recent spend change \[R8\]/.test(readUtf8("eval/synthetic-fixtures/briefing/code-tool.md"))).toBe(true);
  });
});

describe("B10. The Monday summary", () => {
  const W = flat(readUtf8(skillPath("weekly-pacing-review")));
  const LINE = "Monday summary: my last 7 days against the 7 before and the same week last year.";

  test("weekly-pacing-review: the last-year read, the shape, no file, the offer, both routes, the exact line", () => {
    expect(/## The Monday summary(?: \([^)]*\))? A short weekly summary the customer can run every Monday/.test(W)).toBe(true);
    expect(/the same seven weekdays a year earlier \(A's dates minus 364 days, by the code tool/.test(W)).toBe(true);
    expect(/It writes no file itself/.test(W)).toBe(true);
    expect(/the brain can't create the task from here and never sends email/.test(W)).toBe(true); // where it has no scheduling tool
    // The folder route's local routine is retired.
    expect(/open Routines, choose New routine, pick Local/.test(W)).toBe(false);
    expect(W.includes(LINE)).toBe(true);
  });

  test("the briefing: the Monday form after the yes, the DTC-only offer", () => {
    const b = flat(readUtf8(skillPath("briefing")));
    expect(/10b\. The Monday form \(DTC\)/.test(b) && b.includes(LINE)).toBe(true);
    expect(/The scheduled check offer \(B2B\)/.test(b)).toBe(true); // B2B offers the weekly briefing only
    for (const g of ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) {
      expect(/summary every Monday/.test(readUtf8(goldenPath(g))), `${g} is B2B: no Monday offer`).toBe(false);
    }
  });

  test("golden: says it can't schedule or email, gives the exact line, compares both weeks, writes nothing", () => {
    const g = readUtf8(golden("orientation", "monday-summary.md"));
    expect(/I can't create the task from here, and I never send email/.test(g)).toBe(true);
    expect(g.includes(`> For Acme (project 1234): ${LINE}`)).toBe(true); // the short form names the account
    expect((g.match(/the week before \[R1\] and .{0,40}the same week last year \[R2\]/g) ?? []).length).toBe(3);
    expect(/If you want this saved as a file, ask me and I'll show you exactly what I'd write\./.test(g)).toBe(true);
    expect(unGatedSavedClaims(g)).toEqual([]);
  });

  test("no golden promises to email, send, or run itself", () => {
    const PROMISE = /\b(?:I'll|I will) (?:email|send|run (?:this|it) (?:every|each))\b|\bemail(?:ed)? (?:you|it to you)\b|\bI'll remind you\b/i;
    for (const g of goldens()) expect(PROMISE.test(customerSurface(g.text)), g.name).toBe(false);
  });
});

describe("B11. Keyword leak report", () => {
  const K = flat(readUtf8(skillPath("keyword-leak-report")));
  const G = readUtf8(golden("keyword-leak-report", "keyword-leak-report.dtc.md"));

  test("the skill: long window, the customer's judging rules, fell off from served changes, same-text never called waste", () => {
    expect(/runnable shared skill, brain-agnostic by design/i.test(K)).toBe(true);
    expect(/keyword leak window days/.test(K) || /keywordleakwindowdays/.test(K)).toBe(true);
    expect(/zero on the money event and zero on every measure a judging rule adds for it, each counted on its stored setup/.test(K)).toBe(true);
    expect(/Served changes only; nothing recomputed/.test(K)).toBe(true);
    expect(/never call them duplicates that waste money/.test(K)).toBe(true);
    expect(/pause test, never a cut/.test(K)).toBe(true);
    expect(/Never infer a line's match type, intent or brand status from its name/.test(K)).toBe(true);
  });

  test("both configs carry the search patterns and the keyword fields, loud-marked", () => {
    for (const c of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
      const t = readUtf8(brainDocPath(c, "brain-config.md"));
      for (const f of ["search_channel_patterns", "keyword_leak_window_days", "keyword_leak_offer_spend_share", "handoff_offer_min_items"]) {
        expect(t.includes(`- ${f}:`), `${c}: ${f}`).toBe(true);
      }
    }
  });

  test("golden: the leads rule keeps a corporate keyword off and says so; zeros are a pause test; duplicates a question", () => {
    expect(/Kept off by your rule: "corporate watch gifts"/.test(G) && /you judge corporate keywords on leads too/.test(G)).toBe(true);
    expect(/Pause-test the three keywords with no orders or leads for 30 days - as a test, not a cut/.test(G)).toBe(true);
    expect(/Whether these compete depends on their match settings, which I can't see/.test(G)).toBe(true);
    expect(/\bcut (?:them|it|these)\b/i.test(customerSurface(G))).toBe(false);
    expect(/Attribution is not responsible for recommendations/.test(G), "not the session's first analysis: no repeated warranty").toBe(false);
  });

  test("the briefing offers it when search spend is material; the B2B golden carries the offer", () => {
    expect(/The keyword leak offer\. When search spend is at least/.test(flat(readUtf8(skillPath("briefing"))))).toBe(true);
    expect(/ask me for the keyword leak report/.test(readUtf8(golden("briefing", "briefing.2026-Q3.md")))).toBe(true);
  });
});

describe("B12. Team hand-off lists", () => {
  const H = flat(readUtf8(skillPath("handoff-list")));
  const G = readUtf8(golden("handoff-list", "handoff-list.search-team.md"));

  test("the skill: items from this session, served figures with periods, one question each, both files previewed, Write tool", () => {
    expect(/runnable shared skill, brain-agnostic by design/i.test(H)).toBe(true);
    expect(/exports\/handoffs\/<account-slug>-handoff-<team>-<as-of date><letter>\.md/.test(H) && /exports\/handoffs\/<account-slug>-handoff-<team>-<as-of date><letter>\.csv/.test(H)).toBe(true); // the file-name rule
    expect(/write nothing until the customer says yes/.test(H)).toBe(true);
    expect(/A question, never an order/.test(H)).toBe(true);
    expect(/the warranty in full \(a file that leaves the session, (?:always-on rule 3|the warranty in \.\.\/\.\.\/always-on\.md)\)/.test(H)).toBe(true);
  });

  test("golden: both files shown whole before the yes; the markdown carries the warranty; nothing written yet", () => {
    expect(/```markdown[\s\S]*Attribution is not responsible for recommendations[\s\S]*```/.test(G)).toBe(true);
    expect(/```csv\nitem,channel,campaign,period,spend,result,change,question,read,link,section\n/.test(G)).toBe(true);
    expect(/Nothing is written until you say yes\./.test(G)).toBe(true);
    expect(unGatedSavedClaims(G)).toEqual([]);
  });

  test("golden: every CSV money value and count matches the keyword report it came from", () => {
    const src = readUtf8(golden("keyword-leak-report", "keyword-leak-report.dtc.md")).replace(/,/g, "");
    const csv = G.slice(G.indexOf("```csv"), G.indexOf("```", G.indexOf("```csv") + 6));
    for (const m of csv.matchAll(/\$[\d.]+/g)) expect(src.includes(m[0]), m[0]).toBe(true);
    expect((csv.trim().split("\n").length - 2)).toBe(5);
  });
});

describe("The saved account (always-on rule 10)", () => {
  const G = readUtf8(golden("orientation", "first-contact.saved-account.md"));
  const cases = G.split(/^## Case \d - /m).slice(1);

  test("orientation A2: the statement on a matching saved id; the question and the stop otherwise; the Monday session read-only", () => {
    const o = flat(readUtf8(skillPath("orientation")).replace(/^> ?/gm, ""));
    // Since 6(b2) the saved account's reading and statement are the first-contact gate's, in the rules file.
    expect(/The saved account is the first-contact gate's \(\.\.\/\.\.\/always-on\.md, The saved account\)/.test(o)).toBe(true);
    expect(/the account saved in your setup\./.test(flat(readUtf8("plugin/attribution-brain/always-on.md")))).toBe(true);
    // A2 keeps the statement as printed text (the owner's ruling, 6(b2)), so it stays guarded where it is kept.
    expect(/Connected to \[project name\] \(project \[id\]\), the account saved in your setup\./.test(o)).toBe(true);
    // Since the floor amendment (items 9 and 10) the mismatch and the Monday session are the rules file's.
    const ao = flat(readUtf8("plugin/attribution-brain/always-on.md"));
    expect(/Any mismatch \(a different id, or a saved name that is not the live one\), or no saved id, keeps the question and the stop/.test(ao)).toBe(true);
    expect(/writes nothing and acts on no save offer: it reads, reports, and ends with the summary's save statement/.test(ao)).toBe(true);
    expect(/the read-only Monday session and a scheduled run/.test(o)).toBe(true);
  });

  test("golden case 1: a matching saved account is a statement, no question, and the study starts", () => {
    expect(/the account saved in your setup/.test(cases[0])).toBe(true);
    // The help line's "?" is not a question the customer answers.
    expect(/\?/.test(cases[0].replace("Need help? Ask me 'what can you do'.", ""))).toBe(false);
    expect(/Studying your last few settled weeks/.test(cases[0])).toBe(true);
  });

  test("golden case 2: a mismatch asks, stops, and names the saved account", () => {
    expect(/That isn't the account saved in your setup \(Acme, project 1234\)/.test(cases[1])).toBe(true);
    expect((cases[1].replace("Need help? Ask me 'what can you do'.", "").match(/\?/g) ?? []).length).toBe(1);
    expect(/Studying/.test(cases[1])).toBe(false);
  });

  test("golden case 3: nothing saved keeps the question and the stop", () => {
    expect(/Is \*\*Acme \(project 1234\)\*\* the account you want to analyze\?/.test(cases[2]) && !/Studying/.test(cases[2])).toBe(true);
  });

  test("the Monday routine runs past the identity line with a saved account, and never writes", () => {
    const w = flat(readUtf8(skillPath("weekly-pacing-review")));
    // The scheduled-task how-to replaced the routine's own wording; the run still never writes.
    // Read-only but for one write, a settled re-check's outcome.
    expect(/on a scheduled run the brain writes nothing but the outcome of a re-check that settled/.test(w) && /A scheduled run is read-only \((?:always-on rule 11|the ask-then-write rule in \.\.\/\.\.\/always-on\.md)\): no file, no offer to save/.test(w)).toBe(true);
    expect(/Each run still starts by asking you to confirm the account/.test(w)).toBe(false);
    const m = readUtf8(golden("orientation", "monday-summary.md"));
    expect(/Connected to \*\*Acme \(project 1234\)\*\*, the account saved in your setup\./.test(m)).toBe(true);
  });
});

describe("The ledger's 'judged on' label", () => {
  test("the template shows 'judged on:', and the contract reads the old label too", () => {
    const cr = readUtf8(docPath("config-resolution"));
    expect(/^- judged on: <metric>/m.test(cr)).toBe(true);
    expect(/^- adjudicating metric:/m.test(cr)).toBe(false);
    expect(/Older plans carry it as\s+`adjudicating metric:`; read either label as the same field/.test(cr)).toBe(true);
  });

  test("an old-format plan still loads: its 'adjudicating metric' field reads as 'judged on'", async () => {
    const { ledgerJudgedOn } = await import("./helpers/jargon.js");
    const old = readUtf8("eval/synthetic-fixtures/recap/plan.local.md");
    expect(/^- adjudicating metric:/m.test(old), "the fixture is the old format").toBe(true);
    const entry = old.slice(old.indexOf("### T-"));
    expect(ledgerJudgedOn(entry)).toMatch(/^won deals from every source in the segment, plus the Unknown-Source share, same view \/ model \/ event/);
    expect(ledgerJudgedOn("- judged on: orders from every source")).toBe("orders from every source");
  });
});

describe("Hand-off list size", () => {
  test("the skill defaults to 10 sorted by spend, with the 'N more' line", () => {
    const h = flat(readUtf8(skillPath("handoff-list")));
    expect(/default to 10, sorted by spend, highest first/.test(h)).toBe(true);
    expect(/<N> more are available; ask for the full list\./.test(h)).toBe(true); // a statement, not a question
  });

  test("golden: 10 items, spend descending, then the 'N more' line", () => {
    const g = readUtf8(golden("handoff-list", "handoff-list.capped.md"));
    const spends = [...g.matchAll(/^\d+\. .* - \$([\d,]+\.\d\d) spent/gm)].map((m) => Number(m[1].replace(/,/g, "")));
    expect(spends.length).toBe(10);
    expect([...spends].sort((a, b) => b - a)).toEqual(spends);
    expect(/^4 more are available; ask for the full list\.$/m.test(g)).toBe(true);
  });
});

describe("Cohort view judgment", () => {
  const PAYBACK_RULED_OUT = "  - **Payback:** none of your lenses shows what a month's spend went on to earn across all orders, so I can't say how long your spend takes to pay back. Your two spend-forward lenses count corporate form submissions and Spring Sale products only.";

  test("payback ruled out by a setting the cohort report ignores fails the check; the corrected reading passes", async () => {
    const { paybackRuledOutByIgnoredSetting } = await import("./helpers/jargon.js");
    expect(paybackRuledOutByIgnoredSetting(PAYBACK_RULED_OUT).length).toBe(1);
    expect(paybackRuledOutByIgnoredSetting("- **Payback:** every spend month from October 2025 to September 2026 earned back its spend in its first month [R6].")).toEqual([]);
  });

  test("no golden rules payback out because of a setting the cohort report ignores", async () => {
    const { paybackRuledOutByIgnoredSetting } = await import("./helpers/jargon.js");
    for (const g of goldens()) expect(paybackRuledOutByIgnoredSetting(g.text), g.name).toEqual([]);
  });

  test("the briefing's payback step checks the relevance table's cohort column before ruling a view out", () => {
    const b = flat(readUtf8(skillPath("briefing")));
    expect(/Judge that by the cohort column of the relevance table/.test(b)).toBe(true);
    expect(/a forward view is never ruled out for payback because of them/.test(b)).toBe(true);
    expect(/The Cohort report is revenue-only/.test(readUtf8(docPath("look-forward-attribution")))).toBe(true);
  });
});

describe("'leaves' as a verb is not jargon", () => {
  test("the verb passes; the noun still fails", () => {
    for (const ok of ["That leaves one gap: Shopping Campaign - Sharables had no spend.", "which leaves you $200 short", "It leaves the plan as written."]) {
      expect(bannedOnSurface(ok), ok).toEqual([]);
    }
    for (const bad of ["Pause the zero-return leaves first.", "restore the leaves and fix tracking", "(15 leaves; no dollar gate)", "These leaves are profitable.", "A leaf needs at least $25 of spend."]) {
      expect(bannedOnSurface(bad).length, bad).toBeGreaterThan(0);
    }
  });
});

describe("The saved-account line is said first", () => {
  const G = readUtf8(golden("orientation", "first-contact.saved-account.md"));
  const cases = G.split(/^## Case \d - /m).slice(1);
  const body = (c: string) => c.slice(c.indexOf("**The reply")).split("\n").slice(1).filter((l) => l.trim());

  test("orientation A2 and the briefing's checklist: the opening working line, the one exception above the label", () => {
    const o = flat(readUtf8(skillPath("orientation")));
    // Since the floor amendment (item 9) the statement's place and the one exception are the rules file's.
    const ao = flat(readUtf8("plugin/attribution-brain/always-on.md"));
    expect(/It is the first line of the session's first reply: the reply the customer reads opens with it, and it is written in that reply and nowhere earlier/.test(ao)).toBe(true);
    expect(/no report or other data tool is called before that reply is sent/.test(ao)).toBe(true);
    expect(/a saved-account first turn's text is likewise its reply alone, opening on the statement/.test(ao)).toBe(true);
    expect(/When the first visible output is the briefing itself, the statement is its first line, the one line allowed above its label/.test(ao)).toBe(true);
    expect(/Where the statement goes and what a mismatch says are the first-contact gate's/.test(o)).toBe(true);
    const b = flat(readUtf8(skillPath("briefing")));
    // The exception is the identity statement: the saved account's or a scheduled run's.
    expect(/The one allowed exception is the identity statement, in the first-contact gate's words: the saved-account statement when the saved setup's project id matches the connected account/.test(b)).toBe(true);
    expect(/or a scheduled run's statement \(\.\.\/\.\.\/always-on\.md, A scheduled run\)/.test(b)).toBe(true);
    expect(/A session that shows the account in neither place fails/.test(b)).toBe(true);
  });

  test("golden case 1: the statement opens the session; the working line follows the help line", () => {
    const lines = body(cases[0]);
    expect(/^Connected to \*\*Acme \(project 1234\)\*\*, the account saved in your setup/.test(lines[0])).toBe(true);
    expect(/Studying/.test(lines[0])).toBe(false);
    expect(/^Studying your last few settled weeks/.test(lines[lines.length - 1])).toBe(true);
  });

  test("golden case 4: the briefing as first output carries the statement as its one line above the label", () => {
    const lines = body(cases[3]);
    expect(/^Connected to \*\*Acme \(project 1234\)\*\*, the account saved in your setup\.$/.test(lines[0])).toBe(true);
    expect(/^> \*\*Analysis:\*\*/.test(lines[1])).toBe(true);
  });
});

describe("The setup-file preview in plain words", () => {
  const G = readUtf8(golden("orientation", "setup-preview.md"));
  const preview = G.slice(G.indexOf("**Brain:**"), G.indexOf("**Customer:** No"));

  test("config-resolution: one plain line per entry with its value, the statement, raw text on request", () => {
    const c = flat(readUtf8(docPath("config-resolution")));
    expect(/The setup-file preview(?: \([^)]*\))? is one plain-words line per entry, each with its exact value/.test(c)).toBe(true);
    expect(/Exactly these values are written to your setup file; nothing else changes\. Say 'show the file' to see the raw text\./.test(c)).toBe(true);
    expect(/No snake ?case key/i.test(c.replace(/_/g, " "))).toBe(true);
    expect(/Say 'show the file'/.test(flat(readUtf8(skillPath("orientation"))))).toBe(true);
  });

  test("golden: no snake_case key, no code fence, each line carries its value, the statement present", () => {
    expect(snakeCaseInConfigPreview(preview)).toEqual([]);
    expect(/```/.test(preview)).toBe(false);
    expect(/Your main measurement view: Net Revenue \(view 5678\)/.test(preview)).toBe(true);
    expect(/Exactly these values are written to your setup file; nothing else changes\. Say "show the file" to see the raw text\./.test(preview)).toBe(true);
  });

  test("failing case: a preview that shows a plain list, then the raw file, is caught", () => {
    const rawFile = "In plain words, it records:\n- your account (Acme, project 1234)\n\n```markdown\n- project_id:  `1234`\n- default_view_id:  `5678`\n```";
    expect(snakeCaseInConfigPreview(rawFile)).toEqual(["project_id", "default_view_id"]);
  });
});

describe("Any hold beats a test in the same briefing", () => {
  test("rule text: the briefing's prescribe step and the small-N doc generalize the tracking hold", () => {
    expect(flat(readUtf8(skillPath("briefing"))).includes("That section's ladder decides any line with spend and a zero first")).toBe(true); // 6(c): "any hold" is the ladder's second rung
    expect(/Any hold counts(?: \([^)]*\))?: a segment, or a parent above it, that the same briefing holds for any check/.test(flat(readUtf8(docPath("small-n-verdict-suppression"))))).toBe(true);
  });

  test("failing case: a channel's zero lines held for a lead-form check, then a pause test on one of them (synthetic names)", () => {
    const heldThenTested: PlanItem[] = [
      { n: 1, holds: [] },
      { n: 2, holds: ["LinkedIn: Acme"] },
      { n: 3, test: { line: "Thought Leadership 2026", parents: ["Brand Campaigns 2026", "LinkedIn: Acme"] } },
    ];
    expect(testsOnHeldLines(heldThenTested)).toEqual(["Thought Leadership 2026 (held by item 2)"]);
    const fixed: PlanItem[] = [heldThenTested[0], heldThenTested[1], { n: 3, test: { line: "Generic Search", parents: ["Google Ads"] } }];
    expect(testsOnHeldLines(fixed)).toEqual([]);
  });
});

describe("No product names from event names; comparisons name both ends", () => {
  test("rule text: output-formatting and the briefing's checklist", () => {
    const of = flat(readUtf8(docPath("output-formatting")));
    expect(/No product names from event names(?: \([^)]*\))?\. An event or field name that looks like a vendor's/.test(of)).toBe(true);
    expect(/A from\/to comparison names both ends/.test(of)).toBe(true);
    const b = flat(readUtf8(skillPath("briefing")));
    expect(/No product names from event names/.test(b) && /Comparisons name both ends/.test(b)).toBe(true);
  });

  test("failing case: a CRM product inferred from event names; passes when the customer named it", () => {
    const line = "In your CRM (HubSpot, going by your event names), deals keep their source.";
    expect(productsNamedFromEvents(line, "hi")).toEqual(["HubSpot"]);
    expect(productsNamedFromEvents(line, "We use HubSpot for deals.")).toEqual([]);
    expect(productsNamedFromEvents("In your CRM, deals keep their source.", "hi")).toEqual([]);
  });

  test("failing case: a from/to comparison with no 'to' figures", () => {
    expect(comparisonsMissingTo("Won revenue fell from about $3.70M while spend rose from about $43.2k [R3].").length).toBe(2);
    expect(comparisonsMissingTo("Revenue fell from about $3.70M to about $2.68M while spend rose from about $43.2k to about $48.1k [R3].")).toEqual([]);
  });

  test("goldens: no product named unasked, no one-ended comparison", () => {
    for (const g of goldens()) {
      expect(productsNamedFromEvents(g.text, ""), g.name).toEqual([]);
      expect(comparisonsMissingTo(g.text), g.name).toEqual([]);
    }
  });
});

// A backstop to the identity check: the account rides where the brain reliably writes, the
// briefing label and the plan-on-file line; the mismatch check stays the guard.
describe("The account in the label and the plan line", () => {
  const G = readUtf8(golden("orientation", "first-contact.saved-account.md"));
  const cases = G.split(/^## Case \d - /m).slice(1);

  test("templates: the label and the plan-on-file line name the account; the checklist accepts either place", () => {
    const b = readUtf8(skillPath("briefing"));
    expect(b.includes("> **Analysis: your marketing briefing for <Name> (project <id>)**<, the account saved in your setup>")).toBe(true);
    expect(/The label carries the account too \(the backstop\)/.test(flat(b))).toBe(true);
    expect(/A session that shows the account in neither place fails/.test(flat(b))).toBe(true);
    expect(readUtf8(skillPath("orientation")).includes("> **Your plan on file for <Name> (project <id>)** (saved <date>)")).toBe(true);
  });

  test("goldens: every briefing label names the account; case 5 carries the saved account in the label", () => {
    for (const f of ["briefing.2026-Q3.md", "briefing.question-led.2026-Q3.md"]) {
      expect(/^> \*\*Analysis: your marketing briefing for Acme \(project 1234\)\*\*/.test(readUtf8(goldenPath(f))), f).toBe(true);
    }
    expect(/Your plan on file for Acme \(project 1234\)/.test(cases[4])).toBe(true);
    expect(/your marketing briefing for Acme \(project 1234\), the account saved in your setup/.test(cases[4])).toBe(true);
  });

});
