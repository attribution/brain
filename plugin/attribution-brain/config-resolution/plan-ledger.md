## Plan and test ledger (`plan.local.md`)

At `brains/<brain>/plan.local.md`, gitignored. **Changed only through the write gate**, never silently (not even a
status, date or note).

**Where it lives, in plain words.** "in your brain folder on this computer, separate from the brain's own files."
Never call it private, unshared or not uploaded.

### Header

Project (name and id), brain, creation date, decision framework in force, `format_version: 1` (none = format `0`, read
as is and offered for updating, `../../state.md`, Format versions). Read only for the **confirmed** project and brain;
for another project say a plan exists for a different account and stop.

### Sections

**(a) Standing plan.** Dated action-box bullets under `P-YYYYMMDD` (as-of date). A **dated watch** has its own
`re-check: <date>` line; a buyer's own call is recorded as theirs. A new plan **supersedes** the old ("superseded by
<id>", **never rewritten**); two stay, a third moves the oldest **byte-for-byte** to `plan-archive.local.md`
(append-only) through the gate.

**(b) Tests.** Ids `T-YYYYMMDD-NN` (as-of date + sequence; never reused). Every field required:

```
### T-<YYYYMMDD>-<NN> - Pause "<unit>" as a test (pause-and-watch)
- status: running
- prescribed: <date> by <analysis label> (<link> - <report call>)
- action as prescribed: <the action-box headline, verbatim> (our rule: a test settles an unclear result)
- why it was set: <the finding the test rests on, in plain words, with the reads it covered>
- baseline: <metric> = <served figure>, <window> (<link> - <report call>)
- judged on: <metric>, same view / model / event (<report call to re-run>)
- decision rule: restore if <metric> falls more than <threshold> below the baseline; keep off if it holds (threshold: <value>, <default | per-test override: reason>)
- re-check: <date> (calculated by code: <anchor date> + <duration>)
- execution: <state> · <what the data shows> · verified through the week of <Monday> (<links - report calls>) · <buyer confirmation, verbatim, dated>
- outcome notes: <none yet | outcome in the rule's own terms, with links>
- audit: framework rule: a test settles an unclear result
```

**The outcome block (the plan is a decision record).** A re-check that settles a dated entry adds, in one gated write
(scheduled: `../../state.md`, Scheduled runs):

```
- outcome (<date>):
  - read: <read key> (<link> - <report call>)
  - against the baseline: <served figure> against <baseline figure>, <window> (<the change, calculated by code, or "not calculated">)
  - reversal rule: <fired | did not fire | could not be judged: why>
  - what was done next: <kept | restored on <date> | extended to <date> | dropped | proposed in the summary, not yet written>
```

The status moves with it. A re-check never adds an entry, setting or correction on its own.

**Who held a line.** Every hold in the plan says who held it:

```
- held by: the brain's judgment: <the reason, in plain words>
- held by: your choice ("<the customer's words>", <date>)
```

"Your choice" **only when the customer said so in this session**, quoted and dated; a brain hold stays the brain's
even after a yes to the plan. A saved hold keeps its holder; no other form is written.

**In Flight and Decided.** The Project plan doc (`../../state.md`, The Project backend) uses `## In flight`
(proposed, running, due) and `## Decided` (decided, dropped, superseded). **The fold:** a Decided entry 180 days past
its outcome folds to `- <id> · <action> · <outcome> · <date>`, only inside a plan save, in its preview.

- **Plain words in the file.** No internal codes: the `audit:` line reads "framework rule: a test settles an unclear
  result", never the code. **Old labels still read** (`active`, `adjudicated-kept`, `DATA-VERIFIED`,
  `BUYER-ATTESTED`, `(per DF-TEST)`, `framework rule DF-TEST`, `adjudicating metric:` for `judged on:`) as the same
  field; never rewritten silently, but rendered in new labels when a write touches the entry.
- **A cap check names one window.** An `audit:` step-cap line ("cap check DF-STEP: 2.4% of total spend") names the
  window and denominator, computed by the code tool; shares from different windows are never summed ("these shares are
  on different windows and cannot be added").
- **"Why it was set" (the open-corrections rule in `../../always-on.md`).** Older plans: the action-box justification.
- **Not adjudicable, not accepted.** No concrete **baseline** (figure, link, window, basis) and **threshold**: refused
  at the gate. The threshold defaults to `test_moved_threshold` (cited by `DF-TEST`); a per-test override says so.
- **Every link travels with its report call** (tool, view, model, event, window, scope).
- **Status (plain words):** `proposed`, `running`, `due`, `decided: kept`, `decided: reversed`, `decided: no clear
  result` (next step: extend or re-design the test, never a cut), `dropped`, `superseded by <id>`. Old: `active` =
  running, `adjudicated-kept` = decided: kept, `adjudicated-reversed` = decided: reversed, `adjudicated-inconclusive` =
  decided: no clear result, `abandoned` = dropped.
- **Open correction (the open-corrections rule in `../../always-on.md`).** A read that contradicts "why it was set" is
  offered as a gated correction. Until a yes or no it is **open**, and every recap, board page, dashboard, hand-off list and check-in carries "the reason this
  test was set no longer holds; correction pending your yes". A yes writes the lines plus `- corrected: <date> - <what
  changed, plain words> (<link - report call>)`; on a no, pages show the new read beside the entry.
- **Tests that share a baseline.** Same baseline, judged-on metric and start date: one experiment, **merged by
  default** in the preview (the smaller by baseline spend folded into the larger; its entry `status: superseded by
  <larger id>`, fields kept), in the same write, with: "Or I can keep them as two separate tests; say which."
- **Retention.** Adjudicated tests archive (gated) after 180 days; a Project doc folds them.

**Execution field renderings.** Spend-visible actions are read from the unit's weekly served spend
(`../../decision-framework.md`, Adjudicating a test):

- `not started yet · prescribed <date>; no complete week since` (old label: `PENDING`)
- `confirmed in the data · spend on <unit> was $0 from the week of <Monday> · checked through the week of <Monday> (<links>) · you confirmed what and where on <date>: "<verbatim>"` (old label: `DATA-VERIFIED`)
- `in your words · <date>: "<verbatim>"` - non-spend actions only (old label: `BUYER-ATTESTED`)
- `not done yet · prescribed <N> days ago (calculated by code), spend unchanged through the week of <Monday> (<link>)` (old label: `UNVERIFIED - never-executed`)
- `you said it was done, but spend continues · you said on <date>: "<verbatim>"; spend continues through the week of <Monday> (<link>)` (old label: `DISCREPANCY - confirmed-but-continuing`)
- `spend came back mid-test · spend resumed the week of <Monday> (<link>)` - waits on the buyer's choice (decide on
  what we have so far, restart, or drop); its days are not counted. (Old label: `BROKEN`.)

**(c) Covariates.** Dated outside events (promotions, outages), `C-YYYYMMDD-NN`, "in your words"; joined by week to a
media-mix export.

**(d) Changes you made.** Reported changes, dated, with lines touched; `K-YYYYMMDD-NN`. **Spend changes are dated by the brain** from the recent-change check's dating read; the
customer's words only for the why:

```
### K-<YYYYMMDD>-<NN> - <line> - <what changed>
- what changed: spend on "<line>" stepped <up | down> on <date> from <amount> a day to <amount> a day (calculated by code from [the dating read's link - report call])
- why, in your words: <date>: "<the customer's words>"
- lines it touches: <line>
```

An undatable change is recorded in their words only. A prescription on a line changed in the last 14 days says so
(`../briefing/SKILL.md`, the recent-change check).

### Who writes it

- **Plan-bearing** analyses offer, at the end of their action box, to record prescriptions (gated).
- **Session-open reconciliation** (`../orientation/references/standing-plan.md`) proposes execution and outcome changes.
- **A re-check that settles an entry** (orientation A5c, or a scheduled run under `../../state.md`, Scheduled runs)
  writes its outcome block: in chat through the gate; in a scheduled run as the one authorized unattended write, or,
  if the tool is absent or the write fails, proposed in the run's summary.
- The **recap** (`../recap/SKILL.md`) only reads it.
