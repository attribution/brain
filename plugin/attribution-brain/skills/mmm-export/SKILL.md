---
name: mmm-export
description: An export of attribution data for a media-mix model, an incrementality team or a data scientist - weekly spend, revenue and conversions per channel, written as a CSV only after a yes. Use it for "export this for our MMM," "give me weekly spend and revenue by channel," "I need a channel-by-week CSV for the modelers," "export the data for marketing mix modeling." Do not use for a page with charts, which the dashboard builds.
metadata:
  brain: "shared"
  version: "1.0.0"
  required_tools: "get_project_context, list_project_views, get_filter_tree_markdown, get_dashboard_report"
---

# MMM Export

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Forward-view note:** on a look-forward view, the forward rules are the
> no-semantics rule's (`../../always-on.md`).
> Recent weeks on a forward view are still accruing, so they are flagged,
> never dropped or extrapolated. See `../../look-forward-attribution.md` before
> explaining any forward-view series.
>
> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.

## What this skill does

The **measurement-to-model export**: one row per **week x channel** (Monday-start weeks, project timezone, default
the **52** most recent complete), each channel's served Spend, Revenue and fractional Conversions ("channels share
credit for each conversion, so counts can be fractional") verbatim, with its filter-tree key and the view provenance
and report link on every row. Not an analysis: no action box, no verdict.

**What a customer gets today.** A copy check (step 9), then the CSV and its README; or, when the served totals can't
be reproduced, no file and the **labeled weekly report links** with **notes for the modeler** — the documented
behavior, with no override offered. **In Claude chat** it runs as a download: the same checks, no preview and no yes
(no folder to write into); the files are produced in the sandbox's output folder and handed over in the same turn,
named by file name only, never a folder path.

Read `../mmm-export/references/positioning.md` (How this feeds MMM and experiments; Covariate slot) when the customer asks how the export feeds a mix model or experiments, or about promotions, offline media or other covariates (chat, Cowork, a folder or Code).

## When to trigger

- The user asks for data for a media-mix / marketing-mix model, MMM, or an incrementality / modeling team.
- The user asks for weekly spend and revenue by channel as a file or CSV.

Do NOT trigger:

- For an analysis of which channels work; new-vs-returning splits (`new-vs-returning-split`, the customer-segment
  gate in `../../always-on.md`); or a paths export (the paths rule in `../../always-on.md`: dashboard basis only).

## Required tools

- `get_project_context` (timezone, today), `list_project_views` (saved configuration; choose the view **by saved
  configuration, never by its name**), `get_filter_tree_markdown` (channels and keys).
- `get_dashboard_report` - **one call per week**, explicit `start` / `end`, same view, model and event; each
  `started report polling` link passes through **verbatim** onto its rows.
- The **code-execution tool** - dates, the copy check, and writing the CSV; never metric arithmetic.

## Required configuration

Fields resolve per `../../config-resolution.md`: `brain-config.local.md` overrides `brain-config.md`; a binding field
still on its template placeholder means the brain is unbound: stop and say so. Reads, from the bound brain's config:

- `default_view_id` - the view to export, **if it is backward**. If look-forward, offer the backward view with the
  longest saved lookback (by saved config, not name), or run on the forward view **only if the buyer asks**, flagged.
- `primary_attribution_model` - passed as `attribution_model`.
- `primary_conversion_event` - passed as `conversion_event_name`.
- The maturity horizon: `conversion_settling_days` (DTC) or `sales_cycle_days` (B2B); disclose default reliance.
- `manual_rollup_channels` - excluded by rule (step 6); if absent or empty, suspects go through the proposal path.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

1. **Establish project context** (`../orientation/SKILL.md`). Record the timezone and today's date (the as-of date).
2. **Resolve the view** with `list_project_views`. **Default: a backward view.** A look-forward view only when the
   buyer asks, with `view_direction = forward` on every row and recent weeks `settling`.
3. **Resolve the model and event** (`../pick-attribution-model/SKILL.md`, `../pick-conversion-event/SKILL.md`; the
   customer-segment gate holds).
4. **Build the weeks.** Via the code tool: the **52** most recent complete Monday-start weeks before the as-of date,
   project timezone. Show the first and last week; boundaries are calculated by code.
5. **Read the channel taxonomy.** From `get_filter_tree_markdown`: top-level channels and keys. Unknown Source stays
   in as a channel row. A `Type: manual` channel is a rollup **candidate**, not yet a rollup.
6. **One `get_dashboard_report` per week**, same view, model, event, explicit `start` / `end`. Read the **top-level
   channel rows**' Spend, Revenue, Conversions verbatim. **Never** export the Total row and never sum rows into the
   file; the served totals are read **only** for the step 9 copy check, which writes no sum.
   - **Read the weeks in the foreground, in order, and never end the turn while any week is outstanding**. No
     background helper agents; a foreground helper's week list is checked before launch (never a placeholder).
   - Read `../mmm-export/references/rollup-exclusion.md` (Rollup exclusion) when a channel is declared in `manual_rollup_channels`, the taxonomy shows a `Type: manual` top-level channel, or a row's Spend looks like other channels' combined, in Claude chat, Cowork or a folder (a local surface builds no file).
   - **Keep every non-duplicative channel the server serves, zero-activity rows included** (a served \$0 row is
     written as served). A channel not served that week is never invented as a zero row.
7. **Maturity.** Via the code tool: settling date = `week_end` plus the maturity horizon; on or before the as-of date
   is `settled`, else `settling`.
8. **Zero weeks.** An all-zero week is a data question first: check event, window and view before writing it. A
   sound zero is written as served, never dropped.
9. **Copy check, then generate everything, show the write, then ask.** The weekly values reach the code tool as
   literals you pass, copied verbatim (as in step 11). **Batches.** The copy check and the write run in **batches of
   consecutive weeks**, each command under **5,000 characters** (at 22 channels, two or three weeks a batch), with no
   `{"` dict literal or raw Unicode whitespace: the file's fixed settings once, each week's values as
   tuples (never a dict literal), any unusual whitespace or symbol in a served name as an escape (`\u00a0`), never
   raw. **Working scripts stay inline in the code tool.** Never write a script or working file to `/tmp`, the session
   folder, `runs/` or anywhere else, and never ask the customer for a working file: if a step can't be done inline,
   say so and stop. Before the preview, each batch runs **read-only**: the copy check for its weeks, then its row
   count and its **batch fingerprint** (SHA-256 of the batch's exact CSV text, the header included in the first). The
   **whole-file fingerprint** is the SHA-256 of the batch fingerprints in order, one per line. The copy check runs
   **week by week**: sum the given top-level rows for spend, revenue and conversions and compare each with the week's
   **served totals** (the Total row). Whether a served total counts a rollup row is unverified (the no-semantics rule
   in `../../always-on.md`), so a declared or suspected rollup is summed both ways. **Spend and conversions must
   match exactly.** **Revenue** (served rows can add up to the total plus or minus a cent or two):
   - **Exact:** the week passes.
   - **Within the rounding bound** (half a cent per row in the week, so 20 rows allow \$0.10): the week passes
     **only after a fresh foreground read of that week**, with the code tool comparing every copied row against the
     re-read row, exactly, to the cent. **Any row that differs stops the write and names the week and channel.**
   - **Beyond the bound:** the write stops and names the week.

   **Never loosen the bound at runtime, and never offer the customer an override of it.** Conversions get no
   allowance: a thousandth off fails the week. On any failure, the fallback is the labeled weekly report links with
   the modeler notes and no file (What this skill does). Passing sums stay out of the reply; for each failing
   week show the week, the copied sum, the served total, and the difference. When any week
   passed within the bound, the README and the preview carry one line built from the run's own numbers: "Weekly
   channel revenue is exactly as Attribution served it. In <N> of <weeks> weeks the rows add up to the weekly total
   plus or minus up to <max gap> cents, most likely because each row is rounded to the cent before the total is
   computed (Attribution hasn't confirmed this)." Both files are **fully generated before the preview**: the CSV's
   exact text by the code tool, and the README's complete text with every note the data calls for (a channel missing
   from some weeks, two channels sharing a name, a history that starts late). Nothing is added after the yes. Show the
   exact paths, in folder terms as code (`../../output-formatting/file-producing-outputs.md`, File locations) - the
   CSV (`exports/mmm-export-<first week_start>_<last week_end>.csv`) and its companion README
   (`exports/mmm-export-<first week_start>_<last week_end>.README.md`) - the columns, the CSV preview, the README **in
   full, exactly as it will be written**, and any proposed rollup exclusion, then ask for **one explicit yes covering
   both files** (and the exclusion, when proposed). The CSV preview is the whole file when short; otherwise the
   header, the first rows, the row count, each batch's row count and fingerprint, and the whole-file fingerprint.
   **What is written is exactly what was shown.** Any change after the yes needs a new preview and a new yes (the
   config-write gate, `../../config-resolution.md`; the ask-then-write rule, `../../always-on.md`): never
   announce-then-write. `exports/` is gitignored and never committed.
10. **Companion README**, written in the same gated write:
    - **What the file is:** weekly attributed spend, revenue, and conversions by channel, from one saved view, for
      calibrating a media-mix model.
    - **One plain-language line per column.**
    - **Dependent-variable warning:** do not sum these rows into total outcomes; the model's dependent variable comes
      from your system of record.
    - **Covariate note:** promotions, price changes, offline media, and seasonality are not included; join them on
      `week_start`, from your own sheet or from the Covariates section of your saved plan.
    - **Excluded rows:** any rollup left out, and why.
    - **When to re-export:** once the `settling` weeks have settled, and whenever the view, model, or event changes.
    - **The warranty, always** (the warranty in `../../always-on.md`): the full three-sentence boundary at the top
      of the README, whatever the session already showed.
11. **Write on the yes, through the write path** (`../../output-formatting/file-producing-outputs.md`, Writes only
    through the write path). The **CSV** is written by the code tool under `exports/` only, to the path shown, **batch
    by batch** with step 9's batches: the first creates the file with the header, each later one appends. Pass bare
    numeric literals; strip only the currency symbol and separators (no rounding, every decimal kept), and
    quote the here-doc delimiter (`../../output-formatting/dollar-figures-and-code.md`, "Dollar figures and the
    code-execution boundary"). Then **read the whole file back** with the code tool: slice it by the batch row counts
    and check every batch fingerprint and the whole-file fingerprint from the preview; a mismatch is reported, never
    papered over. No second consent question: the one yes covers every batch. The **README** is written with the
    **Write tool**, byte-for-byte the text shown. Never a code-tool or shell write anywhere else.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes through the code tool in the same turn, before it
appears, with its inputs shown and labeled "calculated by code"; with no code tool it never appears ("not
calculated"). Never print a figure and then retract it.

Per `../../no-math-discipline.md`: every cell is a **served value, read verbatim**, its report link on the row. No
totals, ratios, interpolation, smoothing or filled weeks; no summing rows into a dependent variable (the copy check's
sums are never written, shown only on failure); never mixed with paths data.

## Output format

Skill-labeled, warranty beneath the label as the template marks (the README always carries it). No action box.

```
Analysis: MMM export

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

This export is attributed credit on one basis - validate it against your own
system of record before modeling on it.

Audit: get_dashboard_report x <N> weeks · "<view name>" (<view id>) · <backward | forward> · <model> · <event> · <first week_start> to <last week_end> · <timezone> · why: <lens reason>

[Open this read in Attribution](<link, one per week, verbatim>)

Schema (one row per week x channel):
week_start, week_end, timezone, channel, channel_key, spend, revenue,
conversions, conversion_event, attribution_model, view_name, view_direction,
lookback_days, traffic_rule, revenue_group, maturity, source_report_link

<preview: the whole CSV when it is short; otherwise the header, the first
 rows, the row count, and the fingerprint (SHA-256 of the exact bytes to be
 written, code tool)>

<positioning line: calibration material; the dependent variable comes from
 your system of record, not from summing these rows>
<covariate line: promotions, price changes, offline media attach later on
 week_start>

<rollup disclosure: which row was excluded or is proposed for exclusion,
 and the calculated duplication check behind it>

<companion README text, in full, exactly as it will be written - every
 data-driven note already in it>

Write these two files to exports/<file>.csv and exports/<file>.README.md
[and leave out <rollup row>]? (yes / no)

<audience and next action>
```

Column rules:

| Column | Source |
|---|---|
| `week_start`, `week_end` | ISO dates, Monday start, project timezone (calculated boundaries) |
| `timezone` | `get_project_context` |
| `channel` | served top-level channel name, verbatim; a name starting with `=`, `+`, `-` or `@` gets a leading apostrophe so a spreadsheet never runs it as a formula (`../../output-formatting/file-producing-outputs.md`, Served names in files are inert text) |
| `channel_key` | the channel's filter-tree key (stable across renames) |
| `spend`, `revenue` | served row values, verbatim (currency symbol and separators stripped) |
| `conversions` | served fractional credit, verbatim, never rounded |
| `conversion_event`, `attribution_model` | the call's parameters |
| `view_name`, `view_direction` | the saved view (`backward` or `forward`) |
| `lookback_days` | **backward views only**; blank on forward views, where the lookback does not apply (the parameter-pool rule), whether or not a record serves it |
| `traffic_rule`, `revenue_group` | the saved view's configuration |
| `maturity` | `settled` or `settling` (a calculated date comparison) |
| `source_report_link` | the polling link of the week's report, verbatim |

## Closing

End by naming **who the files are for and the marketer's next action**
(`../../output-formatting/file-producing-outputs.md`, File-producing outputs):

- *Next: say yes to write both files, then forward them to whoever runs your
  mix model. If no one runs a mix model yet, your action plans and their
  tests are your working tool today, and this export builds the history a
  model will need later.*

Never close with filler.

## Example trigger phrases

- "Export this for our MMM."
- "Give me weekly spend and revenue by channel as a CSV."
- "Our modelers need a channel-by-week file."
