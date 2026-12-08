import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { golden, goldenPath, withTopics } from "../scripts/plugin-paths.js";
import { docPath, skillPath } from "../scripts/plugin-paths.js";

// The scheduled-task steps, the connector's name, a scheduled run's last line, the Monday summary, the file offer in
// chat and the chat delivery wording. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
const noComments = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "");
const CONTINUE = "Say continue and I will finish the remaining reads.";
const NEW_CHAT = "If continue fails after you reconnect, start a new chat, reconnect there, and open the brain again; the reads above keep their links.";
const WPR = skillPath("weekly-pacing-review");

describe("The scheduled-task steps are the app's real flow", () => {
  const PLACES = [WPR, "docs/quickstart/plugin.md", "docs/acceptance/coldstart-chat.md"];
  for (const f of PLACES) {
    test(`${f}: Scheduled tasks, New task, Set up manually; Schedule; Weekdays and Weekly; Create; no approval step`, () => {
      const t = flat(noComments(read(f)));
      expect(/Scheduled tasks, (?:then |choose )?New task, (?:then )?Set up manually/.test(t), "the entry path").toBe(true);
      expect(/Schedule, (?:then )?(?:the frequency|Weekdays)/.test(t) || /Trigger: Schedule, Weekdays/.test(t), "the trigger").toBe(true);
      expect(/Weekdays/.test(t) && /Weekly/.test(t), "the frequencies").toBe(true);
      expect(/\bCreate\b/.test(t), "Create").toBe(true);
      expect(/run without approvals|Scheduled, then New|Scheduled > New|open Scheduled, choose New/i.test(t), "the old steps").toBe(false);
    });
  }
  test("weekly pacing: a Name per task, the instructions box, the reassurance, no connector step", () => {
    const w = flat(read(WPR));
    expect(w.includes('"<account> morning check"') && w.includes('"<account> weekly briefing"')).toBe(true);
    expect(/Give instructions for how you want this task to go/.test(w)).toBe(true);
    expect(/Create with Claude/.test(w)).toBe(true);
    expect(/Nothing else to change, said as reassurance, not as steps/.test(w)).toBe(true);
    // The one unattended write is a settled re-check's outcome, in the task's Project.
    expect(/runs a scheduled task without pausing for approval, and that is fine as it is: on a scheduled run the brain writes nothing but the outcome of a re-check that settled/.test(w)).toBe(true);
    expect(/already on for the task/.test(w)).toBe(true);
  });
  test("no VERIFY-IN-APP flag on the scheduled-task dialog remains", () => {
    for (const f of [WPR, "docs/quickstart/plugin.md", skillPath("orientation")]) {
      for (const m of read(f).matchAll(/<!-- VERIFY-IN-APP: ([^>]*)-->/g)) {
        expect(/Scheduled|run-without-approvals/.test(m[1]), `${f}: ${m[1]}`).toBe(false);
      }
    }
  });
  test("golden: the how-to gives the app's steps, a Name per task, the reassurance", () => {
    const g = read(golden("orientation", "scheduled-run.md"));
    const howto = flat(g.slice(0, g.indexOf("## Part 2")));
    expect(/Customer: How do I set up a morning check\?/.test(howto)).toBe(true);
    expect(/Open Scheduled tasks, choose New task, then Set up manually/.test(howto)).toBe(true);
    expect(/Acme morning check/.test(howto) && /Acme weekly briefing/.test(howto)).toBe(true);
    expect(/Under Trigger, choose Schedule, then Weekdays \(Weekly for the briefing\), then the time/.test(howto)).toBe(true);
    expect(/without pausing for approval, and that's fine as it is: I never write or save anything on a scheduled run/.test(howto)).toBe(true);
    expect(/Attribution MCP among them\) are already on for the task/.test(howto)).toBe(true);
  });
});

describe("The connector's name in the app is Attribution MCP (rule 10 amended in place)", () => {
  test("the carriers' app steps name it; the Terminal keeps attribution", () => {
    for (const f of ["plugin/attribution-brain/always-on.md"]) {
      const t = read(f).replace(/\s+/g, " ");
      expect((t.match(/(find|search for) \*\*Attribution MCP\*\*, click/g) ?? []).length, f).toBe(2);
      expect(/find \*\*Attribution\*\*, click/.test(t), f).toBe(false);
      expect(/pick \*\*attribution\*\*/.test(t), f).toBe(true);
    }
    // The compact edition is one line per rule; the connector's name lives in the full block.
  });
  test("no app step points at the connector by the bare name", () => {
    const FILES = [skillPath("orientation"), "docs/quickstart/plugin.md",
      golden("orientation", "empty-state.md"), golden("orientation", "connection-lost.md")];
    for (const f of FILES) {
      const t = read(f);
      expect(/(?:[Ff]ind|choose) \*\*Attribution\*\*(?! Brain)/.test(t), f).toBe(false);
    }
    expect(/The connector's name in the app is Attribution MCP/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
});

describe("A scheduled run's last line is the phone summary", () => {
  test("the skills carry the rule", () => {
    const w = flat(read(WPR));
    expect(/The last line of every scheduled run( \([^)]*\))?\. When a scheduled task finishes, the app sends a one-line summary/.test(w)).toBe(true);
    expect(/one sentence written to be that line: plain words, no link, no read key, no question, served figures only/.test(w)).toBe(true);
    expect(/Its last line: the app sends a one-line summary when a scheduled task finishes/.test(flat(read(skillPath("briefing"))))).toBe(true);
    expect(/every scheduled run ends with one sentence written to be the app's one-line summary/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
  const G = read(golden("orientation", "scheduled-run.md"));
  const lastLine = (part: string) => part.split("\n").filter((l) => l.trim()).pop()!;
  test("golden, the morning check: the run ends with the summary sentence, after its next step", () => {
    const run = G.slice(G.indexOf("## Part 2"), G.indexOf("## Part 3"));
    const lines = run.split("\n").filter((l) => l.trim());
    const at = lines.findIndex((l) => l.startsWith("**The push"));
    const last = lines[at - 1];
    expect(/^Acme morning check: TikTok turned from a profit to a loss, \$51\.12 to -\$826\.01, in Oct 12 to 18 against the week before\.$/.test(last)).toBe(true);
    expect(/https?:|\[R\d|\?/.test(last)).toBe(false);
    expect(/^Next: /.test(lines[at - 2])).toBe(true);
  });
  test("golden, the weekly briefing: one figure, the flip", () => {
    const last = lastLine(G.slice(G.indexOf("## Part 4"), G.indexOf("## Part 5")));
    expect(/^Acme weekly briefing: TikTok turned from a profit to a loss, \$51\.12 to -\$826\.01/.test(last)).toBe(true);
    expect(/https?:|\[R\d|\?/.test(last)).toBe(false);
  });
});

describe("The Monday summary's short form names the account", () => {
  const SHORT = "For <account> (project <id>): Monday summary: my last 7 days against the 7 before and the same week last year.";
  test("weekly pacing gives it in the same form as the other two; orientation and the briefing route it", () => {
    const w = flat(read(WPR));
    expect(w.includes(SHORT)).toBe(true);
    expect(/the Monday-summary prompt runs the Monday summary above, with no file statement and no offer/.test(w)).toBe(true);
    expect(/the morning check, the weekly briefing and the Monday summary's short form, each beginning "For <account> \(project <id>\):"/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/the Monday-summary prompt its Monday summary/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("every scheduled prompt a golden hands over names the account", () => {
    for (const g of ["scheduled-run.md", "monday-summary.md"]) {
      for (const line of read(goldenPath(g)).split("\n")) {
        if (/^\s*> .*(?:morning check: what is running|weekly briefing: what changed|Monday summary: my last 7 days)/.test(line)) {
          expect(/^\s*> For Acme \(project 1234\): /.test(line), `${g}: ${line.trim()}`).toBe(true);
        }
      }
    }
  });
});

describe("The Monday-summary trigger: asked for, it runs; the how-to on a set-up ask", () => {
  test("weekly pacing and the briefing say so", () => {
    const w = flat(read(WPR));
    expect(/Asked for it, it runs( \([^)]*\))?\. "Give me the Monday summary", "Monday summary"/.test(w)).toBe(true);
    expect(/"how do I set it up", "set it up", "every morning", "schedule it"/.test(w)).toBe(true);
    expect(/a request for the summary or the check itself never gets the how-to instead of the analysis/.test(w)).toBe(true);
    // Route-aware.
    expect(w.includes("> I can run this for you on a schedule in the Claude app, every weekday or once a week; say the word and I will set it up.")).toBe(true);
    expect(/"give me the Monday summary" or "morning check" runs it the same way, with the one-line schedule offer/.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("golden: the request runs the summary and offers the schedule in one line; the steps come on the set-up ask", () => {
    const g = read(golden("orientation", "monday-summary.md"));
    const ask = g.indexOf("**Customer:** How do I set it up?");
    expect(ask).toBeGreaterThan(0);
    const run = g.slice(0, ask);
    expect(/\*\*First message \(a Monday\):\*\* Give me the Monday summary\./.test(run)).toBe(true);
    expect((run.match(/the same week last year \[R2\]/g) ?? []).length).toBe(3);
    expect(/I can run this for you on a schedule in the Claude app, every weekday or once a week\. Ask me to set it up\./.test(run)).toBe(true);
    expect(/Scheduled tasks|For Acme \(project 1234\):/.test(noComments(run))).toBe(false);
    const howto = flat(g.slice(ask));
    expect(/Open Scheduled tasks, choose New task, then Set up manually/.test(howto) && /For Acme \(project 1234\): Monday summary:/.test(howto)).toBe(true);
  });
});

describe("Rule 11's chat clause: the file offer is made on the ask, with no preview", () => {
  test("weekly pacing: the local surface's line on a computer, the chat wording in chat", () => {
    const w = flat(read(WPR));
    // No file is built on a local surface; the folder's preview offer is gone.
    expect(/On a local surface \(Claude Code on the customer's computer, Cowork with a connected folder\): "Files are built in Claude chat; ask there and I will build it from the same reads\."/.test(w)).toBe(true);
    expect(/show you exactly what I'd write/.test(w)).toBe(false);
    expect(/In Claude chat: "If you want this as a file, ask me and I'll make the file\." On the ask, the file is made and handed over in the same turn, with no preview and no yes/.test(w)).toBe(true);
    expect(/A file offer in chat is made on the ask\. Where a skill offers its output as a file/.test(flat(read(docPath("state"))))).toBe(true);
  });
  test("no other file-producing skill carries the folder's preview offer", () => {
    for (const f of [skillPath("recap"), skillPath("mmm-export"), skillPath("handoff-list"), skillPath("dashboard"), skillPath("keyword-leak-report")]) {
      expect(/show you exactly what I'd write/.test(read(f)), f).toBe(false);
    }
  });
});

describe("Chat delivery wording", () => {
  test("no folder paths in chat: the rule in state, output-formatting and every chat delivery line", () => {
    expect(/Files are named, never located\. A list or file handed over in chat is named by its file name/.test(flat(read(docPath("state"))))).toBe(true);
    expect(/In Claude chat: name the files and stop\./.test(flat(read(docPath("output-formatting"))))).toBe(true);
    // A page is shown, never handed over, so the dashboard names no file at all.
    expect(/one line saying what it is and its period; when it was not/.test(flat(read(skillPath("dashboard"))))).toBe(true);
    for (const f of [skillPath("handoff-list"), skillPath("recap"), skillPath("mmm-export")]) {
      expect(/(?:by their file names? only|by its file names? only|named by their file names only|by file name only)/.test(flat(read(f))), f).toBe(true);
    }
  });
  test("no golden's chat delivery names a folder", () => {
    const chat = [read(golden("handoff-list", "handoff-list.chat.md")), (() => { const d = read(golden("dashboard", "dashboard.dtc.md")); return d.slice(d.indexOf("## In Claude chat")); })()];
    for (const c of chat) expect(/outputs? folder|handoffs\/|exports\/|\/mnt\/|\/home\//.test(noComments(c))).toBe(false);
  });
  test("the dashboard says it doesn't carry the plan, never 'there is no plan yet'", () => {
    const d = flat(read(skillPath("dashboard")));
    expect(/The plan lives in the briefing and the recap, not on this page\./.test(d) && /Never "there is no plan yet"/.test(d)).toBe(true);
    const g = read(golden("dashboard", "dashboard.dtc.md"));
    expect(/The plan lives in the briefing and the recap, not on this page\./.test(g.slice(g.indexOf("## In Claude chat")))).toBe(true);
    expect(/no plan yet/i.test(noComments(g))).toBe(false);
  });
  test("the hand-off list's 'N more' line is a statement, the file's own words", () => {
    const h = flat(read(skillPath("handoff-list")));
    expect(/"<N> more are available; ask for the full list\."/.test(h) && !/want the full list/.test(h)).toBe(true);
  });
  test("the tour's live tally counts a comparison as a read, as the briefing's audit line does", () => {
    const o = flat(read(skillPath("orientation")));
    expect(/A live tally in the tour: when a section is read in a session that has already run reports/.test(o) && /counts every report call once, a comparison included/.test(o)).toBe(true);
    expect(/beat 1's eight reads and the Monday summary's two comparisons are ten reads, not nine/.test(o)).toBe(true);
  });
});

describe("Goldens: the lost connection from a non-briefing skill; the hand-off list in chat", () => {
  test("the profit leak finder, mid-run: the stop", () => {
    const g = read(golden("orientation", "connection-lost.profit-leak-finder.md"));
    const stop = g.slice(g.indexOf("## The stop"), g.indexOf("## The resume"));
    const body = stop.split("**Brain:**")[1].trim();
    expect(/^The Attribution connection needs reconnecting: open \*\*Customize\*\*, then \*\*Connectors\*\*, choose \*\*Attribution MCP\*\*/.test(body)).toBe(true);
    expect((stop.match(/Open this read in Attribution/g) ?? []).length).toBe(1);
    expect(/\*\*What I didn't get to:\*\*/.test(stop) && /all credit to the last touch/.test(stop)).toBe(true);
    expect(/\$\d|\d%|recommend-|Pause|cut\b/.test(stop)).toBe(false); // nothing derived from the missing read
    expect(body.trimEnd().endsWith(`${CONTINUE}\n\n${NEW_CHAT}`)).toBe(true); // the new-chat line follows
  });
  test("the profit leak finder: the resume restates the account and runs only the missing read", () => {
    const g = read(golden("orientation", "connection-lost.profit-leak-finder.md"));
    const resume = g.slice(g.indexOf("## The resume"));
    expect(/Reconnected to \*\*Acme \(project 1234\)\*\*, the account you confirmed earlier\./.test(resume)).toBe(true);
    expect(/\?/.test(resume)).toBe(false);
    expect(/R1 not read again/.test(resume) && /Running the one read I didn't get to/.test(resume)).toBe(true);
  });
  test("the hand-off list in chat: both files in one turn, no preview, no yes", () => {
    const g = read(golden("handoff-list", "handoff-list.chat.md"));
    expect((g.match(/\*\*Brain:\*\*/g) ?? []).length).toBe(1);
    expect(/Here are both files: acme-handoff-search-team-2026-10-08a\.md to read and acme-handoff-search-team-2026-10-08a\.csv to sort\./.test(g)).toBe(true);
    expect(/preview|say yes|Nothing is written|exactly as I'd write/i.test(noComments(g))).toBe(false);
    expect((g.match(/^\d+\. /gm) ?? []).length).toBe(5);
    expect(/^Next: send both files to your search team/m.test(g)).toBe(true);
  });
});


