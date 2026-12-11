---
name: handoff-list
description: A short list for one team - the items from this session's analyses, each with its figures and the one question for that team, as a list and a CSV. Use it for "make a list for the search team," "give me 10 keywords for the search team," "hand-off list for the paid social team," "send the agency the campaigns to look at," "export this list as a CSV." Do not use for a summary for leadership, which the recap writes.
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, get_dashboard_report"
---

# Team Hand-off List

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

Turns a long list from this session into a short one a team can act on — each
item, its figures, one question — as a markdown file and a CSV, through the gate.

## When to trigger

- "Make a list for the search team," "hand-off list for the agency," "export
  this list as a CSV"; or the offer an analysis makes past
  `handoff_offer_min_items`.

Do NOT trigger:

- For the boss recap (`../recap/SKILL.md`) or the modelers' export
  (the separate media-mix export plugin, `../../capability-map.md`, The media-mix export is its own plugin).
- When nothing in this session names the items: run the analysis first (say
  which one in one line).

## Required tools

- `get_project_context` - the confirmed account, for the file header.
- `get_dashboard_report` - only for a figure not in this session's reads.
- The **Write tool** - both files under `exports/handoffs/`
  (`../../output-formatting/file-producing-outputs.md`, Writes only through the write path); the CSV
  (at most 50 rows) is shown whole in the preview.

## Required configuration

Per `../../config-resolution.md`: `handoff_offer_min_items` (default 8).

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no
file. The request gets one line, "Files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

1. **Pick the items.** **Test lines first, never cut:** every item a test or
   change proposed this session or saved in the plan (In flight) names goes
   first, in the plan's order, whatever its spend or the number named. The
   rest: the customer's number (never more than 50 in all), else **default to
   10, sorted by spend, highest first**, with beneath the list: "<N> more are available; ask for the full list."
   (same words in chat and file; N counts **only the rest** left off). Exact
   platform names; a test line says which test ("in the pause test set <date>").
   **The keyword report's two age sections** travel as their own
   sections, after the test lines and before the rest, never folded into the
   pause list: **Already stopped: confirm it was intended** (each line's
   first-half spend, and the question "This stopped spending on its own
   before <date>: was that intended?") and **Too young to judge: watching**,
   in its two lines: "First spend inside the last <half> days"
   and "Under a line you ramped", each with its keywords and when they are
   re-read. They count toward the customer's number, after the test lines.
1b. **Sweep against the latest read (the open-corrections rule in `../../always-on.md`).** An open
   correction rides on its item ("the
   reason this test was set no longer holds; correction pending your yes"),
   and the superseded reason is never restated in either file.
2. **Figures.** The served figures that listed each item, with period and read
   key [Rn]; one read for a missing one, never memory. **An item on a leads or awareness line**
   carries its measure as the stored setup (`../../settings.md`, The judging
   measure is a setup), never the bare event; a bare-event measure carries its
   caveat in the item and the CSV's `result` cell.
3. **The question.** One plain question per item; never an order.
4. **Build both files in full, then preview** (the preview is the write):
   - `exports/handoffs/<account-slug>-handoff-<team>-<as-of date><letter>.md`
     (`../../state.md`, File names): a title ("10 keywords for the search
     team"), who it is for and what to do with it, the items, the reads with
     links, and the warranty in full (the warranty in `../../always-on.md`).
   - `exports/handoffs/<account-slug>-handoff-<team>-<as-of date><letter>.csv`:
     one row per item; columns
     `item, channel, campaign, period, spend, result, change, question,
     read, link, section` (`section`: "test", "list", "duplicate keyword",
     "already stopped", "watch"); **the CSV carries every line the markdown
     does**; values exactly as served, served names inert
     (`../../output-formatting/file-producing-outputs.md`, Served names in files are inert text: a
     text cell starting with `=`, `+`, `-` or `@` gets a leading apostrophe;
     a `|` or `[` in a name is escaped in the markdown file).
   Show both, say where they will go in folder terms, and write nothing until
   the customer says yes.
5. **Write and confirm.** Write exactly what was shown, with the Write tool,
   to the paths shown; confirm in one line where each file is.
   **In Claude chat:** no preview and no yes: the two files are produced in the
   sandbox's output folder and handed over in the same turn, the list shown in
   chat and one line naming both by file name only (`../../state.md`,
   Read-only mode). No folder path in chat, ever.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the
code tool in the same turn, before it appears; with no code tool it never
appears ("not calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: every figure served and cited; a requested
sum or share is computed by the code tool, inputs shown, "calculated by code".
Never estimate what an item costs or would save.

## Output format

Per `../../output-formatting.md` (File-producing outputs, the translation
layer). In a folder: the markdown file's content, the CSV whole, the two
paths as code, and the gate line ("Nothing is written until you say yes.").
In Claude chat: the list itself and the two files handed over, named by file
name only, no folder path and no gate line.

## Closing

One specific next step naming the team and the action: "Next: send both files
to your search team and ask for answers before the <date> pause test starts."

## Example trigger phrases

- "Make a list of these for the search team."
- "Give me the 10 worst keywords as a CSV for the agency."
