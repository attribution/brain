## Plan and test ledger (`plan.local.md`)

The brain's memory of what it prescribed. One ledger per brain, at
`brains/<brain>/plan.local.md`, beside `brain-config.local.md`, and like it
**gitignored**: it names the buyer's real channels, figures, and links. It is
**created and changed only through the write gate above** - show the exact
entry or change, get an explicit yes, then write. Never edit it silently: not a
status flip, not a re-check date, not an outcome note.

**Where it lives, in plain words.** In the preview, say where the
file goes in folder terms: "in your brain folder on this computer, separate
from the brain's own files." "Gitignored" means only that it is kept out of
version control and out of the brain's release; never translate it as private,
unshared or "not uploaded": the brain reads the file back in later sessions, so
its contents go to Claude whenever it is used. ("Isn't shared with the brain's
code" tells a customer nothing true.)

### Header

The ledger records the **project** (name and id) and the **brain** it belongs
to, when it was created, and which decision framework was in force. It is read
only for the **confirmed** project and brain; a ledger whose project does not
match the connected, confirmed project is **not reported** - say a plan exists
for a different account and stop there. The header carries `format_version:
1`; a ledger without it is format `0`, read as it is and offered for
updating through the gate (`../../state.md`, Format versions).

### Sections

**(a) Standing plan.** The current action-box bullets with their dates, under
a plan id `P-YYYYMMDD` (the prescription's as-of date, project time). A
**dated watch** - a scheduled re-read, or the safety watch recorded with a
buyer's own call - lives here too, with its own `re-check: <date>` line, so
every dated item the customer is told about is in the ledger. A
buyer's own call is recorded as theirs, never as a prescription. A new plan
**supersedes** the old one; superseded plans stay below the current one, dated,
each with "superseded by <id>", and are **never rewritten**. The two most recent
superseded plans stay in place; a third supersession moves the oldest,
**byte-for-byte**, to `plan-archive.local.md` (append-only), through the same
gate. Append-preserving, and bounded.

**(b) Tests.** One entry per experiment. Ids are `T-YYYYMMDD-NN`: the
prescription's as-of date plus a sequence number; never reused. Every field is
required when the entry is accepted:

```
### T-20260929-01 - Pause "<unit>" as a test (pause-and-watch)
- status: running
- prescribed: 2026-09-29 by <analysis label> (<link> - <report call>)
- action as prescribed: <the action-box headline, verbatim> (our rule: a test settles an unclear result)
- why it was set: <the finding the test rests on, in plain words, with the reads it covered>
- baseline: <metric> = <served figure>, <window> (<link> - <report call>)
- judged on: <metric>, same view / model / event (<report call to re-run>)
- decision rule: restore if <metric> falls more than <threshold> below the baseline; keep off if it holds (threshold: <value>, <default | per-test override: reason>)
- re-check: <date> (the brain's calculation: <anchor date> + <duration>)
- execution: <state> · <what the data shows> · verified through the week of <Monday> (<links - report calls>) · <buyer confirmation, verbatim, dated>
- outcome notes: <none yet | outcome in the rule's own terms, with links>
- audit: framework rule: a test settles an unclear result
```

**The outcome block (the plan is a decision record).** Every
dated entry (a test, a scheduled re-read, a dated watch such as a tracking
re-check on one line) keeps its fields and gains an **outcome block** when a
re-check settles it, written by that re-check in one gated write (in a
scheduled run, the one unattended write, `../../state.md`, Scheduled runs):

```
- outcome (<date>):
  - read: <read key> (<link> - <report call>)
  - against the baseline: <served figure> against <baseline figure>, <window> (<the change, the brain's calculation, or "not calculated">)
  - reversal rule: <fired | did not fire | could not be judged: why>
  - what was done next: <kept | restored on <date> | extended to <date> | dropped | proposed in the summary, not yet written>
```

The status line moves with it (`decided: kept`, `decided: reversed`, `decided:
no clear result`). A watch's outcome reads the same way, its "reversal rule"
line naming the condition it watched for. The outcome block is written only
for an entry that already exists: a re-check never adds an entry, a setting or
a correction on its own (a correction is the open-corrections rule's, through the gate).

**Who held a line.** A hold in the plan (a line left off the
increase list, a step not taken, a line kept back from a cut) says who held
it, on its own line in the entry or the standing-plan bullet:

```
- held by: the brain's judgment: <the reason, in plain words>
- held by: your choice ("<the customer's words>", <date>)
```

"Your choice" is written **only when the customer said so in this
session**, and the entry quotes their words and the date they said them. A
hold the brain judged (a ramped line the renderer calls eligible that the
brain holds because its profit fell, say) is always "held by the brain's
judgment: <reason>" (in prose: "held by the brain's judgment: profit fell
by half; let the next re-read settle it"), never "held by your choice", even
when the customer said yes to the plan that carried it: a yes to the plan
approves the save, it does not make the brain's judgment theirs. A hold read
from an earlier save keeps the holder it was saved with. A held-by line
without one of these two forms is not written; the save's preview shows it.

**In Flight and Decided.** The plan doc in a Claude Project
(`../../state.md`, The Project backend) carries the entries under two headings,
`## In flight` (proposed, running, due) and `## Decided` (decided, dropped,
superseded), so the recap's and the board page's "Tests" and "What we are
watching" read straight from it. **The fold:** a Decided entry older than
180 days (from its outcome date) folds to one line, `- <id> · <action> ·
<outcome> · <date>`; the fold is part of a save that was writing the plan
anyway, shown in that save's preview, never a write of its own. The Project
plan doc has no separate archive. The open-corrections sweep (the open-corrections rule in `../../always-on.md`) covers every entry in it.

- **Plain words in the file.** The
  plan file is a customer-readable file, so nothing in it is internal: rules
  are cited in plain words, and **the entry's `audit:` line names the rule by
  its plain words too (the plan doc lives in the
  customer's Project; "framework rule: a test settles an unclear result",
  never the code)**; the code stays in chat audit lines only, and the brain
  maps the plain words back to the code through the framework's table, one to
  one. An entry saved with `framework rule DF-TEST` still reads as the same
  rule and is rendered in the new words when a write touches it. A
  calculated date is "the brain's calculation", and statuses and execution
  states use the plain labels below. **Old labels still read**: a plan saved with `active`, `adjudicated-kept`,
  `DATA-VERIFIED`, `BUYER-ATTESTED` or `(per DF-TEST)` loads as the same
  field; never rewrite an old label silently (changing a saved plan is a gated
  write), and a write that touches the entry anyway renders it in the new
  labels.
- **A cap check names one window.** An entry's
  `audit:` line that records the step-cap check ("cap check DF-STEP: 2.4% of
  total spend") names the share's window and denominator, computed once on one
  window by the code tool. A preview never records a sum of shares from
  different windows; it records each on its own window, or the refusal
  ("these shares are on different windows and cannot be added").
- **"Why it was set" (the open-corrections rule in `../../always-on.md`).** The field the open-
  correction rule checks. An older plan has none; its reason is
  read from the action-box justification the entry was prescribed with.
- **The "judged on" label.** The field the customer
  sees is `judged on:`. Older plans carry it as
  `adjudicating metric:`; read either label as the same field, so saved plans
  still load. Never rewrite an old label silently: changing a saved plan is a
  gated write, and the old label is harmless where it stands.
- **Not adjudicable, not accepted.** An entry without a concrete **baseline**
  (figure, link, window, basis) and a concrete **threshold** is refused at the
  gate: a rule with nothing to compare against cannot be adjudicated, only
  re-argued. The threshold defaults to the brain's `test_moved_threshold` field
  (a loud-marked default that `DF-TEST` cites); a per-test override is allowed
  and the entry says so.
- **Every link travels with its report call** (tool, view, model, event,
  window, scope). Whether a polling link still opens months later is not
  vendor-confirmed, so the call is what keeps a figure reproducible.
- **Status (plain words):** `proposed`, `running`, `due`, `decided:
  kept`, `decided: reversed`, `decided: no clear result` (next step: extend or
  re-design the test, never a cut), `dropped`, `superseded by <id>`. Old
  labels read as: `active` = running, `adjudicated-kept` = decided: kept,
  `adjudicated-reversed` = decided: reversed, `adjudicated-inconclusive` =
  decided: no clear result, `abandoned` = dropped.
- **Open correction (the open-corrections rule in `../../always-on.md`).** When a read
  contradicts an entry's "why it was set" (a test set on "no orders on every
  read", then a read finds half an order on that line), the entry is **not**
  changed silently: the read's output offers the correction through the gate,
  showing the exact new lines (the reason restated with the new read, and
  whether the test still stands, with the read's link and call). Until the
  customer says yes or no, the correction is **open**: it lives in the
  session, and every recap, board page, dashboard, hand-off list and check-in
  carries "the reason this test was set no longer holds; correction pending
  your yes" for that entry. A yes writes the corrected lines plus `- corrected:
  <date> - <what changed, plain words> (<link - report call>)`; a no keeps the
  entry and records nothing, and the pages then state the entry with the new
  read beside it ("set on no orders; the <date> read found about half an
  order"), never the superseded claim alone.
- **Tests that share a baseline.** Two tests with the
  same baseline, the same judged-on metric and the same start date are one
  experiment. The preview proposes them **merged by default**: the smaller
  (by baseline spend) folded into the larger as an added line of the same
  test, and the smaller's entry marked `status: superseded by <larger id>`
  with its fields kept (ids are never reused or deleted), in the same gated
  write. The preview offers the alternative in one line ("Or I can keep them
  as two separate tests; say which."), never the merge as the alternative.
- **Retention.** Adjudicated tests stay 180 days after adjudication (a recap
  cites them), then move to the archive through the gate (in a folder); in a
  Claude Project's plan doc they fold to one line instead (The outcome block,
  In Flight and Decided, above).

**Execution field renderings.** Spend-visible actions (a pause, a scale) are
read from the unit's weekly served spend series (`../../decision-framework.md`,
Adjudicating a test); every rendering states the week granularity:

- `not started yet · prescribed <date>; no complete week since` - too early
  to read. (Old label: `PENDING`.)
- `confirmed in the data · spend on <unit> was $0 from the week of <Monday> · checked through the week of <Monday> (<links>) · you confirmed what and where on <date>: "<verbatim>"` (old label: `DATA-VERIFIED`)
- `in your words · <date>: "<verbatim>"` - non-spend actions (a tracking fix,
  a covariate event) only; data cannot testify to them. (Old label:
  `BUYER-ATTESTED`.)
- `not done yet · prescribed <N> days ago (the brain's calculation), spend unchanged through the week of <Monday> (<link>)` (old label: `UNVERIFIED - never-executed`)
- `you said it was done, but spend continues · you said on <date>: "<verbatim>"; spend continues through the week of <Monday> (<link>)` (old label: `DISCREPANCY - confirmed-but-continuing`)
- `spend came back mid-test · spend resumed the week of <Monday> (<link>)` -
  the test window is compromised; the entry waits on the buyer's choice
  (decide on what we have so far, restart, or drop) and its days are not
  counted on. (Old label: `BROKEN`.)

**(c) Covariates.** Buyer-supplied, dated events that move outcomes but are not
in the data: promotions, price changes, offline media, outages. Ids are
`C-YYYYMMDD-NN` (the event's date). Each is recorded "in your words". This is the slot
the MMM export's companion README points at: covariates attach by week.

**(d) Changes you made.** Changes the customer reports making to
their own campaigns, budgets or settings ("we cut prospecting budget in half
on October 1"), each dated, with the lines it touches. Ids are
`K-YYYYMMDD-NN` (the change's date). **Spend changes are dated by the brain:** when the recent-change check finds a spend step, the
entry carries the brain's date and figures from the dating read, and the
customer's own words only for the why:

```
### K-20261001-01 - Search - Brand budget raised
- what changed: spend on "Search - Brand" stepped up on 2026-10-01 from $120.00 a day to $240.38 a day (the brain's calculation over [the dating read's link - report call])
- why, in your words: 2026-10-09: "we raised brand for the fall sale"
- lines it touches: Search - Brand
```

A change the customer reports that no read can date (a tracking fix, a price
change) is recorded in their words only, as before. A prescription on a line
with a recorded change in the last 14 days says so instead of prescribing as
if the line were untouched (`../briefing/SKILL.md`, the recent-change check).

### Who writes it

- The **plan-bearing** analyses offer, at the end of their action box, to
  record their prescriptions here (a gated write, never automatic).
- **Session-open reconciliation** (`../orientation/references/standing-plan.md`, the standing-plan
  beat) proposes execution-state changes and adjudication outcomes here.
- **A re-check that settles an entry** (orientation A5c in chat, or a
  scheduled run under `../../state.md`, Scheduled runs) writes its outcome block: in chat through the gate; in a scheduled run as the one unattended
  write the task's creation authorized, or, when the tool is absent or the
  write fails, proposed in the run's summary for the next chat to write on a
  yes.
- The **recap** (`../recap/SKILL.md`) only reads it.
