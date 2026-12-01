---
name: handoff-list
description: A short list for one team - the items from this session's analyses, each with its figures and the one question for that team, as a list and a CSV. Use it for "make a list for the search team," "give me 10 keywords for the search team," "hand-off list for the paid social team," "send the agency the campaigns to look at," "export this list as a CSV." Do not use for a summary for leadership, which the recap writes.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, get_dashboard_report"
---

# Team Hand-off List

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

## What this skill does

A runnable shared skill, brain-agnostic by design. It turns a long list from this session (keywords with no
orders, campaigns to review, lines held for a tracking fix) into a short list
one team can act on: each item, the figures behind it, and the one question
that team should answer. It writes a markdown file to read and a CSV to sort,
both through the gate.

## When to trigger

- "Make a list for the search team," "give me 10 keywords for the search
  team," "hand-off list for the agency," "export this list as a CSV."
- The offer an analysis makes when its list passes `handoff_offer_min_items`.

Do NOT trigger:

- For the boss recap (`../recap/SKILL.md`) or the modelers' export
  (`../mmm-export/SKILL.md`).
- When nothing in this session names the items: run the analysis first (say
  which one in one line).

## Required tools

- `get_project_context` - the confirmed account, for the file header.
- `get_dashboard_report` - only when an item's figure is not already in this
  session's reads; then one read for the missing figures, cited like any other.
- The **Write tool** - both files are text files under `exports/handoffs/`
  (`../../output-formatting/file-producing-outputs.md`, Writes only through the write path); the CSV is
  short by design (at most 50 rows), so it is shown whole in the preview.

## Required configuration

Per `../../config-resolution.md`: `handoff_offer_min_items` (default 8). Nothing
else; the items and figures come from this session's reads.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no page or
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Pages and files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

1. **Pick the items.** Take them from the analysis the customer means.
   **Test lines first, never cut.** Every item named by a test or
   change proposed in this session or saved in the plan (In flight) goes
   first, in the plan's order, and is never cut, whatever its spend and
   whatever number the customer named. The number and the spend sort apply to
   the rest: when they name a number, use it for the rest (never more than 50
   in all). Otherwise **default to 10, sorted by spend, highest
   first**, counted over the rest, and say
   beneath the list: "<N> more are available; ask for the full list." (a
   statement, the same words in chat and in the file), where N
   counts **only the rest** left off, never a test line. Each item keeps its
   exact name as the platform shows it, and a test line says which test
   ("in the pause test set Oct 19").
   **The keyword report's two age sections** travel as their own
   sections, after the test lines and before the rest, never folded into the
   pause list: **Already stopped: confirm it was intended** (each line's
   first-half spend, and the question "This stopped spending on its own
   before <date>: was that intended?") and **Too young to judge: watching**,
   in its two lines: "First spend inside the last <half> days"
   and "Under a line you ramped", each with its keywords and when they are
   re-read. They
   count toward the number the customer named, after the test lines.
1b. **Sweep against the latest read (the open-corrections rule in `../../always-on.md`).** An item
   that a saved test or change names is checked against the latest read in
   this session that touches it; an open correction rides on the item ("the
   reason this test was set no longer holds; correction pending your yes"),
   and the superseded reason is never restated in either file.
2. **Figures.** For each item, the served figures that put it on the list
   (spend, what it got, the change that flagged it), each with its period and
   its read key [Rn]. A figure not in this session gets one read; never a
   figure from memory. **An item on a leads or awareness line**
   carries its measure as the stored setup (`../../settings.md`, The judging
   measure is a setup), its figure from the read on that setup, never from
   the bare event; a measure stored as a bare event carries its caveat in
   the item and in the CSV's `result` cell.
3. **The question.** One plain question per item for that team, from what the
   analysis found ("This keyword spent \$1,240.00 over 90 days with no orders
   or leads: is it still meant to run?"). A question, never an order: the team
   knows their account.
4. **Build both files in full, then preview** (the preview is the write):
   - `exports/handoffs/<account-slug>-handoff-<team>-<as-of date><letter>.md`
     (`../../state.md`, File names: `acme-handoff-search-team-2026-10-08a.md`,
     the next letter for another list for the same team that date): a title ("10 keywords for the
     search team"), who it is for and what they should do with it, the items,
     then the reads with their links, and the warranty in full (a file that
     leaves the session, the warranty in `../../always-on.md`).
   - `exports/handoffs/<account-slug>-handoff-<team>-<as-of date><letter>.csv`,
     the same name: one row per item; columns
     `item, channel, campaign, period, spend, result, change, question,
     read, link, section` (`section` last, so earlier columns keep
     their places: "test" for a test line, "list" for the rest, "duplicate
     keyword" for each row of the duplicate-keyword section, and the
     "already stopped" and "watch" for the two age sections); **the CSV carries
     every line the markdown does**, the duplicate-keyword section included as
     rows, never a markdown-only section; values exactly as served, and served names inert
     (`../../output-formatting/file-producing-outputs.md`, Served names in files are inert text: a
     text cell starting with `=`, `+`, `-` or `@` gets a leading apostrophe;
     a `|` or `[` in a name is escaped in the markdown file).
   Show both, say where they will go in folder terms, and write nothing until
   the customer says yes.
5. **Write and confirm.** Write exactly what was shown, with the Write tool,
   to the paths shown; confirm in one line where each file is.
   **In Claude chat:** no preview and no yes.
   Chat has no folder to write into, so the gate has nothing to guard: on the
   request, the two files are produced in the sandbox's output folder and
   handed over in the same turn, with the list shown in chat and one line
   naming the files by their file names only (`../../state.md`, Read-only
   mode): "Here are both files: acme-handoff-search-team-2026-10-08a.md to
   read and acme-handoff-search-team-2026-10-08a.csv to sort." No folder path in chat, ever (not
   the output folder, not `handoffs/`): name the files and stop.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`. Every figure in both files is served and
cited to its read; the CSV copies the served value exactly. A sum or share, if
the customer asks for one, is computed by the code tool with inputs shown and
labeled the brain's calculation. Never estimate what an item costs or would save.

## Output format

Per `../../output-formatting.md` (File-producing outputs, the translation
layer). In a folder: the markdown file's content, the CSV whole, the two
paths as code, and the gate line ("Nothing is written until you say yes.").
In Claude chat: the list itself and the two files handed over, named by file
name only, no folder path and no gate line.

## Closing

One specific next step naming the team and the action: "Next: send both files
to your search team and ask for answers before the Oct 14 pause test starts."

## Example trigger phrases

- "Make a list of these for the search team."
- "Give me the 10 worst keywords as a CSV for the agency."
- "Hand-off list for paid social."
