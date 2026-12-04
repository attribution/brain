import { describe, expect, test } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { alwaysOnBlock, golden, goldenNames, goldenPath, RENDER_PATH, skillPath, withTopics } from "../scripts/plugin-paths.js";

// Rules 10 and 11, the opening phrase, app steps first, pages in chat, a lost connection, scheduled runs and
// Claude's own memory. Synthetic names only.

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), "..");
const read = (rel: string) => withTopics(readFileSync(path.join(REPO_ROOT, rel), "utf8"), rel);
const flat = (s: string) => s.replace(/[*`_]/g, "").replace(/\s+/g, " ");
// The compact edition is one line per rule, so it is no longer a full carrier here;
// its own guard is eval/plugin-and-state.test.ts (B2) and eval/settings-and-accounts.test.ts.
const CARRIERS = ["plugin/attribution-brain/always-on.md"]; // 5(a): the rules file is the one home; CLAUDE.md and DEVELOPING.md point at it
const CONTINUE = "Say continue and I will finish the remaining reads.";
const NEW_CHAT = "If continue fails after you reconnect, start a new chat, reconnect there, and open the brain again; the reads above keep their links.";

describe("Rules 10 and 11 amended in place in every carrier, the count unchanged", () => {
  for (const f of CARRIERS) {
    test(`${f}: the scheduled run, the lost connection, scheduled runs read-only`, () => {
      const t = flat(read(f));
      expect(/scheduled run/i.test(t) && /\(project 1234\): morning check|\(project <id>\): morning check/.test(t), "scheduled prompt").toBe(true);
      expect(/the account named in this scheduled task/.test(t), "scheduled statement").toBe(true);
      expect(t.includes(CONTINUE), "the continue line").toBe(true);
      expect(/app (steps )?first/.test(t), "app steps first").toBe(true);
      expect(/scheduled run is read-only/i.test(t), "scheduled read-only").toBe(true);
    });
  }
  // 5(b): pages in chat and the rendered preview left the rules file for the page renderer's reference, which the
  // dashboard and the recap read to run the renderer.
  test("the renderer's reference: pages built and shown on the request, the renderer's own drawing", () => {
    const t = flat(read("plugin/attribution-brain/visual-exports.md"));
    expect(/the page is built and shown on the request, in the same turn, with no preview and no "say yes"/.test(t), "pages on the request").toBe(true);
    expect(/the renderer's own drawing, verbatim, never retyped and never a text description of it/.test(t), "the page, never a retelling").toBe(true);
    expect(/exports\/\.preview/.test(t), "no preview file any more").toBe(false);
  });
  test("the count is 17 (rule 17, fixed lines, since the floor amendment)", () => {
    expect(/^16\. \*\*Open corrections/m.test(alwaysOnBlock()) && /^17\. \*\*Fixed lines/m.test(alwaysOnBlock()) && !/^18\. \*\*/m.test(alwaysOnBlock())).toBe(true);
  });
});

describe("The opening phrase names the brain", () => {
  test("orientation's description matches the phrase and its variants, within 1,024 characters", () => {
    const d = (read(skillPath("orientation")).match(/^description: (.*)$/m) ?? ["", ""])[1];
    expect(d.length).toBeLessThanOrEqual(1024);
    for (const p of ["Attribution brain, get started", "start the Attribution brain", "open my Attribution brain", "\"hi,\" \"go,\""]) expect(d.includes(p), p).toBe(true);
  });
  test("the guides use it; no bare \"get started\" is offered as the phrase", () => {
    for (const f of ["docs/quickstart/plugin.md", "docs/dev/DEVELOPING.md", "plugin/attribution-brain/QUICKSTART.md", "docs/acceptance/coldstart-chat.md"]) {
      const t = flat(read(f));
      expect(t.includes("Attribution brain, get started"), f).toBe(true);
      expect(/(?<!Attribution brain, )get started/i.test(t.replace(/Attribution brain, get started/g, "")), `${f}: a bare get started`).toBe(false);
    }
  });
  test("golden: the phrase in chat gets the usual identity reply", () => {
    const g = read(golden("orientation", "first-contact.opening-phrase.md"));
    expect(/\*\*First message \(sent, Claude chat\):\*\* Attribution brain, get started/.test(g)).toBe(true);
    expect(/Connected to \*\*Acme \(project 1234\)\*\*, signed in as maria@acme\.example\.\n/.test(g)).toBe(true);
    expect(/Is \*\*Acme \(project 1234\)\*\* the account you want to analyze\? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch\./.test(g)).toBe(true);
    // The help line's "?" is not a question the customer answers.
    expect((g.replace("Need help? Ask me 'what can you do'.", "").match(/\?/g) ?? []).length).toBe(1);
  });
});

describe("App steps first, everywhere", () => {
  // Every paragraph that gives both the app's Connectors steps and the Terminal's /mcp names the app first.
  const FILES = ["plugin/attribution-brain/always-on.md", skillPath("orientation"),
    ...goldenNames().map((g) => goldenPath(g))];
  for (const f of FILES) {
    test(f, () => {
      for (const para of read(f).replace(/<!--[\s\S]*?-->/g, "").split(/\n\s*\n/)) { // maintainer notes are not steps
        const t = flat(para);
        const app = t.search(/Connectors/);
        const term = t.search(/\/mcp/);
        if (app > -1 && term > -1) expect(app < term, `${f}: "${t.slice(0, 120)}"`).toBe(true);
      }
    });
  }
  test("orientation states the rule", () => {
    expect(/App steps first, everywhere:/.test(flat(read(skillPath("orientation"))))).toBe(true);
  });
});

describe("Pages and lists in chat: no preview beat; the folder's preview is the rendered page", () => {
  test("the skills: a page is built and shown on the request, with no file of the brain's; lists keep their own routes", () => {
    const D = flat(read(skillPath("dashboard")));
    expect(/Built and shown on the request \(in Claude chat, Cowork in the cloud, a Claude Code web session, and for a scheduled run's prompt; a local surface builds none\)/.test(D) && /no preview, no "say yes"/.test(D)).toBe(true);
    // The folder route went with the preview file: the page is no longer a file the brain writes.
    expect(/In a folder: the rendered preview/.test(D)).toBe(false);
    expect(existsSync(path.join(REPO_ROOT, "plugin/attribution-brain/skills/dashboard/references/folder-route.md"))).toBe(false);
    expect(/In Claude chat(?: \(the ask-then-write rule in \.\.\/\.\.\/always-on\.md\))?: no preview and no yes/.test(flat(read(skillPath("handoff-list"))))).toBe(true);
    const R = flat(read(skillPath("recap")));
    expect(/there is no gate and no preview beat/.test(R) && /a board page is the renderer's, shown in the conversation/.test(R)).toBe(true);
    expect(/no preview and no yes, since chat has no folder to write into/.test(flat(read(skillPath("mmm-export"))))).toBe(true);
    expect(/the plan file keeps its gate/i.test(flat(read("plugin/attribution-brain/state.md")))).toBe(true); // 5(b): state.md, Read-only mode
  });

  const render = path.join(REPO_ROOT, RENDER_PATH);
  const prep = () => {
    const dir = mkdtempSync(path.join(tmpdir(), "chat-page-"));
    mkdirSync(path.join(dir, "exports/.preview"), { recursive: true });
    writeFileSync(path.join(dir, "exports/.preview/dashboard.json"), read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    return dir;
  };
  const run = (dir: string, ...a: string[]) => spawnSync("python3", [render, ...a], { cwd: dir, encoding: "utf8" });

  test("--preview draws the page beside the preview file and nothing else; it is the page finalize writes", () => {
    const dir = prep();
    const r = run(dir, "exports/.preview/dashboard.json", "--preview");
    expect(r.status, r.stderr).toBe(0);
    expect(readdirSync(path.join(dir, "exports/.preview")).sort()).toEqual(["dashboard.html", "dashboard.json"]);
    expect(readdirSync(path.join(dir, "exports"))).toEqual([".preview"]);
    const preview = readFileSync(path.join(dir, "exports/.preview/dashboard.html"), "utf8");
    expect(run(dir, "exports/.preview/dashboard.json", "--finalize", "exports/dashboards/dashboard-2026-10-08").status).toBe(0);
    expect(readFileSync(path.join(dir, "exports/dashboards/dashboard-2026-10-08.html"), "utf8")).toBe(preview);
    expect(existsSync(path.join(dir, "exports/.preview"))).toBe(false); // the data file and the drawn preview both gone
  });
  test("discard removes the drawn preview too; --preview refuses a file outside exports/.preview/", () => {
    const dir = prep();
    run(dir, "exports/.preview/dashboard.json", "--preview");
    expect(run(dir, "exports/.preview/dashboard.json", "--discard").status).toBe(0);
    expect(existsSync(path.join(dir, "exports"))).toBe(false);
    writeFileSync(path.join(dir, "page.json"), read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    expect(run(dir, "page.json", "--preview").status).toBe(2);
    expect(existsSync(path.join(dir, "page.html"))).toBe(false);
  });
  test("golden (chat): the dashboard request produces the page in one turn, no preview, no yes", () => {
    const g = read(golden("dashboard", "dashboard.dtc.md"));
    const chat = g.slice(g.indexOf("## In Claude chat"), g.indexOf("## In Claude chat, as a PDF")); // the PDF asks follow
    expect((chat.match(/\*\*Brain:\*\*/g) ?? []).length).toBe(1);
    expect(/Here's your dashboard for Sep 2 to Oct 1, 2026: acme-dashboard-2026-10-08a\.html/.test(chat)).toBe(true);
    expect(/preview|say yes|Want it\?/i.test(chat)).toBe(false);
  });
});

describe("The dashboard draws no tracking-health and no dated-plan panel", () => {
  test("the fixture and the page carry neither", () => {
    const d = JSON.parse(read("eval/synthetic-fixtures/visual/dashboard.dtc.json"));
    expect(d.dated).toBeUndefined();
    expect(d.charts).toBeUndefined(); // schema 2: no chart list, no share panel
    const html = read("eval/visual-snapshots/dashboard.dtc.html");
    expect(/Tracking health|Dated items in your plan/.test(html)).toBe(false);
  });
});

describe("A connection lost mid-session", () => {
  const O = flat(read(skillPath("orientation")));
  const G = read(golden("orientation", "connection-lost.md"));
  const stop = G.slice(G.indexOf("## The stop"), G.indexOf("## The resume"));
  const resume = G.slice(G.indexOf("## The resume"));
  test("orientation A1b and the briefing's step carry the stop and the resume", () => {
    expect(/### A1b\. A connection lost mid-session \(the first-contact gate in `\.\.\/\.\.\/always-on\.md`\)/.test(read(skillPath("orientation")))).toBe(true);
    expect(O.includes(CONTINUE) && /run only the missing reads/.test(O) && /never quietly drop a planned read/.test(O)).toBe(true);
    expect(/## Scheduled runs and a lost connection A scheduled run\./.test(flat(read(skillPath("briefing"))))).toBe(true);
  });
  test("golden, the stop: the reconnect line first, the reads done with links, the reads not run, no figure, the exact last line", () => {
    const body = stop.split("**Brain:**")[1].trim();
    expect(/^The Attribution connection needs reconnecting: open \*\*Customize\*\*, then \*\*Connectors\*\*/.test(body)).toBe(true);
    expect((stop.match(/Open this read in Attribution/g) ?? []).length).toBe(2);
    expect(/\*\*What I didn't get to:\*\*/.test(stop)).toBe(true);
    expect(/\$\d|\d%/.test(stop)).toBe(false); // nothing derived from a missing read
    expect(body.trimEnd().endsWith(`${CONTINUE}\n\n${NEW_CHAT}`)).toBe(true); // the new-chat line follows
  });
  test("golden, the resume: the account restated, not asked; only the missing reads; the beat resumes", () => {
    expect(/Reconnected to \*\*Acme \(project 1234\)\*\*, the account you confirmed earlier\./.test(resume)).toBe(true);
    expect(/\?/.test(resume.split("Then beat 2")[0])).toBe(false);
    expect(/not read again/.test(resume) && /4\. What it means/.test(resume)).toBe(true);
  });
});

describe("Scheduled runs", () => {
  const W = flat(read(skillPath("weekly-pacing-review")));
  const G = read(golden("orientation", "scheduled-run.md"));
  const PROMPT = "For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.";
  test("the how-to: the prompts with the account named, the cadence, the steps", () => {
    expect(W.includes("For <account> (project <id>): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.")).toBe(true);
    expect(W.includes("For <account> (project <id>): weekly briefing:")).toBe(true);
    expect(/the morning check Weekdays, the weekly briefing \(or the Monday summary\) Weekly/.test(W)).toBe(true); // the app's frequency labels
    // The app's real flow is guarded in eval/scheduled-runs-and-monday.test.ts.
    expect(/Open Scheduled tasks, choose New task, then Set up manually/.test(W)).toBe(true);
  });
  test("golden, the how-to: the exact prompt, both cadences, the approvals note, no promise to send", () => {
    const howto = G.slice(0, G.indexOf("## Part 2"));
    expect(howto.includes(`> ${PROMPT}`)).toBe(true);
    expect(/every weekday/.test(howto) && /once a week/.test(howto) && /without pausing for approval/.test(howto)).toBe(true);
    expect(/I can't create the task from here, and I never send email/.test(howto)).toBe(true); // the steps fallback
  });
  test("golden, a run: the statement line, read-only, one next step, no question", () => {
    const run = G.slice(G.indexOf("## Part 2"), G.indexOf("## Part 3"));
    const out = run.slice(run.indexOf("**The run:**")).replace(/https?:\/\/\S+/g, ""); // links carry query strings
    expect(/^\*\*The run:\*\*\s+Connected to \*\*Acme \(project 1234\)\*\*, the account named in this scheduled task\./.test(out)).toBe(true);
    expect(/\?/.test(out) || /\bsaved?\b(?! between)/i.test(out.replace(/No plan is kept between chats yet/, ""))).toBe(false);
    expect((out.match(/^Next: /gm) ?? []).length).toBe(1);
  });
  test("golden, the mismatch: one line, nothing read", () => {
    const m = G.slice(G.indexOf("## Part 3"), G.includes("## Part 4") ? G.indexOf("## Part 4") : undefined);
    const reply = m.slice(m.indexOf("**The run (the whole reply):**") + "**The run (the whole reply):**".length).trim();
    expect(reply.split("\n").filter((l) => l.trim()).length).toBe(1);
    expect(/but the connection reads \*\*Globex \(project 5678\)\*\*, so I stopped without reading anything\./.test(reply)).toBe(true);
    expect(/Open this read|Audit:/.test(reply)).toBe(false);
  });
  test("orientation and the briefing route the scheduled prompts; the plugin Quickstart has the steps", () => {
    // Since the floor amendment (item 11) the scheduled run is the rules file's; orientation points at it.
    expect(/A scheduled run, a session whose first message is one of the brain's scheduled prompts/.test(flat(read("plugin/attribution-brain/always-on.md")))).toBe(true);
    expect(/and so are the read-only Monday session and a scheduled run: its binding/.test(flat(read(skillPath("orientation"))))).toBe(true);
    expect(/Scheduled runs and a lost connection A scheduled run\./.test(flat(read(skillPath("briefing"))))).toBe(true);
    const q = read("docs/quickstart/plugin.md");
    const sec = q.slice(q.indexOf("### Get it every morning"), q.indexOf("## 6.")); // inside section 5
    expect(/open \*\*Scheduled tasks\*\*, choose \*\*New task\*\*/.test(sec) && !/VERIFY-IN-APP/.test(sec) && /without pausing for approval/.test(sec)).toBe(true);
  });
});

describe("Claude's own memory in chat is the customer's setting", () => {
  test("the plugin Quickstart (the chat tour) says so once; the READMEs leave it to the guide", () => {
    const q = flat(read("docs/quickstart/plugin.md"));
    expect(/Claude's own memory is your setting, not the brain's\./.test(q) && /Settings, then Capabilities/.test(q) && /the plugin can't change your setting/i.test(q)).toBe(true);
    expect(flat(read("plugin/attribution-brain/QUICKSTART.md")).split("Claude's own memory is your setting").length - 1).toBe(1);
    for (const f of ["README.md", "plugin/attribution-brain/README.md"]) expect(/Claude's own memory/.test(read(f)), f).toBe(false);
  });
});

describe("The briefing eval case is advisory", () => {
  test("the judge grader is reported but not scored (arm: with-only); the pattern graders gate the case", () => {
    expect(/^arm: with-only$/m.test(read("plugin/evals/briefing-shape/graders/shape.md"))).toBe(true);
    for (const g of ["saved-account.md", "warranty.md"]) expect(/^arm:/m.test(read(`plugin/evals/briefing-shape/graders/${g}`)), g).toBe(false);
    expect(/judge is advisory/.test(read("plugin/evals/README.md"))).toBe(true);
  });
});
