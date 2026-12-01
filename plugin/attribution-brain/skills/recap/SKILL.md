---
name: recap
description: A write-up of where things stand to share upward - what this session learned and what the saved plan is running, for a boss, a CEO or the board, with a one-page board page with charts on request. Use it for "recap this for my boss," "write this up for my CEO," "summarize what we've learned and what's running," "give me something to send leadership," "where do our tests stand," "a one-pager for the board." Do not use for a new analysis.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report mcp__plugin_attribution-brain_attribution__get_dashboard_comparison
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report, get_dashboard_comparison"
---

# Recap

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, and only when that
> view's attribution type is forward (the parameter-pool rule); never take it
> from a header or assume it. `date_range` or missing: read as usual.
> `lifetime`: never narrate the rows-vs-collected gap as missing, lost or
> unattributed revenue (it is credit held by visits outside the range); never
> round fractional conversion counts into "N orders" or "closed N deals"; say
> that conversions dated before the range are excluded. Any other value: say
> the served value is unexpected and its meaning unverified, check the vendor
> changelog, and read with Date range behavior plus that disclosure
> (`../../look-forward-attribution.md`, sections 5 and 9).

## What this skill does

Turns the session's analyses and the brain's **plan ledger** into the artifact
a marketer forwards to their boss or CEO: what we are doing, what we learned,
which tests are running and what decides them, what is still unknown, and when
we look again. When the session ran a **briefing** (`../briefing/SKILL.md`), the
recap summarizes it: its findings, its plan, and its tests. It is a **runnable shared skill**, brain-agnostic by design, like
`orientation` and `mmm-export`: it reads whichever brain's ledger the session
confirmed. It restates; it does not re-analyze. Every figure it shows is one
the session or the ledger already carries, with its link.

## When to trigger

- "Recap this for my boss." / "Write this up for my CEO."
- "Summarize what we've learned and what's running."
- "Give me something to send leadership." / "Where do our tests stand?"

Do NOT trigger:

- For a new analysis ("which channels are paying back?") - that is the
  brain's analysis skill; offer the recap after it.
- For changing the plan or adjudicating a test - that is orientation's
  standing-plan beat and the adjudication protocol
  (`../../decision-framework.md`, Adjudicating a test).

## Required tools

- `get_project_context` - confirms the project and today's date in the
  project's timezone (days elapsed and "as of" come from it, never the system
  clock). Usually already in context from the first-run arc; reuse it.
- `get_dashboard_report` - **only** when the recap needs a figure neither the
  session nor the ledger carries, and **only after saying so**: "this needs a
  fresh read - here it is," with the polling link verbatim. A recap never
  silently re-pulls. **Never for the board page**: it uses this session's
  reads only (The board page, below).
- `get_dashboard_comparison` - only for the opt-in trend pack (The board
  page, below): six reads, each run only after the customer's yes.
- `list_project_views` - only with such a re-pull: the bound view's attribution
  type and, on a forward view, its `look_forward_scope` (scope reading, above).
- The code-execution tool (not MCP, so not in the frontmatter) - days elapsed
  and any other derived figure, inputs and method shown.

## Required configuration

Resolved per `../../config-resolution.md`. Reads the confirmed brain's plan
ledger (`brains/<brain>/plan.local.md`) and, from `brain-config.md` (local
override first), the framework-selection field for the framework line and the
alert share for the tracking disclosure. No ledger: the recap covers only this
session's analyses and says the plan is not saved yet. A ledger for a
different project than the confirmed one is not used.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no page or
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Pages and files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

1. **Gather, don't pull.** Collect every figure, link, and report call from
   this session's analysis outputs and the ledger's entries. For each figure
   keep its source: a served figure with its link and report call, or a
   calculated figure (the brain's calculation) with its inputs. A figure with neither is dropped, not
   shown (`../../output-formatting/per-figure-auditability.md`, Per-figure auditability).
2. **Decide on fresh data openly.** If the recap cannot be honest without a
   figure it does not have (a test's latest week, say), say so and make the one
   read, linked. Otherwise pull nothing.
3. **Compute only what is arithmetic**, with the code tool: days elapsed
   (the project's today minus the detected start), nothing else unless asked.
   Key each calculated figure (`D1`, `D2`...) and record its inputs and
   method in its Sources entry.
4. **Apply the arc rule.** The default is the **final state**: if a read was
   double-checked or a figure corrected during the session, show where it
   landed, and record the check as a **note on that figure's entry** in
   Sources - never a customer-facing verification note
   (`../../output-formatting/corrections.md`, Corrections stay in the audit trail). Show a
   revision **only when it changes what the boss should believe** (a verdict
   flipped, a figure the plan rests on moved), and then as a finding in its own
   right, never as a correction. **The one exception is an open correction**
   (the open-corrections rule in `../../always-on.md`): a read that contradicted a saved entry's reason while
   the customer has not yet said yes or no to the fix. It is shown as
   **pending**, in Tests: "<test>: the reason this test was set no longer
   holds; correction pending your yes." It is never resolved by the recap and
   never left out.
4b. Read `../recap/references/contradiction-sweep.md` (4b. The contradiction sweep) when the draft claims a saved test, change or watch, or carries a share of spend (chat, Cowork, a folder or Code).
5. **Assemble** in the shape under Output format.
6. **Offer the file.** **In Claude chat:** there is no folder to write into, so there is no gate and no
   preview beat: on the request, the recap file (and a board page, through
   the renderer's `--outdir`) is produced in the sandbox's output folder and
   handed over in the same turn; the plan comes from the state interface or an
   attached plan file (`../../state.md`). Since the request is for the recap,
   the recap file is made with it; a board page is made when asked for. Each
   file is named by its file name only, never with a folder path,
   and by the file-name rule (`../../state.md`, File names):
   `acme-recap-2026-10-08a.md`, a board page `acme-board-2026-10-08a.html`
   and `.md`, the trend pack `acme-trend-2026-10-08a`. **The same with the Projects tool:** a
   recap is a hand-over, not state, so it is never saved to the Project and
   never offered as "Saved to this Project as acme/recap-<date>.md"; it is
   handed over as a file as above, and the chat-only line names the file and
   nothing else ("Here is the recap as a file to forward:
   acme-recap-2026-10-08a.md."). The word "folder" appears in this skill's
   output only on a local surface (`../../output-formatting/file-producing-outputs.md`, File locations
   in folder terms).
   Read `../recap/references/folder-write.md` (In a folder) when the recap is written in a folder (Claude chat makes its file above; a local surface writes none).

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`, the recap invents no number. Every figure is
**served verbatim with its report link** or **calculated with the arithmetic
shown** (the brain's calculation, inputs named). Never re-sum a table, never re-derive a
server ratio, never round a figure into prose ("about a third"). Re-check dates
come from the ledger as written, never recomputed or invented. A test's
outcome is stated in its recorded rule's own terms, never re-argued.

## Output format

Read `../recap/references/figures-not-shown.md` (Figures not shown in the Attribution dashboard) when the recap carries a cohort Summary figure, a Summary driver or drain, or a figure a served note names (chat, Cowork, a folder or Code).

**One rendering, in the forwarded register** (the register rule's artifact
clause). The recap is written to leave the session, so the chat
copy and the saved file are the same text, written for a reader who never saw
the session: framework rules cited **in plain words, without their codes**
("our rule: an attributed zero earns a test, not a cut"); **no DF legend line**;
each figure carries a footnote number instead of an inline
provenance note, with its inputs, method and "the brain's calculation" in the
**Sources** list; the full warranty, always. Every surface cites rules in plain words (the register rule in `../../always-on.md`); the recap's
difference is the footnote numbers and the Sources list. No surface word from the
library's own vocabulary: never "Adjudicated", "brain-derived", "code tool",
a DF code or a plan-file status key (`../../output-formatting.md`, the
translation layer); the lint fails a template or golden that carries one.

Per `../../output-formatting.md`. In this order:

1. **Label, in chat only (the labeling rule in `../../always-on.md`)**: "**Analysis:
   recap for leadership** (from your saved plan and this session's reads - no
   new data pulled)" - or name the one fresh read - said in the chat reply
   **above** the recap, never inside its body or file: a forwarded reader
   gets a document, not an analysis header. **Emitted once:** the
   label is printed once, in the reply that carries the recap, after this
   SKILL.md was read; never a label or a label-shaped working line before the
   read, and never a second copy after it. The body opens with its title
   ("Marketing recap for <account>, <period>") and the warranty.
2. **Warranty, directly beneath the label** (the warranty's fixed
   position): the full three-sentence boundary, verbatim, **always**. The recap
   is written to leave the session, and a forwarded reader never saw the
   session's earlier warranty, so the once-per-session allowance never applies
   here. No adapted clause:

   > Attribution warrants the data and any executed actions. Attribution does
   > NOT warrant the decisions a brain produces. The brain is the buyer's
   > responsibility to tune, test, and validate.
3. **No audit line in the body.** The basis (view, model,
   event, the reads' dates, the as-of date) travels in the Sources list's
   report calls (item 10), where a reader who needs it finds it; the audit
   line (`Audit:` view, model, event, the reads' dates with their link keys,
   the as-of date) goes in the chat-only part below the body's separator,
   first, never in the body or file. So the order in chat is the label, the
   body (its title, the warranty directly beneath it, then the sections), the
   separator, the audit line: the warranty stays beneath the label and above
   the audit line (the warranty in `../../always-on.md`). The
   recap speaks in the translation layer's plain words throughout. **No
   internal state in the body:** never "no plan has been saved yet" or any
   line about what the brain has or hasn't saved; when the plan is in the
   Claude Project, one line under the title says so ("The plan behind this
   recap is kept in this account's Claude Project, as acme/plan.md."); with no
   plan, the Tests section reads "Decided: none yet" and In flight lists
   this session's proposed tests, nothing more.
4. **The action box** (`### Do this now`) - the **standing plan** from the
   ledger, rendered as a plan-bearing box: every bullet cites its framework
   rule in plain words without its code ("our rule: ...") or is labeled
   judgment, the tracking bullet included; one number per justification; Plan
   lines with the adjudicating metric, the ledger's re-check date with its
   footnote number, and the reversal condition with its recorded threshold;
   regular dashes only. In place of the legend, one plain line under the box
   says whose rules these are ("Our rules: the generic starting set in your
   decision framework, which you haven't customized.").
   When an Unknown-Source share above the alert share is in play, tracking is
   the first bullet. A watch recorded with a buyer's own call is not a
   prescription: it stays out of the box and appears in When to re-check.
5. **What we learned** - three to five lines, each figure with its link key.
6. **Tests** - in flight (name, execution state with its **verified-through
   week** and link, days running with its footnote number, what decides it,
   re-check), each with **why it was set, as of the latest read** (the
   contradiction sweep), and decided (outcome in plain terms, the rule it was
   judged by; with none, "Decided: none yet", never "Adjudicated"). An open
   correction sits on its test's line: "the reason this test was set no longer
   holds; correction pending your yes." A test in a mismatch shape
   (never-executed, confirmed-but-continuing, broken mid-test) says so plainly;
   a broken test's days are not counted. **From the plan doc:** in
   flight is the plan's `## In flight` entries and decided is its `## Decided`
   entries, each decided one with its outcome block in plain words (the
   figure against the baseline, whether the reversal fired, what was done
   next); a folded entry reads as its one line. Nothing in this section is
   decided by the recap itself, and an entry whose outcome was proposed by a
   scheduled run but not yet written reads "outcome proposed on <date>, not
   yet saved".
6b. Read `../recap/references/watching.md` (6b. What we are watching) when the session or the plan holds a watch, or an owner is named (chat, Cowork, a folder or Code).
7. **Still unknown** - owns the tracking gap and the basis caveats (attributed
   credit is not causal; a before-and-after test is the weaker design; what is
   still maturing).
8. **When to re-check** - the ledger's dates only, never invented: every
   dated item in the current standing plan and the active tests, in date order,
   each with its kind (test, re-read, or watch - a watch recorded with a buyer's
   own call included). Never only the tests.
9. **Audience and next action**: who it is for and the one thing to ask of
    them.
10. **Sources (per-figure footnotes)** - like the
    dashboard: every figure in the body carries a footnote number in square
    brackets, numbered in the order the body first cites it ("[2]", "[3, 4]"),
    and one numbered **Sources** list ends the body, each entry keeping its
    internal key: a report as "<n>. R2 · Report: <URL> - <its full report
    call> (tool, view, model, event, window)", so a figure stays reproducible
    if its link stops opening; a calculation as "<n>. D1 · The brain's
    calculation: <figure> = <inputs and method>". A double-checked or
    corrected read or figure carries its note on its entry (the arc rule).
    **Numbers run in order with no gaps**, every listed number cited in the
    body (a source kept only for its note sits last) and every cited number
    listed. Renumber after drafting: a number dropped or merged while writing
    leaves a gap a forwarded reader reads as a missing figure. The
    raw "started report polling:" text never appears (the report-link rule in `../../always-on.md`).

The body ends there. It is **one rendering**, the same text in chat and in the
file.

**After the body, in chat only** - below a plain separator line (`---`):

- **The audit line**, first.
- **The file offer**, when made (the gated write in Protocol step 6).
- **Next step** - one concrete step. When the tracking gap is above the alert
  share, the next step begins with fixing tracking.

Neither is ever written to the file.

Read `../recap/references/five-line.md` (The five-line executive version) when they ask for the five-line version (chat, Cowork, a folder or Code).

## The board page

On request ("make it a board page", "a one-pager for the board", "with
charts"), or offered in one line among the chat-only lines after the recap
("I can also make this a one-page board summary with charts, or a five-line
version for an executive."), the recap
becomes a printable page drawn by the renderer. Read
`../../visual-exports.md` first: it holds the data contract and the
write steps. The page restates; it never adds an analysis. **It uses this
session's reads only.** The one way a new read happens is the trend pack
(its order, `../recap/references/board-page.md`); when the session lacks the read a tile needs, the tile is left out
and Still unknown says why ("Spend against last quarter isn't on this page:
this session didn't read it.").

Read `../recap/references/board-page.md` (The board page) when you build or describe the board page or trend pack (chat, Cowork, a folder or a scheduled run's prompt; a local surface builds none).

## Closing

End with one specific next step keyed to the plan's next date - the earliest
dated item of any kind, the first line of When to re-check - tracking first
when the gap is open: "Next: get tracking fixed first - it caps every channel
verdict; then on <date>, ask me to re-read <what>."

**The capability pointer.** After the next step, at most one
more line: this skill's rows in the capability map's pointer table
(`../../capability-map.md`, section 2), the first whose condition this read
showed and whose ability the customer has not used this session, word for
word. Never a list, never in the next step's place
(`../../output-formatting.md`, The capability pointer).

## Example trigger phrases

- "Recap this for my boss."
- "Summarize what we've learned and what tests are running."
- "Give me something I can send to leadership."
- "Where do our tests stand?"
- "Make it a board page." / "A one-pager for the board, with charts."

<!-- TODO: once Attribution's confirmation that report links keep opening months later is available, a Sources entry may carry the link alone, without its full report call. -->
