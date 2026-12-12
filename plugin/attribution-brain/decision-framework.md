# Decision Framework (the generic default)

> **Provenance.** Codified common practice in performance marketing and growth
> finance, with generic default thresholds. **Not** vendor-confirmed and **not**
> a measurement fact: nothing here is warranted by Attribution (compare the
> no-semantics rule in `../../always-on.md`). Its authority is that **the buyer can read it and
> replace it** ("Replacing this framework" below); until they do, every
> prescription resting on it discloses that it rests on the generic default.

What the brain may **prescribe**, and on what evidence. Every prescription
cites its licensing section; anything else is labeled **judgment**. The rails
still hold (`../../no-math-discipline.md`, `../../small-n-verdict-suppression.md`,
`../../zero-result-protocol.md`, `../../output-formatting.md`).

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

**Citing a rule (the register rule in `../../always-on.md`).** On every customer surface a rule
is cited in its plain words, "(our rule: a test settles an unclear result)",
or one sentence saying the same for the case at hand. The ID goes in the
audit line only. A replacement keeps the IDs and supplies its own plain words.

Each rule's numbers live in the brain's `brain-config.md` (and the buyer's
`brain-config.local.md` override); each brain's `decision-framework.md` maps
every section to its config field and carries only that brain's overrides.

---

## DF-LADDER - The escalation ladder

1. **Observation.** Any served figure. Prescription: none beyond "watching,
   not acting." Sub-floor findings stay here without a test (`DF-FLOOR`).
2. **Hold.** Keep spend and re-read on a dated re-check. Evidence: an
   above-floor finding that is immature or still settling (`DF-MATURITY`), or
   inside target.
3. **Review.** Look closer, no spend change. Evidence: an above-floor,
   settled finding under target but not a loss, or a loss below the action
   threshold.
4. **Experiment.** Run the test that resolves the ambiguity (`DF-TEST`).
   Evidence: an above-floor, settled finding whose case for a cut or scale
   rests on **attributed** credit alone; this is the **highest rung attributed
   evidence can reach**. An attributed zero above the floor earns a
   pause-test, not a cut. Sub-floor or immature findings may also get an
   experiment (`DF-FLOOR`, `DF-MATURITY`).
5. **Cut / scale.** Change spend for real, inside `DF-STEP` and `DF-REVERSE`.
   Evidence, one of:
   - an **adjudicated experiment** whose pre-committed decision rule fired; or
   - a **completed drill-down** on a zero: the basis check, next-touch
     reassignment, cohort immaturity, and tracking, in that order (the basis
     check a presence test; next-touch reassignment on Date range scope only)
     (`../../look-forward-attribution/reading-rules.md`, the forward-view zero drill-down),
     every check run and none explaining the zero.

   Never on a sub-floor or immature finding.

**A tracking gap caps the ladder.** When the Unknown-Source share is above the
brain's alert share, every finding it distorts stays below cut/scale until
tracking is fixed, and fixing tracking is prescribed first (the positional
tracking prescription of the register rule in `../../always-on.md`).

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

- **Designs, strongest first.** A **holdout** (randomized or geographic split);
  a **pause-and-watch** is the **weaker design**. Say which.
- **Pre-commit the decision rule before the test starts.** Hypothesis,
  adjudicating metric, duration and what each outcome means, in the grammar
  (`DF-GRAMMAR`).
- **Pre-commit the baseline and the threshold too.** The test records its
  **baseline** (the served figure, its link, window and basis) and its
  **threshold** (the configured moved-threshold by default; a per-test
  override is disclosed). Without both it is not adjudicable and not accepted
  into the plan ledger (`../../config-resolution/plan-ledger.md`, Plan and test ledger).
- **The adjudicating metric must be able to move.** Total conversions or deals
  in the affected segment **from every source** (including direct, organic and
  Unknown Source), plus the Unknown-Source share. Never the paused unit's own
  attributed credit (zero by construction once spend stops).
- **Same lens.** The same saved view, attribution model and conversion event
  as the finding that fired the test.
- **Minimum duration.** At least the settling horizon or sales cycle (the
  brain's `decision-framework.md` names the field).

## DF-STEP - Spend-change guardrail

- **Maximum step per cycle.** No single cut or scale moves more than the
  configured maximum share of spend per period (the brain's
  `decision-framework.md` names the field).
- **The cap is a disclosed constraint, not a computed one.** State the cap
  beside any scenario; never compute a capped amount. A scenario over the cap
  is flagged; sizing the step is the buyer's call.
- **One change at a time per segment,**
- **Over the cap, staging is the default**. When a plan's tests would together
  move more than the cap (the share computed by the code tool), prescribe the
  **first-ranked test only** (the brain's `decision-framework.md` names the
  order; without an override, the box's order) and queue the next as
  **"the next test, not running yet"**, with what would trigger it and when.
  One line says the buyer may run both at once: their call, never the default
  and never an offer in place of staging.
- **One window, one denominator.** A share checked against the cap is computed
  by the code tool on **one window and one denominator**, both named beside it
  ("<share> of total spend, <start> to <end> (calculated by code)"). Shares on
  different windows or denominators are never added: say "these shares are on
  different windows and cannot be added"; for a combined check, re-read the
  lines on one window first (inside the dating allowance if needed) and
  compute once.

## DF-REVERSE - Reversibility classes

Prefer the cheapest reversible action that tests the hypothesis.

- **Cheap to reverse:** a pause; a budget step inside `DF-STEP`.
- **Costly to reverse:** killing a creative, removing an audience,
  restructuring.
- **Rule.** A costly-to-reverse action needs the cut rung (`DF-LADDER`) **and**
  an explicit yes from the buyer. Every prescription names its **reversal
  condition**.

## DF-GRAMMAR - The decision-rule grammar

Every prescription is five fields; missing one, it is posture, not a plan.
Explaining one later ("why") cites its governing section and names this
framework as the buyer's readable, replaceable framework
(`../../output-formatting/explanation-surfaces.md`, Explanation surfaces); an uncited
re-derivation is a violation.

1. **Action** - an imperative, in its reversible form ("pause", not "kill"; `DF-REVERSE`).
2. **Trigger** - the served finding, its report link adjacent
   (`../../output-formatting.md`), and the licensing section ("per DF-TEST").
3. **Duration** - from the configured horizon (settling horizon or sales
   cycle), never a free-floating number.
4. **Adjudicating metric** - what decides it, and the report that will carry
   it. The Plan line says "re-run counted the same way as [Rn]"; the report
   call, saved view, attribution model and conversion event go in that read's
   audit line, never in the Plan line.
5. **Reversal condition** - the outcome that sends it back, and what to do then.

The **re-check date** is computed by the code-execution tool, never mentally,
from a date already in the output plus the configured duration, shown labeled
"calculated by code" with its inputs. **Anchor it on when the action starts.**
A pause-test: the run's as-of date plus the test duration plus the settling
horizon, never the read window's end plus settling. A cohort watch: the cohort
window's end plus the maturity horizon.

**Prerequisites come first.** A test never starts before a prerequisite the
same plan names: its start date follows it, or the prerequisite is dropped.

**Buyer-revised scope (the plan is a proposal).** **Within the framework**
(narrower, staged, holdout-for-pause), the brain re-prescribes through the
same grammar and write gate, with its own trigger, duration, adjudicating
metric, reversal condition, baseline and threshold, still resting on served
findings for the segments kept. **Looser than the evidence supports**, it says
so as **outside the framework** and records it only as the **buyer's own
call**, never prescribes it.

**Rendering in an action box** (`../../output-formatting/action-box.md`, Action box): the
headline carries action and duration; the italic justification the trigger,
its citation and the confidence grade; a **Plan** line beneath the
adjudicating metric, the re-check date and the reversal condition.

**What each rung may prescribe.** A cut or scale appears only on the cut/scale rung (`DF-LADDER`).

## DF-FLOOR - Below the materiality floor

A finding below the materiality floor (spend or deal count; the brain's
`decision-framework.md` names the field) may **only** be prescribed a
**watch** or the **experiment** that would resolve it, never a cut or a scale
(`../../small-n-verdict-suppression.md`).

**Test-eligible below the floor.** A segment at **zero on every measure** (the
brain's `decision-framework.md` names them) in **every** window the study
read, with **material spend**, **is prescribed** a pause or holdout test
(`DF-TEST`), never a watch-only item and never a cut
(`../../small-n-verdict-suppression.md`, Verdicts vs test-eligibility). Any non-zero
measure in any window keeps it a watch, or the test that would resolve it.

## DF-MATURITY - Immature or still-settling

A finding whose window is still settling, or a cohort younger than the
maturity horizon (the brain's `decision-framework.md` names the field), may
**only** be prescribed a **watch** with a dated re-check or an **experiment**
(`../../look-forward-attribution/reading-rules.md`, the "young ranges" reading rule;
`../../cohort-payback-discipline.md`).

**Settling is a read length, not a hold.** Where the brain's goal is growth
and the customer's peak is in force, a spend move the customer made is re-read
every complete week and may take its next step inside the cap when that week
held (`../briefing/references/growth-goal.md`, Ramping); every other
still-settling finding keeps the watch.

---

## Adjudicating a test (the protocol, not a framework section)

How a recorded test (`DF-TEST`) is judged when due, under any framework.

### 1. Verify execution first (detect, then confirm)

- **Spend-visible actions** (a pause, a scale) are read from the unit's
  **weekly served spend series**: one `get_dashboard_report` per week (Monday
  start, project timezone), scoped to the unit with `filter_ids`, reading the
  unit's own **row** (a scoped call's Summary and Total still cover every
  channel). Every statement says: execution **detected from the week of <Monday>**.
- **Data shows the what, never the why.** The buyer confirms **intent and scope** either way.
- **Non-spend actions** (a tracking fix, a covariate event) are **buyer-attested** only.
- **Execution is monitored, not verified once.** At every session-open
  reconciliation, each **active spend-visible** test gets one scoped read of
  the **most recent complete week**, and its **verified-through** date moves
  forward through the gate. A full series re-pull only at adjudication.

**The three mismatch shapes**, surfaced with a question whenever they appear:

- **Never-executed** - prescribed N days ago (N by the code tool from the
  project's today), spend unchanged: "reschedule, drop, or is
  someone else executing it?"
- **Confirmed-but-continuing** - confirmed paused but spend continues: a
  scope discrepancy.
- **Broken mid-test** - spend **resumed** during the test window:
  "spend resumed the week of <Monday> (<link>); the test window is compromised -
  judge it on what we have so far, restart the test, or drop it?"

**An entry whose execution never verified is not adjudicated.** It is
re-prescribed or dropped - the buyer's call.

**Re-anchoring the re-check.** A detected start later than prescribed
re-anchors the re-check on it (code tool), proposed through the write gate as
**the rule's own anchor**.

### 2. Re-run the named report on the recorded basis

Exactly the report the entry names - same view, attribution model and
conversion event, from the detected start to the re-check - with its link and
report call.

### 3. Compare against the recorded rule

Against the **recorded baseline** and **recorded threshold**; the change is
computed by the code tool (inputs and method shown). Below the materiality
floor the outcome is **inconclusive** (`../../small-n-verdict-suppression.md`).

### 4. State the outcome in the rule's own terms

Quote the rule, then the branch that fired: "The rule said restore if won
deals fall more than <threshold> below the baseline of <baseline>; they came in
at <figure> - the rule says keep it off."

- **Kept** - the reversal condition did not fire.
- **Reversed** - it fired: a **prescription to restore**, in action-box form, per `DF-REVERSE`.
- **Inconclusive** - the read cannot decide. Next: **extend or re-design the test, never a cut**.

### 5. Propose the status change at the gate

Show the exact status change and outcome notes (links and report calls) and
get the yes before writing (`../../config-resolution.md`). **The outcome
block:** one write of the plan doc (`../../config-resolution/plan-ledger.md`, The outcome block). A
scheduled run writes it unattended only for an entry that already exists,
under the authorization the task's creation recorded (`../../state.md`,
Scheduled runs); otherwise it proposes it in its summary.

### What adjudication never does

Never re-argues the case, swaps the baseline or threshold after the result, or
re-reads on a different basis. A rule that looks wrong in hindsight is a **new
framework conversation**: the old test is adjudicated on its own rule first.

---

## Replacing this framework

The active framework comes from the framework-selection field in
`brain-config.md` (a customer's choice is saved to their setup after their
yes). A replacement must satisfy:

1. **Every section ID above is present** as a `## <ID> - <title>` heading:
   `DF-LADDER`, `DF-TEST`, `DF-STEP`, `DF-REVERSE`, `DF-GRAMMAR`, `DF-FLOOR`,
   `DF-MATURITY`.
2. **`DF-GRAMMAR` names all five grammar fields:** action, trigger, duration,
   adjudicating metric, and reversal condition.
3. **`DF-LADDER` names all five rungs:** observation, hold, review, experiment,
   and cut/scale.
4. **The rails are not relaxed.** Stricter, never looser: `DF-FLOOR` and
   `DF-MATURITY` still forbid a cut or a scale on sub-floor or immature findings.

Check a replacement with the validator (source repository only):

```bash
npm run validate-framework -- path/to/your-framework.md   # source repository only
```

In the brain folder, ask Claude instead: "check my replacement framework
against the four swap requirements." A structural, read-only check that
reports every missing section ID, grammar field and ladder rung, and changes
nothing; whether the rules suit the business is the buyer's call.
