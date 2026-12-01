---
name: mmm-export
description: An export of attribution data for a media-mix model, an incrementality team or a data scientist - weekly spend, revenue and conversions per channel, written as a CSV only after a yes. Use it for "export this for our MMM," "give me weekly spend and revenue by channel," "I need a channel-by-week CSV for the modelers," "export the data for marketing mix modeling." Do not use for a page with charts, which the dashboard builds.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_filter_tree_markdown mcp__plugin_attribution-brain_attribution__get_dashboard_report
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

Produces the **measurement-to-model export**: the attribution side of the
attribution + experiments + MMM triad, in the shape a media-mix model or an
incrementality team ingests. One row per **week x channel**, built entirely
from served `get_dashboard_report` reads, one call per week.

- **Weekly grain, Monday start**, in the **project timezone**. Default length:
  the **52** most recent complete weeks.
- **Per channel: Spend, Revenue, Conversions**, read verbatim from the served
  top-level channel rows. Conversions are **fractional multi-touch credit**
  ("channels share credit for each conversion, so counts can be fractional").
- **A stable channel taxonomy:** each row carries the served channel name and
  its filter-tree key, so a renamed channel keeps its key across weeks.
- **View provenance on every row:** which saved view, which direction
  (backward or look-forward), which attribution model, event, traffic rule,
  and revenue group produced it, and the report link that served it.

**What a customer gets today.** A
check that the copy is exact, then one of two results. When every week's
served totals are reproduced from the copied rows, the CSV and its README.
When they can't be (revenue off by more than the cents bound, or fractional
conversions off by a thousandth), the
brain writes no file and delivers the **labeled weekly report links**, one per
week, with **notes for the modeler** (the data notes the README would have
carried). That is the documented behavior, not a failure to work around:
conversions stay exact, with no allowance, and no override is offered.
TODO: once a CSV download of the weekly report is available in the Attribution MCP, switch to it and drop this limit.

**In Claude chat** the export runs as a download: the same checks,
and no preview and no yes, since chat has no
folder to write into; on the request the CSV and its README are produced in
the sandbox's output folder and handed over in the same turn, named by their
file names only, never with a folder path. When the totals don't reproduce, the
same no-file result: the labeled weekly report links with the modeler notes.

It is **not** an analysis and makes **no** prescription: no action box, no
verdict. It is a skill-labeled data product with the warranty line. The
**reconciliation protocol** (squaring this export against a fitted MMM and
experiment reads) is a **later** run and is not built here.

Read `../mmm-export/references/positioning.md` (How this feeds MMM and experiments; Covariate slot) when the customer asks how the export feeds a mix model or experiments, or about promotions, offline media or other covariates (chat, Cowork, a folder or Code).

## When to trigger

- The user asks for data for a media-mix model, marketing-mix model, MMM, or
  an incrementality / modeling team.
- The user asks for weekly spend and revenue by channel as a file or CSV.

Do NOT trigger:

- For an analysis of which channels work ("where should I spend?"): that is an
  analysis skill in the brain, not an export.
- For new-vs-returning or first-time-purchaser splits: the customer-segment
  gate routes them to `new-vs-returning-split` (ecommerce; the customer-segment gate in `../../always-on.md`);
  this export has no segment columns.
- For a paths / journey export: paths conversions are whole journeys and never
  mix with dashboard credit (the paths rule in `../../always-on.md`); this export is dashboard-basis
  only.

## Required tools

- `get_project_context` - the project timezone, today's date in that timezone,
  and the saved views. Reuse it if already visible (`../orientation/SKILL.md`).
- `list_project_views` - each view's saved configuration (direction, lookback,
  traffic rule, revenue group) for the provenance columns. Choose the view **by
  saved configuration, never by its name**.
- `get_filter_tree_markdown` - the top-level channels and their keys, for the
  stable taxonomy.
- `get_dashboard_report` - **one call per week**, explicit `start` / `end`,
  same view, model, and event every week. Async: each call's `started report
  polling` link passes through **verbatim** and is carried on its
  rows.
- The **code-execution tool** - computes only the week boundaries and the
  maturity cut-off date (date arithmetic), and writes the CSV
  (formatting, never metric arithmetic).

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`, and a binding field still
on its template placeholder means the brain is unbound: the skill stops and
says so rather than passing a placeholder to the MCP. Reads, from whichever
brain's config is bound:

- `default_view_id` - the view to export, **if it is backward**. If the bound
  default view is look-forward, the skill offers the backward view with the
  longest saved lookback instead (chosen by saved config, not name), or runs on
  the forward view **only if the buyer asks**, flagged.
- `primary_attribution_model` - passed as `attribution_model`.
- `primary_conversion_event` - passed as `conversion_event_name`.
- The maturity horizon: `conversion_settling_days` (DTC) or `sales_cycle_days`
  (B2B). A week whose settling horizon has not passed is marked `settling`.
  Disclose reliance while the field carries its loud default marker.
- `manual_rollup_channels` - the buyer's declared rollup channels, excluded by
  rule (step 6). Where the bound brain's config has no such field, or it is
  empty, nothing is declared and suspects go through the proposal path.

## Protocol

**On a local surface (the ask-then-write rule in `../../always-on.md`).** On Claude Code on the
customer's computer or Cowork with a connected folder, the brain builds no page or
file, because it runs no script there (orientation, Cloud or local). The
request gets one line, "Pages and files are built in Claude chat; ask there and
I will build it from the same reads.", and nothing is written.

1. **Establish project context.** Consult `../orientation/SKILL.md`'s protocol:
   reuse `get_project_context` if visible, else call it. Record the project
   timezone and today's date in that timezone (the as-of date).
2. **Resolve the view.** Read the bound view's saved configuration with
   `list_project_views`. **Default: a backward view**, because backward
   reports date outcomes by conversion date, which matches calendar-week
   modeling. A look-forward view is allowed when the buyer asks, and every row
   says so (`view_direction = forward`), with recent weeks marked `settling`.
3. **Resolve the model and event** (`../pick-attribution-model/SKILL.md`,
   `../pick-conversion-event/SKILL.md`; the customer-segment gate holds).
4. **Build the weeks.** Via the code tool: the **52** most recent complete
   Monday-start weeks before the as-of date, in the project timezone. Show the
   first and last week in the output; the boundaries are the brain's calculation.
5. **Read the channel taxonomy.** From `get_filter_tree_markdown`, the
   top-level channels and their keys. Unknown Source is a channel row like any
   other and stays in. Note each channel's type: a `Type: manual` channel is a
   rollup **candidate**, not yet a rollup.
6. **One `get_dashboard_report` per week**, same view, model, event, explicit
   `start` / `end`. For each week, read the **top-level channel rows**:
   Spend, Revenue, Conversions, verbatim. **Never** export the Total row and
   never sum rows into the file (totals are the system of record's job, not
   this export's); the week's served totals are read **only** for the copy
   check in step 9, which compares sums and writes none.
   - **Read the weeks in the foreground, in order, and never end the turn
     while any week is outstanding**. No background
     helper agents for the export. If a helper is needed, it runs in the
     foreground, and its week list is filled in and checked before launch
     (never a template placeholder). Progress notes and the final reply state
     progress consistently: a week is either done or outstanding, never both.
   - Read `../mmm-export/references/rollup-exclusion.md` (Rollup exclusion) when a channel is declared in `manual_rollup_channels`, the taxonomy shows a `Type: manual` top-level channel, or a row's Spend looks like other channels' combined, in Claude chat, Cowork or a folder (a local surface builds no file).
   - **Keep every non-duplicative channel the server serves, zero-activity rows
     included** (a served \$0 row is written as served). A channel the server
     did not serve that week is never invented as a zero row.
7. **Maturity.** Via the code tool: each week's settling date is its
   `week_end` plus the maturity horizon; a week settled on or before the as-of
   date is `settled`, else `settling`. A comparison of dates.
8. **Zero weeks.** An all-zero week is a data question first
  : check the event, the window, and the view
   before writing it. A sound zero is written as served, never dropped.
9. **Copy check, then generate everything, show the write, then ask.** The
   code tool can't open a served report: the weekly values reach it as
   literals you pass, served values copied verbatim (as in step 11).
   **Batches.** One code-tool command can't hold a year of weeks:
   the harness rejects an over-long command, and
   also one carrying a `{"` dict literal or raw Unicode whitespace. So the copy
   check and the write run in **batches of consecutive weeks**, each command
   under **5,000 characters** (at 22 channels, two or three weeks a batch):
   the file's fixed settings once, each week's values as tuples (never a dict
   literal), any unusual whitespace or symbol in a served name written as an
   escape (`\u00a0`), never pasted raw. **Working scripts stay inline in the
   code tool.** Never write a script or working file to `/tmp`, the session
   folder, `runs/` or anywhere else, and never ask the customer for a working
   file: if a step can't be done inline, say so and stop. Before the preview,
   each batch runs **read-only**: the copy check for its weeks, then the
   batch's row count and its **batch fingerprint** (SHA-256 of the batch's
   exact CSV text, the header included in the first). The **whole-file
   fingerprint** is the SHA-256 of the batch fingerprints in order, one per
   line (a plain hash of the whole file can't be
   computed before it exists without one over-long command, and this one
   still changes if any byte does). The code tool checks the copy **week by
   week**: it sums the top-level channel rows it was given for the week, for
   spend, revenue and conversions, and compares each sum with that week's
   **served totals** (the Total row). Whether a served total counts a rollup
   row is unverified (the no-semantics rule in `../../always-on.md`), so a declared or suspected rollup is
   summed both ways, with and without it. **Spend and conversions must match
   exactly.** **Revenue** (served rows can add up to the
   total plus or minus a cent or two):
   - **Exact:** the week passes.
   - **Within the rounding bound** (half a cent per row in the week, so 20
     rows allow \$0.10): the week passes **only after a fresh foreground read
     of that week**, with the code tool comparing every copied row against
     the re-read row, exactly, to the cent. **Any row that differs stops the
     write and names the week and channel.**
   - **Beyond the bound:** the write stops and names the week.

   **Never loosen the bound at runtime, and never offer the customer an
   override of it.** Conversions get no allowance: a thousandth off fails
   the week. For any failure, the fallback is the weekly report links,
   one per week, labeled, with the modeler notes and no file written (the
   documented behavior, What this skill does). When the check passes, its
   sums stay out of the reply; when it fails, show the gap for each failing
   week: the week, the copied sum, the served total, and the difference.
   When any week passed within the bound, the README and the preview carry
   one line built from the run's own numbers: "Weekly channel revenue is
   exactly as Attribution served it. In <N> of <weeks> weeks the rows add up
   to the weekly total plus or minus up to <max gap> cents, most likely
   because each row is rounded to the cent before the total is computed
   (Attribution hasn't confirmed this)." Both files are
   **fully generated before the preview**: the CSV's
   exact text built by the code tool, and the README's complete text,
   including every note the data calls for (a channel missing from some
   weeks, two channels sharing a name, a history that starts late). Nothing is
   added after the yes. Show the exact paths, in folder terms as code
   (`../../output-formatting/file-producing-outputs.md`, File locations) - the CSV
   (`exports/mmm-export-<first week_start>_<last week_end>.csv`) and its
   companion README (`exports/mmm-export-<first week_start>_<last week_end>.README.md`)
   - the columns, the CSV preview, the README **in full, exactly as it will be
   written**, and any proposed rollup exclusion, then ask for **one explicit
   yes covering both files** (and the exclusion, when one is proposed). The
   CSV preview is the whole file when it is short; when it is too long to show
   whole, it is the header, the first rows, the row count, each batch's row
   count and fingerprint, and the whole-file fingerprint. **What is written is exactly what was shown.** Any change
   after the yes - an added note, a corrected value, a dropped row - needs a
   new preview and a new yes. The same
   gate as a config write (`../../config-resolution.md`'s config-write gate), the ask-then-write
   rule's (`../../always-on.md`): never announce-then-write. `exports/` is gitignored: the file is the buyer's data and must
   never be committed.
10. **Companion README**. A plain-language note for whoever
    receives the file, written in the same gated write:
    - **What the file is:** weekly attributed spend, revenue, and conversions
      by channel, from one saved view, for calibrating a media-mix model.
    - **One plain-language line per column.**
    - **Dependent-variable warning:** do not sum these rows into total
      outcomes; the model's dependent variable comes from your system of
      record.
    - **Covariate note:** promotions, price changes, offline media, and
      seasonality are not included; join them on `week_start`, from your own
      sheet or from the Covariates section of your saved plan.
    - **Excluded rows:** any rollup left out, and why.
    - **When to re-export:** once the `settling` weeks have settled, and
      whenever the view, model, or event changes.
    - **The warranty, always** (the warranty in `../../always-on.md`): the full three-sentence
      boundary at the top of the README, whatever the session already showed.
      The file is written to leave the session, and its reader never saw it.
11. **Write on the yes, through the write path** (`../../output-formatting/file-producing-outputs.md`,
    Writes only through the write path). The **CSV** is a data export,
    written by the code tool under `exports/` only, to the path shown, **batch
    by batch** with the same batches as step 9: the first batch creates the
    file with the header, each later batch appends. Pass bare numeric literals
    to the code; strip only the currency symbol and thousands separators from
    served values (formatting, no rounding, every decimal kept), and quote the
    here-doc delimiter (`../../output-formatting/dollar-figures-and-code.md`, "Dollar figures and the
    code-execution boundary"). Then **read the whole file back** with the code
    tool: slice it by the batch row counts and check every batch fingerprint
    and the whole-file fingerprint shown in the preview; a mismatch is
    reported, never papered over. No second consent question: the one yes
    covers every batch. The **README** is a text file: write it with the
    **Write tool**, byte-for-byte the text shown. Never a code-tool or shell
    write anywhere else.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`: every Spend, Revenue, and Conversions cell is
a **served value, read verbatim** from the week's report, whose link is on the
row (the per-figure auditability rule, `../../output-formatting.md`).

- **No derivation:** no totals, no ratios (ROAS and cost per conversion are
  deliberately left out: they tempt a downstream re-derivation), no
  interpolation, no smoothing, no filling of missing weeks.
- **No summing rows** into a total or a dependent variable. The copy check's
  sums (step 9) are compared with the served totals and never written; they
  are shown only when the check fails (the gap per failing week).
- **Never mixed with paths data** (the paths rule in `../../always-on.md`).
- The code tool computes **dates only** for the file (week boundaries,
  settling dates) and formats it; its only other arithmetic is the copy check
  (step 9). It computes no metric.

## Output format

Skill-labeled, with the warranty directly beneath the label (the session's
first analysis only, or when the earlier one is no longer visible; the
companion README always carries it), then the audit line, the polling links,
the preview, and the write question. No action box (this is an export, not a
decision).

```
Analysis: MMM export

[the session's first analysis only, or when the earlier boundary is no longer visible:]
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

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
- "Export the data for marketing mix modeling."

<!-- TODO: once Attribution's documented rounding rule for served weekly totals is available, replace the README's "most likely" rounding line and its "(Attribution hasn't confirmed this)" with that rule. -->
