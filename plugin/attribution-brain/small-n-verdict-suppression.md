# Small-N Verdict Suppression (don't over-read thin data)

A shared, vertical-neutral **reference pattern** for any skill issuing a **per-channel verdict on a small count**: at
single-digit volumes **one deal moves every ratio**. Skill-level, same family as **the all-zero rule**
(`../../zero-result-protocol.md`).

## The core rule — suppress or degrade to an observation below the floor

Below the per-brain `deal_count_materiality_floor`, the skill reports the served numbers as a **plain observation**,
**not** a payback / efficiency / channel verdict, **names the floor and the count** ("2 deals, below the minimum of 3 —
reported as an observation, not a verdict"), and discloses a still-loud-marked default floor. Above it, the normal
verdict.

## Verdicts vs test-eligibility

**For a line with spend and a zero, the first rung that applies decides:**
1. the tracking hold by rule;
2. any other hold on the line or a parent;
3. the line's purpose, when the customer tagged it awareness or lead (judged on
   its own measure; line purposes come first among the judgments);
4. its age and activity, where the skill reads them
   (`../keyword-leak-report/SKILL.md`, step 5b);
5. test-eligible: a pause or holdout test; anything else, a watch, near-misses
   listed.

**Line purposes come first.** An **awareness** or **lead** line (tagged in the setup or this session) is judged on the
measure the customer names, never on revenue. **The measure is a setup (`../../settings.md`, The judging measure is a
setup):** the judging read uses the stored setup (its id as the view, no event passed); a bare-event measure carries its
caveat. Such a line **never enters a pause test on a revenue zero**; with no named measure it is a watch ("tell me how
you judge it"). Purpose comes only from the customer, never a line's name (the no-semantics rule in
`../../always-on.md`). **retention** lines are judged like revenue lines today, and said so. Untagged lines are revenue
lines, an assumption beat 1 states.

The minimum blocks a **verdict**, not a **test**. Below it, never call a segment working or not and never state a ROAS
or payback as a verdict. A segment **zero on every measure** (no won-deal credit, no pipeline entries) in **every**
window read, with **material spend**, is **test-eligible**: a pause or holdout test (DF-TEST), never a cut or a
watch-only item. Any non-zero measure in any window keeps it below the floor: a watch, or the test that would resolve
it.

- **Every measure, every window.** The brain's own measures (B2B: won deals and pipeline entries, per its
  `decision-framework.md`) over the windows the study read; an unread measure is not a zero.
- **Material spend** is a per-brain threshold (B2B: the zero-segment test spend field in `brain-config.md`); below it,
  a watch.
- **A test, not a verdict.** Judged on outcomes from every source (DF-TEST).
- **The tracking hold, by rule (both brains; ahead of every other hold).** A line is a **tracking hold**, never a leak,
  a zero or a test candidate, when all four hold on the main read:
  1. its served spend is at or above the verdict minimum spend (the
     setting, `../../settings.md`);
  2. its served orders (DTC) or won deals (B2B) are zero;
  3. its parent campaign's served orders (won deals) are above zero;
  4. a sibling line under the same parent has served spend of $0.00 and
     served orders (won deals) above zero: the catch-all line that holds
     them.
  **The briefing runs them through the page's status rules** (`../briefing/SKILL.md`, Status words, by the page's
  rules), so briefing and page agree; without the status tool, the briefing says the test was not run. The output
  names the catch-all line and the parent in one sentence, **still shows each held line's spend** under **Held for
  tracking**, and carries the tagging check as a next step. **The hold ends at the tagging re-check** (the settling
  horizon from today, by the code tool; locally "after the tagging check") or when the customer says the tagging is
  right. A held line never enters a test.
- **Tracking holds come first (both brains).** A segment whose zero sits under a tracking caveat in the same briefing
  (itself or a parent) waits for the tracking re-check, and the briefing says so. **Any hold counts:** a segment or
  parent held for any check in a briefing never enters a test in it.
- **Near-misses never disappear.** A segment missing eligibility only through pipeline entries is reported on the
  watching list with what would resolve it, or as a queued test.
- **Why this is not a loophole.** A pause is cheap to reverse (DF-REVERSE); no cut or scale below the floor.

### Generalization — sub-materiality denominators, not just counts

Any ratio whose denominator (count, spend, fractional credit) is below its materiality floor is a **division
artifact**: suppressed or flagged, never a verdict; served numbers may appear as an observation.

## Why one deal moves every ratio

On 2 deals a channel can look top or drain and invert on the 3rd.

## What it never does

- **Never fabricates or estimates** a "corrected" figure (`../../no-math-discipline.md`).
- **Never redistributes** volume to reach the floor.
- **Never hides the data**: served numbers appear, labeled an observation.

## Relationship to maturity

Small-N and immaturity (the maturity gate in `../../no-math-discipline.md`) are distinct and can co-occur; apply
whichever bind and say which.
