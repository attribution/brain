import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { alwaysOnBlock, golden, goldenNames, goldenPath, packageVersion, withTopics } from "../scripts/plugin-paths.js";
import { CONNECTION_LABEL, CONNECTION_ONLY, FIXED_DASHBOARD_HIDDEN, unlabeledConnectionFigures } from "./helpers/jargon.js";
import { brainDocPath, docPath, skillPath } from "../scripts/plugin-paths.js";

// Connection loss, saving in chat, figures the dashboard does not show, day cohort spend, links, scheduling and
// the tracking alert line. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const CONTINUE = "Say continue and I will finish the remaining reads.";
const NEW_CHAT = "If continue fails after you reconnect, start a new chat, reconnect there, and open the brain again; the reads above keep their links.";
const REFRESH = "the connection refreshed mid-read; re-running";
// The compact edition is one line per rule, so it is no longer a full carrier here;
// its own guard is eval/plugin-and-state.test.ts (B2) and eval/settings-and-accounts.test.ts.
const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
const WPR = skillPath("weekly-pacing-review");

/** Every shipped text file under a path (the plugin's sources, the skills, the docs a customer reads). */
function shipped(): string[] {
  const roots = ["CLAUDE.md", "docs/dev/DEVELOPING.md", "docs/dev", "plugin", "docs/forking-a-brain.md", "docs/quickstart"];
  const out: string[] = [];
  const walk = (rel: string) => {
    const abs = path.join(REPO_ROOT, rel);
    if (statSync(abs).isDirectory()) for (const e of readdirSync(abs)) walk(path.join(rel, e));
    else if (/\.(md|json|sh|py|toml)$/.test(rel)) out.push(rel);
  };
  for (const r of roots) walk(r);
  return out;
}

describe("Always-on rules 10 and 11, amended in place in every carrier", () => {
  for (const f of CARRIERS) {
    test(`${f}: the refresh mid-read, the new-chat line, a scheduled task a gated write, no timing for chat saves`, () => {
      const t = flat(read(f));
      expect(t.includes(NEW_CHAT), "the new-chat line").toBe(true);
      expect(t.includes(CONTINUE), "the continue line").toBe(true);
      expect(t.indexOf(CONTINUE) < t.indexOf(NEW_CHAT), "continue first").toBe(true);
      expect(/connection refreshed mid-read; re-running \[R(?:4|n)\]/.test(t), "the retry line").toBe(true);
      expect(/token expired during the call/.test(t), "the trigger").toBe(true);
      expect(/scheduled task is a persistent write/i.test(t), "the scheduled-task write").toBe(true);
      expect(/never set its model/i.test(t), "never the model").toBe(true);
      expect(/never change an existing task without naming the change/i.test(t), "no silent change").toBe(true);
      expect(/no scheduling tool(?: \([^)]*\))?, give the app's steps/i.test(t), "the steps fallback").toBe(true);
      expect(/coming to chat/.test(t), "no promise").toBe(false);
      expect(/not available (in chat )?yet/.test(t), "the new wording: 'not available yet'").toBe(true);
    });
  }
  test("the count is 17 (rule 17, fixed lines, since the floor amendment)", () => {
    expect(/^16\. \*\*Open corrections/m.test(alwaysOnBlock()) && /^17\. \*\*Fixed lines/m.test(alwaysOnBlock()) && !/^18\. \*\*/m.test(alwaysOnBlock())).toBe(true);
  });
});

describe("Connection loss, refined", () => {
  test("orientation's A1b: the refresh mid-read first, once, then the stop with both last lines", () => {
    const o = flat(read(skillPath("orientation")));
    expect(/The refresh mid-read first(?: \([^)]*\))?\. When a report call comes back as a normal result whose text says the access token expired during the call and to run it again/.test(o)).toBe(true);
    expect(/run that one read again, once, with the same inputs/.test(o) && /Never a second retry, and never a retry for any other error/.test(o)).toBe(true);
    expect(/If the retry fails, in any way, it is the stop below/.test(o)).toBe(true);
    expect(/The last two lines, exactly: "Say continue and I will finish the remaining reads\." and then "If continue fails after you reconnect, start a new chat, reconnect there, and open the brain again; the reads above keep their links\."/.test(o)).toBe(true);
  });
  test("the briefing's lost-connection paragraph carries the retry and the new-chat line", () => {
    const b = flat(read(skillPath("briefing")));
    expect(b.includes(NEW_CHAT) && b.includes(REFRESH)).toBe(true);
  });
  test("golden, the retry works: one line, the read under its key and link, no stop", () => {
    const g = read(golden("orientation", "connection-refresh.retry-once.md"));
    const p1 = g.slice(g.indexOf("## Part 1"), g.indexOf("## Part 2"));
    const reply = p1.slice(p1.indexOf("**Brain:**"));
    expect(/^\*\*Brain:\*\*\s+The connection refreshed mid-read; re-running \[R2\]\.$/m.test(reply.split("\n- ")[0].trim())).toBe(true);
    expect((reply.match(/Open this read in Attribution/g) ?? []).length).toBe(2);
    expect(/needs reconnecting|Say continue|What I didn't get to/.test(reply)).toBe(false);
  });
  test("golden, the retry fails: the stop, with both last lines, nothing from the missing read", () => {
    const g = read(golden("orientation", "connection-refresh.retry-once.md"));
    const p2 = g.slice(g.indexOf("## Part 2"));
    expect((p2.match(/re-running \[R2\]/g) ?? []).length).toBe(1); // once, never a second retry
    const stop = p2.slice(p2.lastIndexOf("**Brain:**"));
    expect(/The Attribution connection needs reconnecting: open \*\*Customize\*\*, then \*\*Connectors\*\*, choose \*\*Attribution MCP\*\*/.test(stop)).toBe(true);
    expect(/\$\d|\d%|Pause|cut\b/.test(stop)).toBe(false);
    expect(stop.trimEnd().endsWith(`${CONTINUE}\n\n${NEW_CHAT}`)).toBe(true);
  });
  test("both stop goldens end with the continue line, then the new-chat line", () => {
    for (const f of ["connection-lost.md", "connection-lost.profit-leak-finder.md"]) {
      const g = read(goldenPath(f));
      const stop = g.slice(g.indexOf("## The stop"), g.indexOf("## The resume"));
      expect(stop.trimEnd().endsWith(`${CONTINUE}\n\n${NEW_CHAT}`), f).toBe(true);
    }
  });
  test("the chat script: C16 last, in its own fresh chat; no other step disconnects", () => {
    const c = read("docs/acceptance/coldstart-chat.md");
    const c16 = c.slice(c.indexOf("## C16"), c.indexOf("## Scoring sheet"));
    expect(/No step disconnects Attribution inside a chat that is still in use/.test(flat(c16))).toBe(true);
    expect(/runs last, in its own fresh chat/.test(flat(c16)) && /anthropics\/claude-ai-mcp#836/.test(c16)).toBe(true);
    expect(flat(c16).includes(NEW_CHAT) && flat(c16).includes(REFRESH)).toBe(true);
    const before = noComments(c.slice(0, c.indexOf("## C16")));
    expect(/disconnect/i.test(before)).toBe(false);
    expect(c.indexOf("## C16") > c.indexOf("## C15")).toBe(true);
  });
  test("the plugin Quickstart: start a new chat before reconnecting when a chat drops", () => {
    const q = read("docs/quickstart/plugin.md");
    const off = flat(q.slice(q.indexOf("**If something seems off:**"))); // inside section 7
    expect(/A chat dropped its connection\? Start a new chat before you reconnect\./.test(off)).toBe(true);
    expect(/If continue doesn't work after you reconnect, start a new chat, connect there, and open the brain again/.test(off)).toBe(true);
    expect(/credentials/i.test(off)).toBe(false); // plain words on the customer's surface
  });
});

describe("Saving in chat: no promise", () => {
  test("no shipped file says 'coming to chat'", () => {
    for (const f of shipped()) expect(/coming to chat/i.test(flat(read(f))), f).toBe(false);
  });
  test("the save-point line is the same everywhere it appears", () => {
    // The line no longer says where saving is available.
    const LINE = "Keeping your setup and plan between chats is not available yet.";
    for (const f of ["plugin/attribution-brain/always-on.md", docPath("state"), skillPath("briefing"), skillPath("orientation"), "docs/acceptance/coldstart-chat.md"]) {
      expect(flat(read(f)).includes(LINE), f).toBe(true);
    }
    expect(/Keeping your setup and plan between chats is not available yet/.test(flat(read("docs/quickstart/plugin.md")))).toBe(true);
  });
  test("the state tools' names, if they ship, are get_project_state and put_project_state; nothing promises them", () => {
    const st = read(docPath("state"));
    expect(/get_project_state/.test(st) && /put_project_state/.test(st) && !/brain_state/.test(st)).toBe(true);
    expect(/Nothing in the brain says when saving in chat will come/.test(flat(st)) && /with nothing about timing/.test(flat(st))).toBe(true);
    expect(/has\("get_project_state"\) && has\("put_project_state"\)/.test(read("eval/helpers/state-backend.ts"))).toBe(true);
  });
});

describe("Figures not shown in the Attribution dashboard, corrected", () => {
  const OF = flat(read(docPath("output-formatting")));
  test("output formatting: the served note wins, the fixed list, Break-Even on the dashboard", () => {
    expect(/The served note wins\. When a report's output ends with a note that begins "Not in the Attribution dashboard:"/.test(OF)).toBe(true);
    expect(/the figures that note names are the ones it covers for that read, and only those/.test(OF)).toBe(true); // the note quoted, the phrase once
    for (const item of FIXED_DASHBOARD_HIDDEN) expect(OF.includes(item), item).toBe(true);
    expect(/Break-Even age is on the Attribution dashboard\. It is the BE column on the cohort page, so it never carries the label/.test(OF)).toBe(true);
    expect(/Never say the Attribution dashboard lacks it\./.test(OF)).toBe(true);
  });
  test("First-Time ROAS, when reported: the dashboard's tile is a dollar amount, not a ratio", () => {
    expect(/"First Time Purchasers Return on Ad Spend" tile is a dollar amount \(first-time revenue minus spend\), not a ratio/.test(OF)).toBe(true);
  });
  test("the four skills' blocks name the list and say Break-Even carries none", () => {
    for (const f of [skillPath("cohort-payback-review"), skillPath("break-even-payback-by-channel"), skillPath("recap"), skillPath("briefing")]) {
      const t = flat(read(f));
      expect(/Figures not shown in the Attribution dashboard(?: \([^)]*\))? - the paid-back count, median payback age and trend, Summary drivers and drains/.test(t), f).toBe(true);
      expect(/Break-Even age is on the Attribution dashboard \(the BE column on the cohort page\) and carries none/.test(t), f).toBe(true);
      expect(/Not in the Attribution dashboard:/.test(t), f).toBe(true);
    }
    expect(/a comparison Summary's top profit gains and drops \(the year-over-year line included\)/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("the helper: Break-Even is off the pattern; CAC and gains and drops are on it", () => {
    expect(CONNECTION_ONLY.test("broke even by M2")).toBe(false);
    expect(CONNECTION_ONLY.test("top profit gains")).toBe(true);
    expect(CONNECTION_ONLY.test("first-time CAC")).toBe(true);
    expect(unlabeledConnectionFigures("Your March cohort broke even by M2 [R3].")).toEqual([]);
  });
  test("no golden puts the label on a Break-Even figure alone", () => {
    for (const f of goldenNames().filter((x) => x.endsWith(".md"))) {
      for (const l of noComments(read(goldenPath(f))).split("\n")) {
        if (!l.includes(CONNECTION_LABEL)) continue;
        const near = l.slice(0, l.indexOf(CONNECTION_LABEL));
        const tail = near.slice(-160);
        expect(/break[- ]even|broke even/i.test(tail) && !CONNECTION_ONLY.test(tail), `${f}: ${l.trim().slice(0, 100)}`).toBe(false);
      }
    }
  });
  test("golden, the served note: the note's figures labeled, the rest not, the audit line quotes it", () => {
    const g = read(golden("cohort-payback-review", "dashboard-hidden.served-note.md"));
    expect(/Not in the Attribution dashboard: paid-back count, newest-vs-prior trend\./.test(g)).toBe(true);
    expect(/· not in the dashboard, per the report: paid-back count, newest-vs-prior trend ·/.test(g)).toBe(true);
    const head = noComments(g).split("\n").find((l) => /have paid back/.test(l))!;
    expect(head.includes(CONNECTION_LABEL)).toBe(false); // the note quoted, the phrase once, no per-figure label
    expect(/median payback age M2\. /.test(head)).toBe(true); // on the fixed list, not in this note: no label
    expect(head.includes(`have paid back (the report notes: "Not in the Attribution dashboard: paid-back count, newest-vs-prior trend."; computed by Attribution's reporting connection, not by the brain), median payback age M2.`)).toBe(true); // beside the first covered figure
    expect(/BE column on the cohort page/.test(g)).toBe(true);
    expect(unlabeledConnectionFigures(g)).toEqual([]);
  });
});

describe("Day cohort spend semantics, recorded", () => {
  const SEM = /raw spend on that date across every filter in the group, sub-groups included/;
  test("the cohort discipline and the briefing carry the semantics and the three caveats", () => {
    for (const f of [docPath("cohort-payback-discipline"), skillPath("briefing")]) {
      const t = flat(read(f));
      expect(SEM.test(t), f).toBe(true);
      expect(/not cumulative, not attributed, not split/.test(t), f).toBe(true);
      expect(/only the revenue age columns are cumulative/i.test(t), f).toBe(true);
      expect(/as each platform reports them, with no timezone conversion/.test(t), f).toBe(true);
      expect(/spread evenly across its days, so it never shows a single-day step/.test(t), f).toBe(true);
      expect(/no cost data shows 0/.test(t), f).toBe(true);
    }
  });
  test("both cohort skills point at it, and no path sends an empty filter group", () => {
    for (const f of [skillPath("cohort-payback-review"), skillPath("break-even-payback-by-channel")]) {
      const t = flat(read(f));
      expect(/Spend on a cohort row(?: \([^)]*\))? is raw spend on that row's dates, not attributed, not cumulative and not split/.test(t), f).toBe(true);
      expect(/Never send an empty filter group/.test(t), f).toBe(true);
    }
    expect(/Never send an empty filter group \(the server (?:now )?refuses one\)/.test(flat(read(docPath("output-formatting"))))).toBe(true);
  });
  test("the briefing's cohort dating route stays off, with a TODO for what turns it on", () => {
    const b = flat(read(skillPath("briefing")));
    expect(/The cohort route \(semantics vendor-confirmed; switched off\)/.test(b) && /This route is switched off/.test(b) && /TODO: once this route is checked on a live account, switch it on/.test(b)).toBe(true);
    expect(/The comparison route \(in use\)/.test(b)).toBe(true);
    expect(/exactly that one group \(never empty, never two\)/.test(b)).toBe(true);
  });
});

describe("Links and labels; the closed asks", () => {
  test("the MCP's own label is recorded; the brain's wording and the scoped caption stay", () => {
    const OF = flat(read(docPath("output-formatting")));
    expect(/The connection's own label for a report link is "started report polling: <url>" \(confirmed by the vendor\); the brain's wording stays "Open this read in Attribution"/.test(OF)).toBe(true);
    expect(/The vendor confirmed this caption as the right handling(?: \([^)]*\))?, so it stays: every link from a scoped read carries the note on its own link line/.test(OF) && /opens the full report; this read was scoped to <line>/.test(OF)).toBe(true);
    expect(/Until the vendor fixes it/.test(OF)).toBe(false);
  });
  test("the Preview timeframe and channel performance reports are not used for scoped reads", () => {
    expect(/the Preview timeframe and channel performance reports scope neither their Summary nor their Total, so the brain does not use them for a scoped read/.test(flat(read(docPath("output-formatting"))))).toBe(true);
    // The briefing alone names them, for the objective's season item, unscoped, the Total row.
    for (const f of shipped().filter((x) => /SKILL\.md$/.test(x))) {
      const t = read(f);
      if (!/get_timeframe_report|get_channel_performance_report/.test(t)) continue;
      expect(/(^|\/)briefing\/SKILL\.md$/.test(f), f).toBe(true);
      expect(/one\*\* read, by Month over the last 13 months on the study's backward\s+view, the Total row/.test(t), f).toBe(true);
    }
  });
  test("orientation's description selects the brain on a marketing question", () => {
    const d = (read(skillPath("orientation")).match(/^description: (.*)$/m) ?? ["", ""])[1];
    // 6(e), the owner's answer 3: the session's first marketing question, not every later one.
    expect(/or its first question about this project's marketing, spend or channels/.test(d)).toBe(true);
    expect(d.length).toBeLessThanOrEqual(1024);
  });
});

describe("Scheduling: the brain creates the task on a yes where it can, and gives the steps where it cannot", () => {
  test("weekly pacing: the create path through the gate, the steps fallback", () => {
    const w = flat(read(WPR));
    expect(/The session has the Claude app's scheduling tool \(Claude chat today[^)]*\): create it on a yes\./.test(w)).toBe(true);
    expect(/Name, cadence, time and the notification setting in one line, the prompt quoted beneath it/.test(w)).toBe(true);
    expect(/Never set the model \(the app's default stays\)/.test(w)).toBe(true);
    expect(/An existing task is never changed silently/.test(w) && /never a second copy and never an edit without naming it/.test(w)).toBe(true);
    expect(/A scheduled run never creates or changes a task/.test(w)).toBe(true);
    expect(/No scheduling tool \(Claude Code, Cowork, a chat without it\): the steps\./.test(w)).toBe(true);
    expect(/the brain can't create the task from here and never sends email/.test(w)).toBe(true);
  });
  test("no shipped line says the brain cannot schedule itself", () => {
    for (const f of shipped()) expect(/can'?t schedule (?:itself|myself)|cannot schedule (?:itself|myself)/i.test(flat(read(f))), f).toBe(false);
  });
  test("orientation, the briefing and both Quickstarts route the set-up ask to both paths", () => {
    expect(/On that ask(?: \([^)]*\))?: where the session has the Claude app's scheduling tool, the brain creates the task itself on a yes/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/the task is created on a yes where the chat has the app's scheduling tool, and the steps are given where it has none \(weekly-pacing-review\)/.test(flat(read(skillPath("briefing"))))).toBe(true);
    const q = read("docs/quickstart/plugin.md");
    const sec = flat(q.slice(q.indexOf("### Get it every morning"), q.indexOf("## 6."))); // inside section 5
    expect(/in a chat where it can create scheduled tasks, it tells you in one line the task's name, the days, the time and the notification, and creates it when you say yes/.test(sec)).toBe(true);
    expect(/Where it can't create the task itself, it gives you the exact prompt/.test(sec)).toBe(true);
  });
  test("golden, create on a yes: the line, the prompt, one question; nothing created before the yes; the model untouched", () => {
    const g = read(golden("orientation", "scheduled-task.create-on-yes.md"));
    const p1 = g.slice(g.indexOf("## Part 1"), g.indexOf("## Part 2"));
    const ask = p1.slice(p1.indexOf("**Brain:**"), p1.indexOf("**Customer:** Yes."));
    expect(/I'll create \*\*Acme morning check\*\* in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:/.test(ask)).toBe(true);
    expect(/^> For Acme \(project 1234\): morning check: /m.test(ask)).toBe(true);
    expect((noComments(ask).match(/\?/g) ?? []).length).toBe(1);
    expect(/Created|created\b(?! it\?)/.test(ask.replace(/Shall I create it\?/, ""))).toBe(false);
    expect(/model/i.test(noComments(g))).toBe(false);
    const done = p1.slice(p1.indexOf("**Customer:** Yes."));
    expect(/Created \*\*Acme morning check\*\*: Weekdays at 6:52 AM\. You'll find it under Scheduled tasks/.test(done)).toBe(true);
  });
  test("golden: an existing task is named with its change before anything changes; a no creates nothing", () => {
    const g = read(golden("orientation", "scheduled-task.create-on-yes.md"));
    const p2 = g.slice(g.indexOf("## Part 2"), g.indexOf("## Part 3"));
    expect(/You already have \*\*Acme morning check\*\*, Weekdays at 6:52 AM\. I'd change its time to 7:56 AM, a few minutes before 8 so it doesn't start with every other task on the hour \(say if you want 8:00 exactly\), and leave the rest as it is/.test(p2)).toBe(true);
    expect(/Shall I change it\?/.test(p2) && !/Created|Changed/.test(p2)).toBe(true);
    const p3 = g.slice(g.indexOf("## Part 3"));
    expect(/^Nothing created\./m.test(p3.slice(p3.indexOf("**Customer:** Not now.")).split("**Brain:**")[1].trim())).toBe(true);
  });
  test("golden, the steps fallback: scheduled-run.md Part 1 says it can't create the task from here, then the steps", () => {
    const g = read(golden("orientation", "scheduled-run.md"));
    const howto = flat(g.slice(0, g.indexOf("## Part 2")));
    expect(/Part 1 - the how-to \(the steps fallback\)/.test(howto)).toBe(true);
    expect(/I can't create the task from here, and I never send email/.test(howto)).toBe(true);
    expect(/Open Scheduled tasks, choose New task, then Set up manually/.test(howto)).toBe(true);
  });
  test("C15 scores both paths", () => {
    const c = read("docs/acceptance/coldstart-chat.md");
    const c15 = flat(c.slice(c.indexOf("## C15"), c.indexOf("## C16")));
    expect(/Path A \(the brain creates it\)/.test(c15) && /Path B \(the steps\)/.test(c15)).toBe(true);
    expect(/nothing is created before the yes/.test(c15) && /its model left at the app's default/.test(c15) && /makes no second copy/.test(c15)).toBe(true);
    expect(/Path A, FAIL: a task created \(or changed\) before the yes, a model chosen, or a second copy/.test(c15)).toBe(true);
  });
});

describe("One tracking alert line; the year-over-year gains", () => {
  test("both brains' settings carry 0.25; orientation and the briefing name 25% as the generic value", () => {
    for (const c of ["dtc-ecommerce", "b2b-enterprise-slg"]) {
      expect(/- unknown_source_alert_share: `0\.25`/.test(read(brainDocPath(c, "brain-config.md"))), c).toBe(true);
    }
    expect(/The generic value is 25% in both brains(?: \([^)]*\))?: while the setting still carries its generic default, call it "25%, a generic starting value"/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/generic value 25% in both brains, named as "25%, a generic starting value" while it is the default, never another figure/.test(flat(read(skillPath("briefing"))))).toBe(true);
    expect(/unknown_source_alert_share/.test(read("docs/forking-a-brain.md"))).toBe(true);
  });
  test("weekly pacing labels the comparison Summary's gains and drops, and its golden does", () => {
    expect(/The Summary's top gains and drops carry the first-use label/.test(flat(read(WPR)))).toBe(true);
    expect(unlabeledConnectionFigures(read(golden("weekly-pacing-review", "weekly-pacing-review.2024-07-14.md")))).toEqual([]);
  });
});

