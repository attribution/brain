# Small-N Verdict Suppression (don't over-read thin data)

A shared, **vertical-neutral** discipline for any skill that issues a
**per-channel verdict on a small count** — deals, opportunities, or any
low-volume conversion. At single-digit monthly volumes **one deal moves every
ratio**, so a per-channel verdict built on thin data is wrong-by-construction.
Every low-volume brain needs this (B2B Enterprise SLG first; high-ticket next),
so the discipline lives here once and each consuming skill references it. It is a **reference pattern**, not an invocable function: the consuming
skill includes this logic; it does not invoke one skill from another.

This is the **skill-level** member of the same "don't over-read thin data"
family as **the all-zero rule** (`../../zero-result-protocol.md`). It is **not a new
Layer-1 rule** — it is methodology a
selected skill applies.

## The core rule — suppress or degrade to an observation below the floor

Each brain sets a **deal / opportunity-count materiality floor** in config
(`deal_count_materiality_floor`, a **per-brain** config field — only the
discipline is shared, not the threshold). When a per-channel cohort or row sits
**below that floor**:

- the skill **suppresses the verdict or degrades it to an observation** — it
  reports the served numbers as a **plain observation**, explicitly **not** a
  payback / efficiency / channel verdict.
- it **names the floor and the count** ("2 deals, below the minimum of
  3 — reported as an observation, not a verdict"), and discloses reliance on the
  default floor while it is still loud-marked.

Above the floor, the skill issues its normal verdict.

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

**Line purposes come first.** A line the customer tags
**awareness** or **lead** in their setup (or says so this session) is judged on
the measure they name for it (visits, branded search, form fills, an event
they name that exists in the event list), never on revenue. **The measure is
a setup (`../../settings.md`, The judging measure is a setup):** the
read that judges the line is made on the stored setup (its id as the view, no
event passed), never on the bare event on the session's view, and a measure
stored as a bare event carries its caveat wherever the line is judged. It **never enters
a pause test on a revenue zero**, and it is never test-eligible below: with a
named measure it is judged on that measure; with none, it is a watch ("tell me
how you judge it"). Purpose comes only from the customer, never from a line's
name (the no-semantics rule in `../../always-on.md`). **retention** lines are judged on repeat revenue only
when a shipped skill reads it (today they are judged like revenue lines, and
said so). Untagged lines are revenue lines, an assumption beat 1 states.

The deal minimum blocks a **verdict**, not a **test**. Below it, the brain
never calls a segment working or not working and never states a return figure
(a ROAS, a payback) as a verdict, because one deal moves every ratio. A segment
that is **zero on every measure** (no won-deal credit and no deals entering the
pipeline) in **every** window the study read, while carrying **material
spend**, is not a thin reading: there is no deal for one more deal to move. It
is **test-eligible**: prescribe a pause or holdout test (DF-TEST), never a cut
and never a watch-only item. Any non-zero measure in any window, even
fractional credit or one pipeline entry, keeps it below the floor: a watch, or
the test that would resolve it.

- **Every measure, every window.** The measures are the brain's own (B2B: won
  deals and deals entering the pipeline, named in its `decision-framework.md`).
  The windows are the ones the study actually read (the short, main and long
  counts). A measure the study did not read is not a zero: the segment is not
  test-eligible until it is read.
- **Material spend** is a per-brain threshold over the read window (B2B: the
  zero-segment test spend field in `brain-config.md`, a loud default until
  tuned). A zero segment below it is a watch item.
- **A test, not a verdict.** The prescription is the test that would show
  whether the spend is doing anything, judged on outcomes from every source
  (DF-TEST). It says nothing about whether the segment works; it is the
  cheapest way to find out.
- **The tracking hold, by rule (both brains; ahead of every other
  hold).** A line is a **tracking hold**, never a leak, a zero or a test
  candidate, when all four hold on the main read:
  1. its served spend is at or above the verdict minimum spend (the
     setting, `../../settings.md`);
  2. its served orders (DTC) or won deals (B2B) are zero;
  3. its parent campaign's served orders (won deals) are above zero;
  4. a sibling line under the same parent has served spend of $0.00 and
     served orders (won deals) above zero: the catch-all line that holds
     them.
  All four compare served values with each other or with a setting. **The briefing runs them through the page's status rules**
  (`../briefing/SKILL.md`, Status words, by the page's rules), the renderer's
  status mode, as the brain's calculation, so the briefing and the page agree
  row for row; where the connection does not offer the status tool, the briefing says
  the test was not run there. The output names the
  catch-all line and the parent in one sentence ("Brand Exact and Brand Phrase
  spent with no orders, while Search Catch-all, a no-spend line under the
  same campaign, holds that campaign's orders: I'm holding both for a
  tagging check, not calling them leaks."); **still shows each held
  line's spend** in the leak section under its own heading, **Held for
  tracking**, so a real leak is never hidden; and carries the tagging check
  as a next step. **The hold ends at the tagging re-check**, a date the plan
  carries (the settling horizon from today, by the code tool, so orders
  tagged after the fix have landed; on a local surface "after the tagging
  check", undated): after it, or as soon as the customer
  says the tagging is right, the line is judged by the ordinary rules. A
  held line never enters a test.
- **Tracking holds come first (both brains).** Before prescribing a
  pause or holdout, drop any segment whose zero sits under a tracking caveat in
  the same briefing - the segment itself, or the ad group, campaign or channel
  above it, held for a tracking fix. Its zero may be a tracking artifact, so it
  waits for the tracking re-check instead, and the briefing says so. A test
  never includes a line the same briefing says can't be judged (such as a
  keyword from an ad group the plan holds for a
  click-matching fix). **Any hold counts:** a
  segment, or a parent above it, that the same briefing holds for any check
  (a lead-form check, a setting to confirm, a question to the customer's
  team) never enters a test in that briefing.
- **Near-misses never disappear.** A segment that misses
  test-eligibility only because it has some pipeline entries (zero won deals
  on every count, deals entering the pipeline) is reported, never dropped:
  on the watching list with what would resolve it (its own test, judged on
  whether its deals close), or as a queued test.
- **Why this is not a loophole.** Suppression exists because one deal moves
  every ratio. A zero across every measure and window has no ratio to move, and
  a pause is cheap to reverse (DF-REVERSE). The rail that matters, no cut or
  scale below the floor, is unchanged.

### Generalization — sub-materiality denominators, not just counts

The same failure applies to any **ratio whose denominator is below a
materiality floor** appropriate to that denominator (a deal / opportunity
count, spend, or fractional conversion credit): the ratio is a **division
artifact**, not a finding. A cost-per-conversion of millions from a near-zero
denominator is suppressed or flagged, never served — the served numbers may
still appear, labeled an observation, but the ratio is not a verdict. (The
conversion-credit instance is the first-time CAC / ROAS materiality floor;
this is that rule stated generally as a **sub-materiality denominator** guard.)

## Why one deal moves every ratio

At single-digit volumes, cost-per-X, ROAS, payback age, and share all swing on a
single event. A channel that looks like a top performer or a drain on 2 deals can
invert on the 3rd. Suppressing the verdict below the floor keeps a **noise
reading from being narrated as a finding** — the same failure the all-zero rule
guards, one notch up from zero.

## What it never does

- It **never fabricates or estimates** a "corrected" figure — served values are
  read verbatim; suppression withholds a *verdict*, it does not invent a number
  (`../../no-math-discipline.md`).
- It **never redistributes** volume to reach the floor.
- It **never hides the data** — the served numbers still appear, labeled an
  observation; suppression governs the **verdict**, not the disclosure.

## Relationship to maturity

Small-N (too few events) and immaturity (too little time; the maturity gate in
`../../no-math-discipline.md` via a settling horizon) are **distinct** reasons a
verdict is withheld and can co-occur — a recent low-volume cohort is both young
and thin. A skill applies whichever gate(s) bind and says which.
