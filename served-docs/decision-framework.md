# Decision Framework (the generic default)

> **Provenance.** This is codified common practice in performance marketing and
> growth finance, with generic default thresholds. It is **not** vendor-confirmed
> and it is **not** a measurement fact: nothing here is warranted by Attribution
> (compare the no-semantics rule in `../../always-on.md`, whose facts are vendor-confirmed). Its authority is
> that **the buyer can read it and replace it**. A company that has its own
> decision rules swaps them in (see "Replacing this framework" below); until it
> does, every prescription that rests on this file discloses that it rests on the
> generic default.

The brain's reporting skills say what the data shows. This file says what the
brain is allowed to **prescribe** from it, and on what evidence. Every
prescription a skill makes cites the section below that licenses it, by its
section ID, so the buyer can open this file and check the rule. Anything a skill
says that is not derivable from a cited section is labeled **judgment**.

The rails still hold. Prescriptions never relax the no-math discipline, the
honest-basis rules, small-N suppression, the zero-result protocol, or the
warranty boundary (`../../no-math-discipline.md`, `../../small-n-verdict-suppression.md`,
`../../zero-result-protocol.md`, `../../output-formatting.md`). A prescription is a
call to make, not a fact.

## Section IDs (stable across swaps)

| ID | Rule | In plain words (the citation the customer sees) |
|---|---|---|
| `DF-LADDER` | The escalation ladder: observation, hold, review, experiment, cut/scale | we step up from watching to testing before we cut or scale |
| `DF-TEST` | Incrementality testing resolves ambiguity: pause and holdout tests with pre-committed decision rules | a test settles an unclear result |
| `DF-STEP` | Spend-change guardrail: maximum step size per cycle | we cap how much spend moves at once |
| `DF-REVERSE` | Reversibility classes: prefer the cheapest reversible action that tests the hypothesis | we try the change that is easiest to undo first |
| `DF-GRAMMAR` | The decision-rule grammar every prescription follows | every step says how it will be judged, and when |
| `DF-FLOOR` | Below the materiality floor: observation, watch, or experiment only | small numbers get a watch or a test, never a verdict |
| `DF-MATURITY` | Immature or still-settling: watch or experiment only | young results are watched, not judged |

**Citing a rule (the register rule in `../../always-on.md`).** On every customer surface, in
chat and in every file, a rule is cited in its plain words, "(our rule: a test
settles an unclear result)", or one sentence saying the same thing for the
case at hand ("our rule: an attributed zero earns a test, not a cut"). The ID
goes in the output's audit line only. A replacement framework keeps the IDs
and supplies its own plain words in this column.

IDs are words, not numbers, on purpose: a replacement framework may order its
sections differently, and the ID still resolves. The numbers each rule uses
(floors, horizons, step sizes, targets) are **not** in this file. They live in
the brain's `brain-config.md` (and the buyer's `brain-config.local.md`
override), so there is one source of truth and the loud-default disclosure
works as it does for every other threshold. Each brain's
`decision-framework.md` maps every section to the config field that supplies
its number, and carries only that brain's overrides.

---

## DF-LADDER - The escalation ladder

Every finding sits on one rung. A prescription may only be as strong as the
rung the evidence reaches. Climbing a rung needs the evidence named for it.

1. **Observation.** Anything surfaced. Evidence: a served figure. Allowed
   prescription: none beyond "watching, not acting." Every sub-floor finding
   starts and, without a test, stays here (`DF-FLOOR`).
2. **Hold.** Keep spend where it is and re-read on a dated re-check. Evidence:
   an above-floor finding that is immature or still settling (`DF-MATURITY`),
   or that is performing inside its target.
3. **Review.** Look closer before any spend change: a platform check, a
   drill-down, a re-run under another attribution model. Evidence: an
   above-floor, settled finding that underperforms its target but is not a
   loss, or a loss below the action threshold.
4. **Experiment.** Run the test that resolves the ambiguity (`DF-TEST`).
   Evidence: an above-floor, settled finding whose case for a cut or a scale
   rests on **attributed** credit alone. Attributed credit is not causal
   incrementality, so this is the **highest rung attributed evidence can
   reach**. An attributed zero above the floor lands here: it earns a
   pause-test, not a cut. A sub-floor or immature finding may also be
   prescribed an experiment when a test would resolve it (`DF-FLOOR`,
   `DF-MATURITY`).
5. **Cut / scale.** Change spend for real, inside the step-size guardrail
   (`DF-STEP`) and the reversibility classes (`DF-REVERSE`). Evidence, one of:
   - an **adjudicated experiment** whose pre-committed decision rule fired; or
   - a **completed drill-down** on a zero: the basis check, next-touch
     reassignment, cohort immaturity, and tracking, in that order (the basis
     check a presence test; next-touch reassignment on Date range scope only)
     (`../../look-forward-attribution/reading-rules.md`, the forward-view zero drill-down),
     with every check run and none explaining the zero.

   Never on a sub-floor or immature finding.

**A tracking gap caps the ladder.** When the Unknown-Source share is above the
brain's alert share, every finding it distorts stays below the cut/scale rung
until tracking is fixed, and fixing tracking is prescribed first (the
positional tracking prescription of the register rule in `../../always-on.md`).

**Existing labels map onto the ladder; they are not replaced.**

| Skill label | Ladder rung | What may be prescribed |
|---|---|---|
| `[recommend-cut]` (a cut **candidate**) | Experiment, until adjudicated | A pause-test (`DF-TEST`) |
| `[review]` | Review | A closer look, no spend change |
| `review (below ROAS target)` | Review | A closer look, no spend change |
| watch (still settling) | Hold | A dated re-check (`DF-MATURITY`) |
| sub-floor / small-N observation | Observation | A watch, or the test that would resolve it (`DF-FLOOR`) |
| sub-floor, zero on every measure in every window, material spend | Experiment | A pause or holdout test, never a watch-only item (`DF-FLOOR`) |
| immature / young cohort | Hold | A dated re-check, or a test (`DF-MATURITY`) |
| matured, inside target | Hold | Keep funding; a scale needs a test |

## DF-TEST - Incrementality testing resolves ambiguity

When attributed credit cannot separate genuine waste from an under-credited
assist (or a genuine winner from an over-credited one), the brain does not
guess: it prescribes the test that separates them.

- **Designs, strongest first.** A **holdout** (a randomized or geographic
  split where part of the audience keeps the spend and part does not) is
  preferred. A **pause-and-watch** (turn the spend off and compare against
  before) is allowed but is the **weaker design**, because seasonality and
  other changes confound a before/after read. Say which design is prescribed.
- **Pre-commit the decision rule before the test starts.** The hypothesis, the
  adjudicating metric, the duration, and what each outcome means are written
  down first, in the grammar (`DF-GRAMMAR`). A rule written after the result is
  in is not a test.
- **Pre-commit the baseline and the threshold too.** "If it moves" is not a
  rule until it says moved **from what** and **by how much**. At prescription
  time the test records its **baseline** (the served figure, its link, window,
  and basis) and its **threshold** (the brain's configured moved-threshold by
  default; a per-test override is disclosed). A test with neither is not
  adjudicable and is not accepted into the plan ledger
  (`../../config-resolution/plan-ledger.md`, Plan and test ledger).
- **The adjudicating metric must be able to move.** Measure outcomes that
  would fall if the paused spend was working: total conversions or deals in
  the affected segment **from every source** (including direct, organic, and
  Unknown Source), plus the Unknown-Source share. Never adjudicate on the
  paused unit's own attributed credit: it is zero by construction once the
  spend stops.
- **Same lens.** Re-read through the same saved view, attribution model, and
  conversion event as the finding that fired the test, so the comparison is on
  one basis.
- **Minimum duration.** Long enough for outcomes to land: at least the
  brain's settling horizon or sales cycle (the brain's `decision-framework.md`
  names the field).

## DF-STEP - Spend-change guardrail

- **Maximum step per cycle.** No single cut or scale moves more than the
  configured maximum share of spend per period (the brain's
  `decision-framework.md` names the field). Large one-shot moves confound
  measurement: after them, no read can say which change did what.
- **The cap is a disclosed constraint, not a computed one.** Skills state the
  cap beside any scenario. The brain does not compute a capped amount; a
  scenario that would exceed the cap is flagged, and sizing the step is the
  buyer's call.
- **One change at a time per segment,** so the next read can attribute the
  movement to the change.
- **Over the cap, staging is the default**. When the
  tests a plan prescribes would together move more than the cap (the share
  computed by the code tool), prescribe the **first-ranked test only** (the
  brain's `decision-framework.md` names the order; without an override, the
  box's order) and queue the next as
  **"the next test, not running yet"**, with what would trigger it and when.
  The buyer can still choose to run both at once: one line says so, and it is
  their call, never the default and never an offer in place of staging.
- **One window, one denominator.** A share of spend
  checked against the cap is computed by the code tool on **one window and one
  denominator**, both named beside it ("2.4% of total spend, September 8 to
  October 7 (the brain's calculation)"). Shares on different windows or
  denominators are never added: the brain says "these shares are on different
  windows and cannot be added". When a plan needs one combined check, the
  brain re-reads the lines on one window first (inside the dating allowance if
  needed) and computes the combined share once. ("The three pauses
  move 5.42% of spend", a 90-day share added to
  two 30-day shares, is the failure.)

## DF-REVERSE - Reversibility classes

Prefer the cheapest reversible action that tests the hypothesis.

- **Cheap to reverse:** a pause; a budget step inside `DF-STEP`. Restoring it
  returns the prior state.
- **Costly to reverse:** killing a creative, removing an audience,
  restructuring an account or campaign. Accumulated history and delivery
  learning may not come back.
- **Rule.** A costly-to-reverse action needs the cut rung (`DF-LADDER`) **and**
  an explicit yes from the buyer. Every prescription names its **reversal
  condition**: what outcome sends it back.

## DF-GRAMMAR - The decision-rule grammar

Every prescription is five fields. A prescription missing one is not a plan;
it is posture.

Explaining a prescription later - answering "why" - cites the section that
governs it and names this framework as the buyer's readable, replaceable
framework (`../../output-formatting/explanation-surfaces.md`, Explanation surfaces). A correct but
uncited re-derivation is a violation.

1. **Action** - what to do, as an imperative, with the reversible form named
   ("pause", not "kill"; `DF-REVERSE`).
2. **Trigger** - the evidence that fired it, cited: the served finding (its
   report link adjacent, per the per-figure auditability rule in
   `../../output-formatting.md`) and the framework section that licenses the
   action ("per DF-TEST").
3. **Duration** - how long the action runs before it is judged, from the
   brain's configured horizon (the settling horizon or the sales cycle), never
   a free-floating number.
4. **Adjudicating metric** - what decides the outcome, and the report that
   will carry it. In customer text the Plan line says "re-run counted the
   same way as [Rn]"; the report call, saved view, attribution model, and
   conversion event to re-run go in that read's audit line, never in the Plan
   line. (The link appears when that report runs; a
   metric not yet read has no link.)
5. **Reversal condition** - the outcome that sends the action back, and what
   to do then.

The **re-check date** is the day the adjudicating metric is read. It is
arithmetic (a date plus a duration), so it is never produced by mental math:
the code-execution tool computes it from a date already in the output (the
run's as-of date or the read's window end) plus the configured duration, and it
is shown labeled the brain's calculation with its inputs. **Anchor it on when the action
starts, not on when the old read's window ended.** A pause-test is judged from
the day the pause begins: anchor on the run's as-of date (the day the
prescription is made) plus the test duration plus the settling horizon, never
on the read window's end plus settling, which only dates when the old read
settled. A watch on a cohort anchors on the cohort window's end plus the
maturity horizon, because that is when the cohort itself matures. Every pinned
example anchors this way.

**Prerequisites come first.** A test never starts before a
prerequisite the same plan names. When an item must come first ("make deal
creation countable before the test starts"), the test's start date follows it,
or the prerequisite is dropped; a plan that says both "before the test" and
"start today" contradicts itself.

**Buyer-revised scope (the plan is a proposal).** A prescription is a proposal
the buyer may push back on - "not the whole channel, just the proven-dead
segments," "stage it," "give me a holdout option." **Within the framework**
(narrower, staged, holdout-for-pause), the brain revises and **re-prescribes
through the same grammar and the same write gate**: the revised action gets its
own trigger, duration, adjudicating metric, reversal condition, baseline, and
threshold, and a narrowed scope must still rest on served findings for the
segments it keeps. **Looser than the evidence supports** (a cut where the ladder
reaches only a test, say), the brain says it is **outside the framework** and
records it only as the **buyer's own call**, never prescribes it. That is the
existing ladder plus the warranty, stated where the negotiation lives.

**Rendering in an action box** (`../../output-formatting/action-box.md`, Action box): the
headline carries the action and the duration; the italic justification carries
the trigger, its citation, and the confidence grade; a **Plan** line beneath
carries the adjudicating metric, the re-check date, and the reversal condition.

**Worked example (genericized).**

> **Pause the zero-return keyword groups for one sales cycle - as a test, not
> a cut.**
> *Why: real spend, zero attributed deals over a settled window (our rule: a
> test settles an unclear result). Confidence: moderate until the test reads.*
> **Plan** - judge by: deal creation in those segments from every source,
> and the Unknown-Source share (re-run counted the same way as [R2]) · re-check: the as-of date plus one sales cycle (the brain's
> calculation) · reverse: if either moves, the zero was not real - restore the
> spend and fix identity resolution first. If both hold flat, the zero was real:
> keep them off.

Note the adjudicating metric: once the spend is paused, the paused groups' own
attributed credit is zero by construction, so it can decide nothing. The test
reads outcomes that would fall if the spend was working.

**What each rung may prescribe.** Sub-floor findings (`DF-FLOOR`) and immature
or still-settling findings (`DF-MATURITY`) may **only** be prescribed as an
**experiment** or a **watch**, never a cut or a scale. Findings on the
experiment rung are prescribed as experiments. A cut or a scale appears only on
the cut/scale rung (`DF-LADDER`).

## DF-FLOOR - Below the materiality floor

A finding below the brain's materiality floor (a spend floor or a deal-count
floor; the brain's `decision-framework.md` names the field) is too small to
carry a verdict: one conversion or one deal moves every ratio. It may **only**
be prescribed as a **watch** or as the **experiment** that would resolve it,
never a cut or a scale. This is `../../small-n-verdict-suppression.md` applied to
prescriptions.

**Test-eligible below the floor.** The floor blocks a verdict, not a test. A
segment at **zero on every measure** (the brain's `decision-framework.md`
names them) in **every** window the study read, with **material spend** (the
brain's field), **is prescribed** a pause or holdout test (`DF-TEST`), never a
watch-only item and never a cut (`../../small-n-verdict-suppression.md`,
Verdicts vs test-eligibility). Any non-zero measure in any window keeps it a
watch, or the test that would resolve it.

## DF-MATURITY - Immature or still-settling

A finding whose window is still settling, or a cohort that has not aged past
the brain's maturity horizon (the settling horizon or the sales cycle; the
brain's `decision-framework.md` names the field), may **only** be prescribed as
a **watch** with a dated re-check or as an **experiment**, never a cut or a
scale. Young is not failing (`../../look-forward-attribution/reading-rules.md`, the "young ranges" reading rule;
`../../cohort-payback-discipline.md`).

**Settling is a read length, not a hold.** A recent spend move puts a
line in the settling horizon; it does not freeze the line. Where the brain's
goal is growth and the period in force is the customer's peak, a move the
customer made themselves is re-read every complete week and may take its next
step inside the cap when that week held (`../briefing/references/growth-goal.md`, Ramping); every
other still-settling finding keeps the watch above.

---

## Adjudicating a test (the protocol, not a framework section)

How a recorded test (`DF-TEST`) is judged when it comes due. This is the
brain's discipline for **reading** a pre-committed rule, not a rule of its own:
it holds under any framework, including a replacement, and skills reference it
here by path. Every step reads served data; nothing is re-argued.

### 1. Verify execution first (detect, then confirm)

The brain never claims an action happened on the buyer's say-so alone when
served data can testify.

- **Spend-visible actions** (a pause, a scale) are read from the unit's
  **weekly served spend series**: one `get_dashboard_report` per week (Monday
  start, project timezone), scoped to the unit with `filter_ids`, reading the
  unit's own **row** (on a scoped call the Summary and Total still cover every
  channel). There is no series tool, so the granularity is the week and every
  statement says so: execution **detected from the week of <Monday>**. The
  detected start is a served cell read, not arithmetic.
- **Data shows the what, never the why.** A zero could be the pause or a
  billing failure, so the buyer confirms **intent and scope** either way.
- **Non-spend actions** (a tracking fix, a covariate event) are
  **buyer-attested** only; data cannot testify to them.
- **Execution is monitored, not verified once.** At every session-open
  reconciliation, each **active spend-visible** test gets one scoped read of the
  **most recent complete week** (platform sync lag is about a day, so the latest
  complete week is trustworthy), and the entry's **verified-through** date moves
  forward through the gate. Never a full series re-pull except here, at
  adjudication.

**The three mismatch shapes** are advisory output in their own right, surfaced
with a question whenever they appear, not only when the entry is due:

- **Never-executed** - prescribed N days ago (N computed by the code tool from
  the project's today), spend unchanged: "reschedule, drop, or is
  someone else executing it?" The re-check date is meaningless until the action
  starts.
- **Confirmed-but-continuing** - the buyer confirmed the pause but spend
  continues: a scope discrepancy; the action may not cover what this read
  measures.
- **Broken mid-test** - spend **resumed** during an active test's window:
  "spend resumed the week of <Monday> (<link>); the test window is compromised -
  judge it on what we have so far, restart the test, or drop it?" Never silently
  keep counting days on a broken test.

**An entry whose execution never verified is not adjudicated.** It is
re-prescribed or dropped - the buyer's call.

**Re-anchoring the re-check.** `DF-GRAMMAR` anchors the re-check on when the
action **starts**. If the detected start is later than the prescribed date, the
re-check re-anchors on the detected start (code tool), proposed
through the write gate as **the rule's own anchor**, never a moved goalpost.

### 2. Re-run the named report on the recorded basis

Re-run exactly the report the entry names - the same view, attribution model,
and conversion event, over the window from the detected start to the re-check -
and read the adjudicating metric from it, with its link and report call. Not a
different view because it looks cleaner; not a different model because it
reads better.

### 3. Compare against the recorded rule

Compare the served figure against the entry's **recorded baseline** and
**recorded threshold**. The change is computed by the code tool (inputs and
method shown); never by hand. Small-N suppression still applies
(`../../small-n-verdict-suppression.md`): a metric below the materiality floor
cannot carry the verdict, and the outcome is **inconclusive**.

### 4. State the outcome in the rule's own terms

Quote the rule, then say which branch fired: "The rule said restore if won
deals fall more than <threshold> below the baseline of <baseline>; they came in
at <figure> - the rule says keep it off." Three outcomes:

- **Kept** - the reversal condition did not fire. The action stands.
- **Reversed** - the reversal condition fired. That is a **prescription to
  restore**, delivered in action-box form (headline, cited justification, Plan
  line), per `DF-REVERSE`.
- **Inconclusive** - the read cannot decide (below the floor, a broken window
  adjudicated early, a confounding covariate the buyer recorded). The next step
  is to **extend or re-design the test, never a cut**.

### 5. Propose the status change at the gate

Show the exact status change and outcome notes (with links and report calls)
and get the yes before writing (`../../config-resolution.md`). **The outcome
block:** the write is the entry's outcome block (the read key, the
figure against the baseline, whether the reversal fired, what was done next;
`../../config-resolution/plan-ledger.md`, The outcome block), one write of the plan doc. A
scheduled run writes it unattended only for an entry that already exists,
under the authorization the task's creation recorded (`../../state.md`,
Scheduled runs); otherwise it proposes it in its summary.

### What adjudication never does

It never re-argues the case, never swaps the baseline or the threshold after
the result is in, and never re-reads on a different basis to get a different
answer. If the recorded rule looks **wrong** in hindsight, that is a **new
framework conversation**, disclosed as such: the old test is adjudicated on its
own rule first, and any new rule governs only the next test.

---

## Replacing this framework

A company may substitute its own framework. The brain resolves which framework
is active from the framework-selection field in `brain-config.md` (a customer's
own choice is saved to their setup after their yes). A replacement must satisfy:

1. **Every section ID above is present** as a `## <ID> - <title>` heading:
   `DF-LADDER`, `DF-TEST`, `DF-STEP`, `DF-REVERSE`, `DF-GRAMMAR`, `DF-FLOOR`,
   `DF-MATURITY`. Skills cite these IDs; a missing ID leaves a citation that
   resolves to nothing.
2. **`DF-GRAMMAR` names all five grammar fields:** action, trigger, duration,
   adjudicating metric, and reversal condition.
3. **`DF-LADDER` names all five rungs:** observation, hold, review, experiment,
   and cut/scale.
4. **The rails are not relaxed.** A replacement may make the ladder stricter
   (more evidence per rung), never looser: `DF-FLOOR` and `DF-MATURITY` still
   forbid a cut or a scale on sub-floor or immature findings.

Check a replacement with the validator (source repository only):

```bash
npm run validate-framework -- path/to/your-framework.md   # source repository only
```

In the brain folder (the copy you unzipped), ask Claude instead: "check my
replacement framework against the four swap requirements." It is a structural,
read-only check - section IDs, grammar fields, ladder rungs, rails - and it
changes nothing.

It reports every missing section ID, grammar field, and ladder rung. The
validator checks structure, not wisdom: whether your rules are right for your
business is yours to judge, which is the warranty boundary.
