---
name: briefing
description: The whole picture, for a marketer who doesn't know where to start - "brief me," "how's my marketing doing," "what should I do," "give me the big picture," "what's working and what isn't." Studies every channel and tracking health, then briefs in plain language - on a first session in two beats, beat 2 on an answer or "go on"; later sessions get a one-beat update. Do not use for one named analysis such as leaks, winners or payback; that skill answers it.
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Briefing

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.


## What this skill does

The first-session deliverable: the brain studies the data on its own and
briefs what it found, what it means and what to do, as a marketer (machinery
in audit lines). Every choice it can make from data it makes, stated as a
correctable assumption; it never asks the customer to pick a view, window,
model or event by name (`../../basis-selection.md`).

**Two beats on a first session** (no saved account and no plan on file; The
two beats, below). A plan on file (saved, or attached) gets the one-beat
update even with no saved account, its check-in carrying the open account
offer (`../orientation/references/standing-plan.md`, A5b); so do later
sessions and the unattended Monday run.

It is a **composition**: the analyses it reads emit no labels, warranties or
action boxes of their own, and every rail and write gate binds it.

## When to trigger

- "Brief me," "how's my marketing doing," "what should I do," "give me the
  big picture."
- A session's first message, whatever it says, once the account is
  confirmed. A specific first question is answered **first**, inside section
  3 (beat 1), and the study still runs in full; the method is chosen **after**
  the study, never before the yes.
- Orientation's first-run arc ends here (`../orientation/SKILL.md`).
- A later session, after the standing-plan check: the **delta briefing**
  (Protocol step 10).

Do NOT trigger:

- Before the account is confirmed (the first-contact gate in `../../always-on.md`).
- In the brain's source repository (its maintainer marker present), on a first message that does not name the brain: maintainer work, with no `get_project_context` call, no identity reply and no briefing offer.
- For a narrow follow-up once the briefing has run: the matching analysis answers it.

## Required tools

- `get_project_context`, `list_project_views` - the lens inventory and
  channel list; reused from orientation's arc if visible.
- `get_dashboard_report` - the health, verdict, triangulation, pipeline and
  lens-gap reads.
- When this connection's access level allows: `get_dashboard_comparison` (the
  pacing read) and `get_cohort_report` (payback, on a spend-forward lens only,
  the look-forward rule for cohorts in `../../always-on.md`). Without them,
  those sections say what is missing in plain words; the briefing still runs.

## Required configuration

Fields resolve per `../../config-resolution.md`; a still-default value is
disclosed once, in section 2, as a generic starting value (the untraced-share
alert line: "25%, a generic starting value", never another figure).
**Settings (`../../settings.md`):** section 2's assumptions are the settings
list in plain words, settable by number; values come from a settings block
adopted at session start (orientation, A2) or a scheduled prompt's settings
clause, and every audit line citing one carries "(yours)" or "(generic)".

The close offers two gated writes, the setup (orientation's A6,
`brain-config.local.md`) and the plan (the plan ledger), both through the
single **config-write gate** (`../../config-resolution.md`; the ask-then-write rule in `../../always-on.md`: announce-then-write is the failure).
**The first save preview of the session bundles** the account binding, the
basis settings and any context entries: one preview, one yes
(`../../output-formatting.md`, The account save is never lost). An approval is
never widened.

**Scoped reads.** Scope by the row's kind in the filter tree, never its name:
a filter group takes `filter_group_ids`, a filter `filter_ids`. A retry after
a refused scope goes in the audit line only (`../../output-formatting/corrections.md`,
Scoped reads). Every link from a scoped comparison carries "(opens the full
report; this read was scoped to <line>)" (`../../output-formatting.md`, A scoped read's link opens the
full report).

## Protocol

1. **Preconditions.** Orientation's arc has run (`../orientation/SKILL.md`, First-run arc): identity yes (A2),
   access statement (A3), data-health, the vertical, the standing-plan check, the objective question. Reuse its
   health read.
2. **One working line, then the study.** Before the turn's first tool call, once: the working line for the
   account's kind, word for word (`../../always-on.md`, When the opening's lines are sent; its question-led ending
   when the first message asked one; never "This takes a few minutes"). Then only the fixed **progress line**, at most one per stretch of tool calls.
   **Nothing about the brain's own steps, files or formatting reaches the surface**, nothing pre-states a finding,
   and **nothing else between the customer's message and the label:** never a line such as "Working through a
   staged review of the data pipeline.". A retried read goes in section 1's audit note.
3. **Choose the lenses and periods** from the session's as-of date (orientation, The session's as-of date) per
   `../../basis-selection.md`, **step 0 first**: a basis the customer named or saved is primary, saved standing
   instructions are obeyed (section 2 names each, in their words), and no view whose revenue setting differs from
   the basis is read without asking (the ask-then-write rule in `../../always-on.md`). Each choice and its reason go
   in the audit line.
   **The window is computed, not reasoned (`../../basis-selection.md`,
   Computed, not reasoned).** Before the study's first report call (in a scheduled run too),
   call `get_brain_windows` with `as_of`, `brain` and `horizon_days`.
   Every read uses its dates; its last line, the window line, goes word for word into section 1's audit. With no
   window tool, the window line reads "window: not calculated (no window tool)", and the brain reads only on dates
   it proposed, labeled not calculated, and the customer confirmed.
   Read `../briefing/references/b2b-window.md` (The B2B window) when the brain is B2B.
4. **Compose the analyses.** Read each SKILL.md the study needs, at most once per session (one loaded through the
   Skill tool counts), and apply its protocol; the analysis matching the customer's question is one of them:
   - **DTC:** profit-leak-finder, winning-creative-amplifier, ai-referral-tracker, weekly-pacing-review,
     cohort-payback-review (spend-forward lens), budget-reallocation-grounded (step sizing).
   - **B2B:** closed-won-revenue-attribution, cost-per-opportunity, break-even-payback-by-channel (spend-forward
     lens), ai-referral-tracker on the B2B AI-engine list; never the DTC reallocation skill.
   - Read `../../look-forward-attribution.md` before explaining any
     spend-forward result.
5. **The call budget.** At most **10 report calls** and **4 metadata calls** before first output. **Batch them:**
   independent reads, and the composed SKILL.md files, go out in one parallel batch ("Reads issued together: <n>").
   **The dating allowance** is separate from the 10 and disclosed in section 1's audit note: up to **3** extra report calls in beat 1, one per flagged line, highest spend change first (step 8); beat 2's dating reads run on the comparison route's own cap (Dating a spend change, below).
   **A DTC first briefing runs the DTC study plan** (below). **What the budget counts:** planned reads only; see The read budget, below.
   **The B2B priority list**, highest first when the budget pinches (each read as the DTC study plan defines it):
   1. tracking health; 2. **the topline against the same period last year**; 3. **the topline against the prior
   period**; 4. the settled verdict read (a full cycle); 5. the **tie-breaker read for each load-bearing verdict**
   (up to 2) - it **outranks pacing**; 6. pipeline volume (deals entering the pipeline); 7. **the recent-change
   read**; 8. payback; 9. the lens-gap workaround (up to 1).
   **Never the first-time purchasers report:** the study never calls `get_first_time_purchasers_report` on its own nor narrates a first-time, repeat or new-customer figure, except one objective read on the proposal road and **the one exception (the customer-segment gate in `../../always-on.md`):** a new-vs-returning first question gets that read (one call, after priorities 1-6), by `new-vs-returning-split`'s protocol (read its SKILL.md), answered after the topline.
   **Priorities 1-6 are reserved** (DTC plan reads 1-6): they always run. The question's own reads fill only the
   slots left, ahead of priority 7, at most **two** channel-scoped payback reads; never trade the pipeline read for
   them. A dropped read is named in section 1's audit note ("The 14-day change check was not read this time:
   ..."). Without the comparison tool, the topline comes from the verdict read's Summary and section 3 says the
   period comparisons are missing.
   Number the reads [R1]..[Rn]; give every `started report
   polling:` URL verbatim as an "Open this read in Attribution" link under its read (the report-link rule in
   `../../always-on.md`).
6. **Run the standard checks** (`../../basis-selection.md`): mixed truth, pipeline scope (an all-zero scoped read
   is diagnosed first, the all-zero rule in `../../always-on.md`; a lens gap runs the lens-gap protocol), and
   triangulation of every load-bearing verdict. Declared rollups are excluded; suspected ones come from
   orientation's fixed summary-channel test (step 4), each left out with its test named.
7. **Topline first, then diagnose.** Section 3 opens with the whole business: revenue, spend and profit against the
   prior period **and** the same period last year, each change from the comparison's `## Summary` (the
   Summary-first rule in `../../always-on.md`); paid against unpaid revenue is a code-tool split of the main read's
   top-level channel rows (Spend above zero or not; summary channels left out), labeled "calculated by code".
   **No data last year:** an all-zero last-year side, once diagnosed, gets one line ("Attribution shows no data
   for the same period last year, so I compare with the prior period only"). A first-message question is answered
   right after the topline.
   **A line's own target (`../../settings.md`):** a line reads against its line target when one is set, else the paid return target, saying which and whose ("above its own 4x target (yours)").
   Sort into: working; probably not working; can't be judged yet (under the floor, still settling, too young),
   each with its reason and timeframe (**The goal frames the sort:** see The goal, below). A verdict that does not
   hold across lenses is a watch or a test.
8. **Prescribe.** One plan-bearing action box (`../../output-formatting/action-box.md`, plan-bearing boxes;
   `../../decision-framework.md`): every bullet cites its rule in plain words (the code in the box's audit line) or is
   labeled judgment; non-certain bullets carry a Plan line; an attributed zero earns a pause-test, never a cut;
   step sizes are checked against DF-STEP, the share by the code tool, **on one window and one denominator, both named; never summed across windows**. **When the
   tests together exceed the cap, stage them by default** (DF-STEP): the first-ranked test goes in the box, the
   next beneath it as "the next test, not running yet", with its trigger and start date, and one line says the
   buyer can run both at once. Tracking leads the box whenever the untraced share is above the alert line (the
   register rule in `../../always-on.md`).
   **The recent-change check.** Before prescribing, the code tool computes each line's spend change from the recent-change read, |A - B| / B (starting or stopping counts); a change above the **spend-change flag line** (`recent_spend_change_share`, 50% generic, never the step cap; audit line "flag line 50% (generic)"), or one in the ledger's Changes you made in the last 14 days, flags the line, never prescribed on as if untouched.
   **The brain dates the change; the customer only says why:** see Dating a spend change, below.
   Sub-floor findings go to the watching-not-acting fence, each with what would resolve it and when; a
   test-eligible segment goes in the box as a pause or holdout test (DF-FLOOR, DF-TEST: "our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result"),
   never as a cut (`../../small-n-verdict-suppression.md`, Verdicts vs test-eligibility). **The tracking hold by rule comes before everything (`../../small-n-verdict-suppression.md`):** a held line's spend shows under **Held for tracking**. **Plan
   consistency:** a test never starts before a prerequisite the same plan names, or the prerequisite is dropped.
   No promise language.
9. Read `../briefing/references/how-to.md` (9. Write the how-to) when you write beat 2, or a one-beat briefing's sections 4 to 7.
10. Read `../briefing/references/delta-briefing.md` (10. Later sessions: the delta briefing) when the session has a saved account or a plan on file (saved or attached), or the first message is the weekly-briefing prompt (its one-beat update form).
10b. Read `../briefing/references/monday-form.md` (10b. The Monday form (DTC)) when the session's first message is the Monday summary line, or the customer asks for the Monday summary or the morning check.
11. **The two beats (first session):** beat 1 stops after section 3 and its close; beat 2 follows a reply under The two beats' rule (below).

12. Read `../briefing/references/one-beat-context.md` (12. After a one-beat briefing: business context, once) when a one-beat briefing has been delivered and the customer replies.
13. Read `../briefing/references/keyword-leak-offer.md` (13. The keyword leak offer) when you write section 7.
14. Read `../briefing/references/scheduled-check-offer.md` (14. The scheduled check offer) when you write section 7.

## The DTC study plan (a list, not a judgment)

In this order; a read whose condition fails is named in section 1's audit note with the reason:
1. tracking health: the primary event, last complete month. Always.
2. the topline against the same period last year (the comparison, on the main read's lens and period; B dates
   from the window mode). Always, with the comparison tool.
3. the topline against the prior period (the comparison's default baseline). Always, with the comparison tool.
4. the settled verdict read, the main read, on the settled 30 days
   (`../../basis-selection.md`, The study window). Always.
5. **the presence check:** the main read's dates and event on the widest
   backward view sharing the session's revenue setting, by saved day count
   (`../../look-forward-attribution/reading-rules.md`, the forward-view zero
   drill-down). **Condition: such a view exists and is not the main read's own
   view.** It answers only whether credit exists, never how much, and never
   depends on a tie-breaker.
6. **the tie-breaker:** a second view of the main read's attribution type and
   revenue setting counting touches over a different span
   (`../../basis-selection.md`, triangulation). **Condition: such a view
   exists**; up to 2. With none, the audit note says so on its own line
   ("Tie-breaker: none; no other <forward | backward> view counts revenue this
   way.").
7. the recent-change read: the last 14 complete days against the 14 before, by line, on the main read's lens
   (step 8). Always.
8. payback. **Condition: a spend-forward lens exists**, judged by the cohort column of the relevance table (`../../look-forward-attribution.md`)
   (`../../look-forward-attribution/view-parameter-pool.md`, Which forward view serves the cohort read); the view used is named in the audit line.
9. the lens-gap workaround. **Condition: a scoped read diagnoses as a
   lens gap**; up to 1.
**The objective allowance:** on the proposal road only, the month report and
one first-time read, outside the count: "objective reads: <n> of 2", each named.
Section 1's audit note counts the plan: "Study reads: <n> of <m>" (m, reads
whose conditions held; n, those run), then the presence check by name
("presence check: [R5] on "<view>""; or "presence check: the main read [R2],
already the widest backward view that counts revenue this way"), or "presence
check: none; no backward view counts revenue this way".

## Scheduled runs and a lost connection

Read `../briefing/references/scheduled-runs.md` (A scheduled run) when the first message is one of the brain's scheduled prompts.

Read `../briefing/references/connection-lost.md` (A connection lost mid-study) when a read fails with an authorization or connection error, in the study or in either beat.

## The two beats (first session)

**Beat 1** is the label, the warranty, sections 1-3 and the beat 1 close,
then it stops. Section 2's **numbered** assumptions always include "I treat
every paid line as running for sales unless you tell me otherwise", inside the
objective block's fences item (The objective, below). **The
beat 1 close** is a heading that is the beat's one question, "## Before I plan,
can you tell me these?", then **named, specific prompts** from this study, as
a short numbered list, never "anything to add". **Each prompt is a statement
ending in a period, never a question** ("Whether each change was you, and
why."):
1. which of the paid lines it names (up to five, by name, highest spend
   first) run for awareness or leads rather than sales, and how you judge
   them (**on an ecommerce first briefing, prompts 1 and 3 are one: The
   objective, below, The pause**);
2. whether each flagged spend change, by line, was you, and why;
3. your target for paid return (the generic value in use, named), when none
   is saved, and whether any line runs to its own target; **beside it, the
   goal (ecommerce, `../../settings.md`)**, when none is set: "What
   matters most right now: efficiency, growth, new customers, or repeat
   profit. I'm using blended, a generic starting value."; **the B2B form
   (`../../settings.md`, The B2B goal):** your payback target (12
   months generic) when none is saved, and beside it "What matters most right
   now: pipeline volume, won revenue, or cost per deal. I'm using blended, a
   generic starting value.", read back the same way on the reply;
4. **each material line with no channel** (no spend, at least 10% of revenue
   in the main or recent window by the code tool, a name that does not say
   what it is): "What <line> is: a kind of order your team
   enters, a sales channel, or something else; who places them; and whether
   any of them could have started from your ads." A kind of order is a setting
   (order-type lines); any other answer is context. B2B, on 10% of closed-won revenue:
   "What <line> is: a kind of deal your team enters, a sales channel, or
   something else; who enters them; and whether any of them could have
   started from your ads.";
5. at most one more, only when the study turned it up (a season, an open
   numbered assumption).
**List prompts carry numbers from the start** ("1 <line>, 2 <line>"), so the
answer can be "1 and 3"; the numbers run inside the prompt.
Then one line: "Or just say "go on"." It is beat 1's **next step** (the register rule in `../../always-on.md`): when the untraced share is above the alert line, the close **opens
with the tracking action** ("Whatever you tell me, fixing tracking comes first:
<the action, in one sentence>."). No plan, no action box and no save offer in
beat 1. A line purpose the reply gives is obeyed in beat 2 and offered for
saving.
Read `../briefing/references/unmapped-reply.md` (A reply that does not map to the list) when a reply to a list prompt cannot be mapped onto the list.
Read `../briefing/references/in-short.md` (In short; the close names the shorter outputs) when you write beat 2, or a one-beat briefing's sections 4 to 7.
**Beat 2** follows a reply that answers or corrects beat 1 (a question beside it answered first), or "go on": "**Analysis: your marketing briefing for
<Name> (project <id>), continued**", then one line naming what changed
because of the reply ("Because of your reply: your 3x target replaces the
generic 2.5x; the broad campaign review is retired because you cut it on
<date>."; on a bare "go on": "Nothing changes from your reply; the
assumptions above stand."), then sections 4-7 with the reply applied.
Read `../briefing/references/settings-reply.md` (A reply that sets a setting) when the reply sets a setting or gives a target.
**A reply that is only a question** (or asks another analysis) is answered and
the pause kept, ending "Before I plan, the items above still stand: answer any
of them, or just say "go on"." A different basis ("use my net revenue view")
is asked first (the ask-then-write rule in `../../always-on.md`); after the yes
beat 2 re-reads section 3's figures on it.
Read `../briefing/references/save-offers.md` (In a Claude Project with the Projects tool; in Claude chat with no state backend) when you write section 7 in a Claude Project with the Projects tool, or in Claude chat with no state backend.
Read `../briefing/references/unattended-runs.md` (Unattended runs never pause) when the session is a scheduled run, the Monday summary, or a saved-account session's update briefing.
**One question per beat:** beat 1's close heading; beat 2's section 7
heading, the offers beneath it as **statements** (the named exemption in
`../../output-formatting.md`); a yes routes to the config-write gate. A
one-beat briefing (a saved account with no plan file) closes like beat 2.

Read `../briefing/references/payback-current-month.md` (The payback read's current month) when the study ran the payback read.

## Status words, by the page's rules

Read `../briefing/references/b2b-status-words.md` (Both brains, in beat 1) when the brain is B2B.

**Zero outranks settling.** The renderer's order (held, tracking hold,
stopped, zero, settling, losing, growing / orders falling, above target, below
target, too small; first match wins) is never re-ordered.

The briefing's **tracking hold**, **zero** and **stopped** findings come from
the page's own status rules, run by the renderer, so the briefing and a
dashboard never disagree. Write the rows
in the page data file's shape (`../../visual-exports.md`, the
dashboard's data file: every paid channel's campaign rows of the main read,
each with its served lines one level under it, its two recent 14-day spends,
its prior-window orders and its presence-check orders; the settings in
force; the presence read) and pass them, as `rows`, to the renderer's status
mode, `get_brain_status_words`, which reads no Attribution data and keeps
nothing. `rows` is one JSON object: `meta` (the brain and the as-of date),
`settings`, `presence`, `channels` and `held_for_purpose`.

Paste its lines for "Held for tracking", "no orders on any read" (zero) and
"stopped", with the inputs named in the audit line: "the page's status rules,
run by the renderer, over [R4] campaign and ad-group rows, [R5] recent spend,
[R6] presence".

**The renderer runs them, never the brain** (never its own code copy of the
rules). **When the mode cannot run** (not offered, or failing after one more
try for a reason other than the rows), the audit line says "status rules not
run", and the briefing carries no status words, judges no line on them, and
says the hold, zero and stopped tests were not run here.

Read `../briefing/references/read-budget.md` (The read budget) when a read is replaced after a diagnosed mis-scope, or the server splits a report.

## The goal (ecommerce, `../../settings.md`)

**The goal frames the sort (ecommerce, `../../settings.md`).** Its lead
measure labels each line: **efficiency**, return against the line's target;
**growth**, revenue and orders, break-even (served profit above zero) the
floor: above it with orders rising (served change) is "working" even below
target, under it "probably not working", above it with orders falling
"probably not working on your goal: orders falling"; **new customers**, the
cost to win one and the first-time share (`new-vs-returning-split`'s rules;
without the read, "not read yet" and the blended sort); **repeat profit**,
repeat revenue and payback (the first-time read; the cohort read on a
look-forward view); **blended**, the generic value. The first line names it
("Your goal is growth, so revenue and orders lead: a line that makes money
with its orders rising is working, even under the 2.5x target."). Tests and
caps do not change with the goal.

Read `../briefing/references/b2b-goal.md` (The B2B goal) when the brain is B2B.

## The objective (`../../settings.md`, section 1b)

Asked by orientation (A5d). **Both roads run the same study**; the proposal road adds the **objective
allowance** (The DTC study plan). The objective block replaces beat 1's
target, purpose and goal assumptions; every other assumption stays.

**Beat 1's numbering.** Section 2 is one numbered list: the objective items
first, then the other assumptions numbered on, so "3 is 2.8x" means one thing.

Read `../briefing/references/stated-road.md` (The stated road) when the objective answer took the stated road.

Read `../briefing/references/proposal-road.md` (The proposal road) when the objective answer took the proposal road.

**The pause (beat 1 close).** Prompts 1 and 3 become **one**: "Confirm the
objective, or adjust it by number (for example "2 is 3x" or "drop 3")."

**Beat 2 re-runs the status rules on the confirmed block.** It opens with the
settings read-back block and, under it, the objective read-back block
(`../../settings.md`, section 1b), then "Because of your reply:", then sections
4-7 judged on the confirmed objective (the status mode with the objective in
its data, `../../visual-exports.md`; the pairing rule in every comparison). A
bare "go on" confirms the proposal for this session, every item still
"(generic)" or "(proposed)", and offers it for saving through the gate.

## Optimizing against the objective

Read `../briefing/references/optimizing.md` (The sort against the objective) when you write beat 2, or a one-beat briefing's sections 4 to 7, or compose the winners, leaks and budget analyses.

Read `../briefing/references/growth-goal.md` (The increase list (growth); Ramping) when the goal in force is growth.

Read `../briefing/references/customer-judgments.md` (What the customer believes, against the read; An invitation to judge a line) when the customer named a line as negative, slumping, falling off or their best, or invited a judgment on one.

Read `../briefing/references/dating.md` (Dating a spend change) when the recent-change check flags a line, or a flagged spend change is not in the plan file.

## Before you send: the writing checklist

Beyond the rules above:

- **The reply opens with the label and the warranty**, nothing above them but
  the identity statement in the first-contact gate's words when not yet said
  (`../../always-on.md`, The saved account; A scheduled run). **The label
  carries the account too**: "Analysis: your marketing briefing for <Name>
  (project <id>)", adding ", the account saved in your setup" on a
  saved-account session.
- **Holds win over tests:** no line in a test that this briefing holds for any
  check, itself or through its campaign, ad group or channel.
- **Comparisons name both ends**; no "about $" or "\$114.9k": served figures
  to the cent, and a period for every money figure (`../../output-formatting/briefing-surface-contract.md`,
  Briefing surface contract).
- **No earlier session described** (the ask-then-write rule in `../../always-on.md`):
  "I can't see earlier chats", the memory sentence, then today's reads.
- **Revenue wording:** no "won revenue", "closed-won revenue" or "deal-won
  revenue" unless the revenue setting counts only the won event
  (`../../basis-selection.md`, the mixed-truth check).
- **No setup words on the surface:** no "view", window, credit-model, event or
  product name from an event name ("your CRM", "this all-traffic read"); no
  "pipeline" on a DTC surface.
- **Spend months named** on any payback or cohort total; the one-line answer
  cites its reads ("[R2, R7, R8]"); every read has its own audit line.
- **The objective first, one numbering**, and the pairing rule: all-channel
  ROAS with the blended floor, paid alone with the paid floor, a line with its
  own target, never all-channel ROAS with a paid target.
- **Rules in plain words**: "(our rule: a test settles an unclear result)",
  never "(per DF-TEST)"; "calculated by code", never "brain-derived" (the
  register rule in `../../always-on.md`). "Orders' worth" only in the
  fractional explainer.
- **Nothing "saved" before a yes**: no "I've saved" or "noted for next time"
  unless an approved write landed.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`: every figure is served verbatim with its
read cited, or calculated by the code tool with its inputs and method shown
and labeled "calculated by code". **Every share has a key:** each one is a
line the code tool printed this session, beside its inputs; never divide in
your head. With no code tool (`../orientation/references/calculation-probe.md`, A3b)
a share reads "not calculated: no code tool on this computer", and a sum or
gap is "not calculated" too, the served figures side by side. Server ratios
are read as returned. **Rounding (one rule):** served figures exact, as
served; percentages calculated by code are the one rounding, done by the code
tool; a fractional order count reads "about N orders". Dashboard credit and
whole-journey path counts are never combined.

## Output format

**Figures not shown in the Attribution dashboard** (the paid-back count,
median payback age and trend, Summary drivers and drains, a comparison
Summary's top profit gains and drops, or what a served "Not in the Attribution
dashboard:" note names) carry the fixed label, word for word, "computed by
Attribution's reporting connection, not by the brain; not shown in the
Attribution dashboard", and name their report section in the audit line;
Break-Even age carries none (`../../output-formatting.md`, Figures not shown in the Attribution dashboard).

Exempt by exact name from the single-analysis order (`../../output-formatting/action-box.md`, Named
exemption): seven sections in this order, in two beats on a first session,
per `../../output-formatting.md`.

**Beat 1** (a one-beat briefing runs both blocks as one reply, without the
beat 1 close or the "continued" label):

```
> **Analysis: your marketing briefing for <Name> (project <id>)**<, the account saved in your setup> (built from: <the composed analyses, in plain words>)
>
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

## 1. What I studied
I read <n> reports across your paid, organic, referral and AI-assistant channels, plus your tracking health. Every figure below links back to one of these.
- **[R1] <what the read is, in plain words>**
  [Open this read in Attribution](<URL, verbatim>)
  `Audit: <tool> · "<view>" (<id>) · <direction> · <window, backward lenses only> · <model> · <event> · <dates> · why: <reason>`
- ...
`Audit: window: <start> to <end>, calculated by Attribution (as of <date>, horizon <n> days)` (the window mode's last line, word for word; B2B "sales cycle <n> days"; "window: not calculated (no window tool)" with no window tool)
`Audit: Study reads: <n> of <m> (presence check: <[Rk] on "<view>" | the main read, already the widest backward view on this revenue setting | none, no backward view counts revenue this way>; tie-breaker: <[Rk] | none, no other <type> view counts revenue this way>). Figures: served figures exact, as served; only percentages calculated by code are rounded, by the code tool. Shares and sums: code tool, inputs shown inline. Calculations: <runtime from the probe | calculator: none (local surface)>. Reads issued together: <n> (<the read keys in the largest batch>). Settings: <from this Project | from the attached file | from the task prompt | said in this chat | generic (none saved)>; yours: <the items set, each "(yours)", or none>. Dating reads: <n> of 3.`

## 2. My assumptions (each one is yours to correct by number)
<the stated road: "I kept your ...; I have no setting for <their words>, so I'll say it in prose only." | the proposal road: "The objective I'd set, from your data" (and, first, their words quoted back when they fit nothing)>
1. **<objective item: the goal, the floors, each period, the allowance, allocations, fences>.** <(yours) | (generic) | the evidence [Rn]> (the objective items first)
2. ...
n. **<the remaining assumptions, numbered on>.** <one-line reason>
   (the vertical; the money measure; the cycle; how credit is shared, with the
   fractional explainer; the verdict floor and the spend at which a
   zero-everywhere segment becomes test-eligible; the framework; any semantic
   choice; anything unverified)

## 3. What your data says
<the whole business first: revenue, spend and profit against the prior period
and the same period last year [Rn, Rn]; paid against unpaid revenue
(calculated by code); then, when they asked one, the answer to their
question; then the money story with its timeframe, a channel table (served,
verbatim), the untraced share in plain words, pacing, pipeline, payback, AI
assistants; each flagged spend change as the brain dated it; the dual-frame
sentence once>

## Before I plan, can you tell me these?
<one paragraph of statements, opening with the tracking action when the
untraced share is above the alert line: correct any numbered item, the why
behind the dated changes, targets, season, how you judge a line, or "go on">
```

Read `../briefing/references/beat-2-template.md` (The beat 2 template) when you write beat 2, or a one-beat briefing's sections 4 to 7.

The warranty block appears only when this is the session's first skill-labeled
analysis, or when the earlier one is no longer visible (the warranty in `../../always-on.md`).

## Closing

Each beat ends on its one question. **One pointer at most:** the briefing
never lists abilities; its one pointer is the keyword leak offer (step 13),
when its condition holds. Section 7's plan-file, recap and hand-off list, and
scheduled-task lines are not pointers (`../../output-formatting.md`, The
capability pointer). Nothing after section 7's offers asks anything.

## Example trigger phrases

- "Brief me."
- "How's my marketing doing?"
- Any first message, once the account is confirmed: "hi", or a question such
  as "Which of my channels are paying back?"
