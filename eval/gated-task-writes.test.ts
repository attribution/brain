import { describe, expect, test } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readCapabilities } from "../scripts/build-capability-map.js";
import { bannedOnSurface } from "./helpers/jargon.js";
import { docPath, goldenNames, goldenPath, skillPath, withTopics } from "../scripts/plugin-paths.js";

// A gated write on a scheduled task; the first reply ends on the question: the close's
// scheduling check list-only, every task tool call in the audit line, the reply before the yes reordered, the
// briefing's status words from the renderer, the payback line, standing lines and the one pointer, the mailto note.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (p: string) => withTopics(readFileSync(path.join(REPO_ROOT, p), "utf8"), p);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const golden = (n: string) => read(goldenPath(n));
const HELP = "Need help? Ask me 'what can you do'.";
const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
/** The parts of a golden, split at "## Part" / "## Case" headings. */
const parts = (g: string) => g.split(/^## (?:Part|Case) /m).slice(1);
/** The task tool calls a golden part records, from its "Task tool calls this turn" comment. */
const calls = (p: string) => (p.match(/<!-- Task tool calls this turn: ([^>]*?) -->/) ?? [])[1] ?? "";

describe("The violation: an offer is shown and waits; listing tasks never changes them", () => {
  test("rule 11 carries the sentence in the rules file", () => {
    for (const f of CARRIERS) {
      const t = flat(read(f));
      expect(/An offer is shown and waits; listing tasks never changes them:/.test(t), f).toBe(true);
      expect(/a task is created or changed only (in a turn whose customer message is a yes to the exact change the brain showed in its previous turn|on a yes to the exact change shown the turn before)/.test(t), f).toBe(true);
      expect(/every task tool call is named in that turn's audit line/.test(t), f).toBe(true);
    }
  });
  test("the briefing's close is list-only, in those words, and its offer is shown, then waits", () => {
    const B = flat(read(skillPath("briefing")));
    expect(/List only(?: \([^)]*\))?: the close may call the task-listing tool and nothing else\./.test(B)).toBe(true);
    expect(/The update and create tools are called only in a turn whose customer message is a yes to a change the brain showed in its previous turn \(name, cadence, time, notifications, and the exact prompt before and after/.test(B)).toBe(true);
    expect(/is offered, never changed: show, then wait for yes\./.test(B)).toBe(true);
  });
  test("weekly pacing: every offer shows, then waits for yes; the existing weekly task is no longer 'offered the change' in one line", () => {
    const W = flat(read(skillPath("weekly-pacing-review")));
    expect(/Show, then wait for yes \(the ask-then-write rule in \.\.\/\.\.\/always-on\.md\)\. Every offer in steps 1, 3, 4 and 5 shows the change and waits/.test(W)).toBe(true);
    expect(/listing tasks never changes them\./.test(W) && /they write exactly what was shown/.test(W)).toBe(true);
    expect(/An existing weekly task made before this run is offered the change: show, then wait for yes/.test(W)).toBe(true);
    expect(/its prompt now and its prompt after \(the skill's own words, "and build the dashboard", never a rewording\)/.test(W)).toBe(true);
    expect(/offered the change the way a setting change is \(step 5\): one line naming it/.test(W)).toBe(false);
    expect(/with each prompt shown now and after \(show, then wait for yes\)/.test(W)).toBe(true);
    expect(/Tasks found: show, then wait for yes(?: \([^)]*\))?: each task's name, cadence, time and notification setting with its prompt now and after/.test(flat(read(docPath("settings"))))).toBe(true);
  });
  test("every task tool call is in the audit line: the rule and its three forms", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/Scheduled-task calls \(the ask-then-write rule in \.\.\/\.\.\/always-on\.md\)\. Every call to the scheduling tool is named in the audit line of the turn that made it/.test(F)).toBe(true);
    for (const s of ['"Audit: tasks: listed 2; no change"', `"Audit: tasks: updated 'Acme weekly briefing' prompt on your yes"`, '"Audit: tasks: no call; nothing changed on your no"'])
      expect(F.includes(s), s).toBe(true);
  });
  const G = golden("scheduled-task.offer-and-yes.md");
  const [p1, p2, p3] = parts(G);
  test("golden part 1: the close lists and offers; no task tool beyond the listing; the change shown before and after; no question", () => {
    expect(calls(p1)).toBe("list_scheduled_tasks (1). No other task tool.");
    const s = noComments(p1);
    expect(s.includes("**Acme weekly briefing**, Weekly on Mondays at 6:47 AM, with a push notification when each run finishes.")).toBe(true);
    const now = s.match(/Its prompt now: "([^"]+)"/)![1];
    const after = s.match(/Its prompt after: "([^"]+)"/)![1];
    expect(after).toBe(`${now.replace(/\.$/, "")}, and build the dashboard.`);
    expect(s.includes("Say yes to this change and I'll make it; nothing else in the task changes, and nothing changes until you do.")).toBe(true);
    expect(/\?/.test(s.replace(/^\d - [^\n]*\n/, ""))).toBe(false); // section 7's heading stays the beat's one question
    expect(s.includes("`Audit: tasks: listed 2; no change`")).toBe(true);
    expect(/Updated|Created/.test(s)).toBe(false);
  });
  test("golden part 2: the yes; the update writes exactly the prompt shown; the audit line names the write", () => {
    expect(/^\*\*The customer:\*\* Yes/m.test(p2)).toBe(true);
    expect(calls(p2).startsWith("update_scheduled_task (1), the prompt only, to the text shown in Part 1")).toBe(true);
    const shown = noComments(p1).match(/Its prompt after: "([^"]+)"/)![1];
    expect(noComments(p2).includes(`its prompt now reads "${shown}"`)).toBe(true);
    expect(noComments(p2).includes("`Audit: tasks: updated 'Acme weekly briefing' prompt on your yes`")).toBe(true);
  });
  test("golden part 3: the no; no task tool called; nothing changed, said in the audit line", () => {
    expect(/^\*\*The customer:\*\* No/m.test(p3)).toBe(true);
    expect(calls(p3)).toBe("none.");
    expect(/Updated|Created/.test(noComments(p3))).toBe(false);
    expect(noComments(p3).includes("`Audit: tasks: no call; nothing changed on your no`")).toBe(true);
  });
  test("every golden turn that writes a task follows a yes and carries the write's audit line; every listing carries one", () => {
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      const t = noComments(golden(g));
      if (!/scheduled task|Scheduled tasks/i.test(t)) continue;
      // A write said to the customer ("Created **X**", "Updated **X**") is a task write in these goldens.
      for (const m of t.matchAll(/^(Created|Updated) \*\*([^*]+)\*\*/gm)) {
        const before = t.slice(0, m.index);
        const lastCustomer = [...before.matchAll(/^\*\*(?:The customer|Customer):\*\* (.*)$/gm)].pop();
        expect(lastCustomer && /^Yes/.test(lastCustomer[1]), `${g}: ${m[0]} follows a yes`).toBe(true);
        const nextTurn = t.slice(m.index).split(/^\*\*(?:The customer|Customer):\*\*|^## /m)[0];
        expect(new RegExp(`Audit: tasks: (created|updated) [^\`]*'${m[2]}'[^\`]* on your yes`).test(nextTurn), `${g}: ${m[0]} names the write in its audit line`).toBe(true);
      }
    }
    for (const g of ["scheduled-task.create-on-yes.md", "settings.change-with-tasks.md", "scheduled-run.weekly-dashboard.md", "briefing.flag-and-close.dtc.md"])
      expect(/`Audit: tasks: listed \d+; no change`/.test(golden(g)), g).toBe(true);
  });
  test("the offers in the existing goldens show each prompt before and after", () => {
    for (const g of ["settings.change-with-tasks.md", "scheduled-run.weekly-dashboard.md"]) {
      const t = noComments(golden(g));
      const nows = t.match(/Its prompt now: "/g) ?? [];
      const afters = t.match(/Its prompt after: "/g) ?? [];
      expect(nows.length, g).toBe(2);
      expect(afters.length, g).toBe(2);
    }
  });
});

describe("The reply before the yes ends on the question", () => {
  test("rule 10 in the rules file: the order, the question last with the name and id, the briefing statement folded in", () => {
    for (const f of CARRIERS) {
      const t = flat(read(f));
      expect(/the reply before the yes carries only(?: these lines)?,? in (?:this )?order:/i.test(t), f).toBe(true);
      expect(t.includes(`Is Acme (project 1234) the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.`), f).toBe(true);
    }
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = flat(read(f));
      expect(/last, the identity question with the briefing statement folded into it, repeating the name and id so the yes is unambiguous/.test(t), f).toBe(true);
      expect(t.includes(`"..., with your question answered inside it; say no and I'll show you how to switch." when they asked one`), f).toBe(true);
      expect(t.includes(`the question ends "Say yes and I'll show you what I can do for this account; say no and I'll show you how to switch."`), f).toBe(true);
    }
  });
  test("orientation: the connection line opens, the question closes", () => {
    const O = flat(read(skillPath("orientation")));
    // Since 6(b2): the first-contact gate's words, in the rules file; orientation points there.
    expect(/last, the identity question with the briefing statement folded into it/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/The reply before the yes is the first-contact gate's \(\.\.\/\.\.\/always-on\.md, The reply before the yes\)/.test(O)).toBe(true);
    expect(/The reply before the yes is, in order(?: \([^)]*\))?: A2's connection line, A3's access line, the settings line, the New-here line when it applies(?: \([^)]*\))?, the help line/.test(O)).toBe(true);
  });
  const REPLIES: [string, string][] = [
    ["first-contact.opening-phrase.md", "Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch."],
    ["first-contact.question-led.md", "Say yes and I'll study your marketing and give you one briefing, with your question answered inside it; say no and I'll show you how to switch."],
    ["first-contact.what-can-you-do.md", "Say yes and I'll show you what I can do for this account; say no and I'll show you how to switch."],
  ];
  /** The reply before the yes: from its heading to the next customer or section marker. */
  const replyOf = (t: string) => {
    const from = t.indexOf("**Before the yes");
    const rest = t.slice(t.indexOf("\n", from) + 1);
    return rest.split(/^\*\*(?:A variant|After the yes|The customer)|^## /m)[0].trim();
  };
  test("goldens: the question is the last line, repeats the name and id, and is the reply's one question", () => {
    const replies: string[] = REPLIES.map(([g]) => replyOf(golden(g)));
    for (const p of parts(golden("settings.mismatched-block.md"))) replies.push(replyOf("**Before the yes" + p.slice(p.indexOf("**Before the yes") + 16)));
    for (const p of parts(golden("first-contact.saved-account.md")).slice(1, 3)) replies.push(p.slice(p.indexOf("**The reply")).split("\n").slice(1).join("\n").trim());
    expect(replies.length).toBe(8);
    for (const r of replies) {
      const ls = r.split("\n").map((l) => l.trim()).filter(Boolean);
      const last = ls[ls.length - 1];
      expect(/^Is \*\*[^*]+ \(project \d+\)\*\* the account you want to analyze\? Say yes and I'll /.test(last), last).toBe(true);
      expect((r.replace(HELP, "").match(/\?/g) ?? []).length, r).toBe(1); // the help line is not counted
      expect(/^Connected to \*\*|^Your settings in this chat are for /.test(ls[0]), ls[0]).toBe(true);
      expect(/the account you want/.test(ls[0]), "the first line asks nothing").toBe(false);
    }
    for (const [g, end] of REPLIES) expect(replyOf(golden(g)).endsWith(end), g).toBe(true);
  });
  test("the saved-account statement first, then the access line, the help line and the working line; the scheduled-run statement unchanged", () => {
    const c1 = parts(golden("first-contact.saved-account.md"))[0];
    const r = c1.slice(c1.indexOf("**The reply")).split("\n").slice(1).map((l) => l.trim()).filter(Boolean);
    expect(r[0]).toBe("Connected to **Acme (project 1234)**, the account saved in your setup, signed in as maria@acme.example.");
    expect(r[1]).toBe("This connection can run every analysis in the brain.");
    expect(r[2]).toBe(HELP);
    expect(r[3].startsWith("Studying your last few settled weeks")).toBe(true);
    expect(r.length).toBe(4);
    expect(/the account you want to analyze/.test(c1)).toBe(false);
    for (const f of CARRIERS) expect(/the working line(?: on its own line)? after the help line/.test(flat(read(f))), f).toBe(true);
    // The statement's place is the rules file's (CARRIERS above); orientation points at it.
    expect(/Where the statement goes and what a mismatch says are the first-contact gate's/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(golden("scheduled-run.md").includes("the account named in this scheduled task.")).toBe(true);
  });
});

describe("The briefing's status words come from the renderer", () => {
  const B = flat(read(skillPath("briefing")));
  test("the skill: the renderer runs the rules, never the brain's own copy; the audit text; what happens when it cannot run", () => {
    expect(/The renderer runs them, never the brain(?: \([^)]*\))?\. The status words come only from running the renderer's status mode over the session's rows\. The brain never re-implements the rules in its own code/.test(B)).toBe(true);
    expect(B.includes(`"the page's status rules, run by the renderer, over [R4] campaign and ad-group rows, [R5] recent spend, [R6] presence"`)).toBe(true);
    expect(/the audit line says "status rules not run", the briefing carries no status words/.test(B)).toBe(true);
    expect(/the session's own code tool cannot stand in for the renderer/.test(B)).toBe(true);
    expect(/labeled the brain's calculation with the inputs named \("the brain's calculation: the page's status rules over \[R4\]/.test(B)).toBe(false);
  });
  test("golden: the audit line names the renderer; without it, 'status rules not run' and no status words", () => {
    const [ran, notRun] = parts(golden("briefing.status-rules.dtc.md"));
    expect(ran.includes("`Audit: status words · the page's status rules, run by the renderer, over [R4] campaign and ad-group rows, [R5] recent spend, [R6] presence`")).toBe(true);
    expect(/brain's calculation over \[R4\]|not the page renderer/.test(ran)).toBe(false);
    expect(notRun.includes("status rules not run")).toBe(true);
    expect(/held for tracking|\bzero\b|stopped spending/i.test(notRun.replace(/`Audit:[^`]*`/g, "").replace("The hold, zero and stopped tests were not run here", ""))).toBe(false);
  });
});

describe("The payback line names first visits", () => {
  test("the cohort skill's line, the map, the README list and both Quickstarts say new visitors, never new customers", () => {
    const { lines } = readCapabilities();
    expect(lines.find((c) => c.id === "payback")!.ability).toBe("Payback: how long each month's new visitors take to earn back what you spent");
    for (const f of [docPath("capability-map"), "plugin/attribution-brain/QUICKSTART.md", "docs/quickstart/plugin.md",
      goldenPath("what-can-you-do.dtc.md"), goldenPath("first-contact.what-can-you-do.md")]) {
      expect(read(f).includes("each month's new customers take"), f).toBe(false);
      expect(read(f).includes("each month's new visitors take"), f).toBe(true);
    }
  });
});

describe("Standing lines and the one pointer", () => {
  const STANDING = [/^I can give you this plan as a file to keep/, /^For your boss I can write a short recap; for each team, a hand-off list/,
    /^(?:I can run a morning check for you|Your morning check and weekly briefing are already scheduled|You already have the morning check)/];
  const { pointers } = readCapabilities();
  const VARIABLE = [...new Set(pointers.map((p) => p.line)), "Your search spend is large enough to check keyword by keyword; ask me for the keyword leak report."];
  test("the rule: standing lines are not pointers; one variable line at most; never a repeat of the close's own offer", () => {
    const F = flat(read(docPath("output-formatting")));
    expect(/Standing lines are not pointers(?: \([^)]*\))?\. A close's standing lines are the plan-file line/.test(F)).toBe(true);
    expect(/the plan-file line, the recap and hand-off list line \(the briefing's\) and the scheduled-task line: they appear by their own rules and never count as a pointer or crowd one out/.test(F)).toBe(true);
    expect(/The pointer is the one variable line beside them, and a close carries at most one\. It never repeats an offer the same close already makes/.test(F)).toBe(true);
    expect(/A close that already makes the row's offer .* has made its pointer/.test(F)).toBe(false);
    expect(/its one pointer is the keyword leak offer \(step 13\), when its condition holds/.test(flat(read(skillPath("briefing"))))).toBe(true);
    const M = flat(read(docPath("capability-map")));
    expect(/The close's standing lines \(the plan-file line, the recap and hand-off list line, the scheduled-task line\) are not pointers/.test(M)).toBe(true);
    expect(/has made its pointer/.test(M)).toBe(false);
  });
  test("every golden close carries at most one pointer, standing lines excluded", () => {
    for (const g of goldenNames().filter((x) => x.endsWith(".md"))) {
      for (const p of noComments(golden(g)).split(/^## /m)) {
        const ls = p.split("\n").map((l) => l.trim());
        const standing = ls.filter((l) => STANDING.some((r) => r.test(l))).length;
        const variable = VARIABLE.reduce((k, v) => k + ls.filter((l) => l.includes(v)).length, 0);
        expect(variable, `${g}: one pointer at most (standing lines: ${standing})`).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("The login renders as a mailto link in the app", () => {
  test("no golden or skill wraps the login in a link of the brain's own", () => {
    for (const g of ["first-contact.opening-phrase.md", "first-contact.question-led.md", "first-contact.saved-account.md"])
      expect(/mailto:|\]\(mailto/.test(golden(g)), g).toBe(false);
    expect(bannedOnSurface(golden("scheduled-task.offer-and-yes.md"))).toEqual([]);
  });
});

// The version check moved to the run that bumps it (eval/b2b-briefing-and-page.test.ts).
