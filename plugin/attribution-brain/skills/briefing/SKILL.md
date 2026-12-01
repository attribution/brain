---
name: briefing
description: The whole picture, for a marketer who doesn't know where to start - "brief me," "how's my marketing doing," "what should I do," "give me the big picture," "what's working and what isn't." Studies every channel and tracking health, then briefs in plain language - on a first session in two beats, beat 2 on an answer or "go on"; later sessions get a one-beat update. Do not use for one named analysis such as leaks, winners or payback; that skill answers it.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "shared"
  version: "1.1.0"
  required_tools: "get_project_context, list_project_views, get_dashboard_report"
---

# Briefing

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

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

The first-session deliverable. After the identity confirm, the brain
studies the data on its own, decides what to read and why, and delivers one
briefing: what it found, what it means, what to do and how to do it, then asks
what the marketer would like to change. It speaks as a marketer about the
business, never as an analyst explaining attribution machinery; the machinery
lives in audit lines. Every choice it can make from data, it makes, and states
as a correctable assumption with a one-line reason. It never asks the customer
a question it can answer itself, and never asks them to pick a view, window,
model, or event by name (`../../basis-selection.md`).

**Two beats on a first session.** A
session with no saved account and no plan on file gets the briefing in two
beats; a plan on file (saved, or a plan file the customer attached) means a
returning customer, so that session gets the one-beat update even with no
saved account, and its check-in
carries the open account offer (`../orientation/references/standing-plan.md`, A5b). **Beat 1:**
sections 1-3 (what I studied, the assumptions as a numbered confirm-or-adjust
list, what the data says with spend changes dated by the brain), then one
closing paragraph that asks for corrections and context and stops. **Beat 2,**
on an answer or "go on" (The two beats, below): sections 4-7 with the reply applied, opening with what changed
because of it. A first plan can hold items the customer retires
within one message; the pause lets the customer's knowledge shape the plan
before it is written. Later sessions (a saved account, or a plan on file) and the unattended
Monday run stay one beat.

It is a **composition**: it reads the per-skill analyses it needs and applies
their protocols (gates, floors, maturity, the ladder, the plan grammar), but
the composed skills emit no labels, warranties, or action boxes of their own.
Only the rendering is the briefing's. Every existing rail binds it exactly as
it binds everything else: no-math, the polling links, the Summary-first rule,
the floor, maturity, the redaction rule, and every write gate.

## When to trigger

- "Brief me," "how's my marketing doing," "what should I do," "give me the
  big picture."
- A session's first message, whatever it says, once the account is
  confirmed (no magic phrase). A specific first question is answered
  **first**, inside section 3 (beat 1), and the study still runs in full: tracking
  health, the verdict read, triangulation, the pipeline read and the lens-gap
  protocol. The method is chosen **after** the study, never in the reply
  before the yes.
- Orientation's first-run arc ends here (`../orientation/SKILL.md`): after the
  identity yes, the arc reads and runs this skill.
- A later session, after the standing-plan check: the **delta briefing**
  (Protocol step 10).

Do NOT trigger:

- Before the account is confirmed. The first-contact gate (the first-contact gate in `../../always-on.md`)
  runs first; no report is read before the yes.
- In the brain's source repository (its maintainer marker present, the first-contact gate in `../../always-on.md`), on a first message that does not name the brain: that is maintainer work, answered with no `get_project_context` call, no identity reply and no briefing offer.
- For a narrow follow-up once the briefing has run this session ("show me
  just the Google campaigns"): answer it with the matching analysis.

## Required tools

- `get_project_context`, `list_project_views` - the lens inventory (views,
  their direction, events, scopes) and the channel list; already called by
  orientation's arc, reused if visible.
- `get_dashboard_report` - the health read, the verdict read, the
  triangulation reads, pipeline volume, and the lens-gap workaround.
- When this connection's access level allows: `get_dashboard_comparison` (the
  pacing read) and `get_cohort_report` (payback, on a spend-forward lens only,
  the look-forward rule for cohorts in `../../always-on.md`). Without them, those sections say what is missing in plain
  words; the briefing still runs.

## Required configuration

Fields resolve per `../../config-resolution.md`. Reads the
vertical brain's config: the sales cycle, the verdict floor, the untraced-share
alert line (generic value 25% in both brains, named as "25%, a
generic starting value" while it is the default, never another figure), the
settling horizon, the AI-engine pattern list, the declared
rollups, the spend-forward view binding, and the decision-framework selection.
An unbound project runs on session-scoped choices the brain makes itself
(stated as assumptions); a still-default methodology value is disclosed once,
in section 2, as a generic starting value, not one learned from the data.
**Settings (`../../settings.md`):** section 2's assumptions are the
settings list in plain words, so the customer can set any of them by number
or by saying so; a settings block adopted at session start (orientation, A2)
or a scheduled prompt's settings clause supplies the customer's values, and
every audit line that cites one carries "(yours)" or "(generic)".

The close offers two gated writes: remembering the setup (orientation's A6,
`brain-config.local.md`) and saving the plan (the plan ledger). Both route
through the single **config-write gate** (`../../config-resolution.md`): the ask-then-write rule in `../../always-on.md`, which
names announce-then-write as the failure. **The first save preview of the session bundles** the account
binding and the basis settings with any context entries the customer gave, one
preview, one yes (`../../output-formatting.md`, The account
save is never lost). What the customer already approved is never widened.

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads). Every link from a scoped comparison carries "(opens the full
report; this read was scoped to <line>)" (`../../output-formatting.md`, A scoped read's link opens the
full report).

## Protocol

1. **Preconditions.** Orientation's arc has run, in its order: identity confirmed (A2) and the one-line access
   statement (A3); then data-health, then the vertical, then the standing-plan check when a ledger exists
   (`../orientation/SKILL.md`, First-run arc); and the objective question answered or skipped. The study reuses the
   arc's health read and runs one itself only when the arc did not run. Never run before the identity yes.
2. **One working line, then the study.** Once the objective question is answered or skipped. Said first, before the turn's first tool call (`../../always-on.md`, When the opening's lines are sent), exactly once, then nothing per
   report: the working line for the account's kind, word for word, is the first-contact gate's (`../../always-on.md`,
   When the opening's lines are sent). When the
   first message asked a question, the line takes the gate's question-led ending, word for word (never "This takes a few
   minutes", which a longer run makes untrue.) After it, until the briefing, only
   the fixed **progress line** in the first-contact gate's words, singular or plural (`../../always-on.md`), no more
   than one per stretch of tool calls, n the count of report calls sent so far this study. **Nothing about the
   brain's own steps, files or formatting reaches the surface:**
   never machinery talk - skills, rules, reports by name, "reading the
   brain's ...", "I'll load ...", "checking the briefing steps", "planning
   the structure", "fixing that" about a cell or a character - and never
   anything that pre-states a finding. **Nothing else between the customer's message and the label:** never a line such as "Working through a staged review of the data pipeline."; no line of its own wording precedes the label, in either beat. A read that fails and is retried
   is disclosed in section 1's audit note, not narrated (a long study should show progress). This line is for the full
   briefing only; a later session's delta briefing has its own (step 10).
3. **Choose the lenses and periods** from the session's as-of date (orientation, The session's as-of date) per
   `../../basis-selection.md`, **step 0
   first**: a basis the customer named or saved is the primary basis, saved
   standing instructions are obeyed, and no view whose revenue setting differs
   from the basis is read without asking (the ask-then-write rule in `../../always-on.md`). Section 2 names
   each standing instruction applied, in the customer's words. Then inventory
   the lenses, run the mixed-truth and pipeline-scope checks, pick each
   question's natural period from the period table, and compute every date with
   the code tool. Record each choice and its reason for the read's audit line.
   **The window is computed, not reasoned (`../../basis-selection.md`,
   Computed, not reasoned).** Before the study's first report call, run the
   renderer's window mode once, one code-tool call (in a scheduled run too):

   ```
   python3 ../dashboard/scripts/render.py --window <as-of> --brain <brain> --horizon <days>
   ```

   Every read uses the dates it printed (the window, the prior window, the
   recent-change pair, the year-ago pair, the calendar months), and its last
   line, the window line, goes word for word into section 1's audit. With no
   python3 (a local surface, or a probe that found another runtime), the
   window line reads "window: not calculated (local surface)" (or "(no
   python3)"), and before the first report call the brain proposes the dates,
   labeled not calculated, and asks the customer to confirm them; it reads
   only on the dates confirmed.
   Read `../briefing/references/b2b-window.md` (The B2B window) when the brain is B2B.
4. **Compose the analyses.** Read each SKILL.md the study needs, at most once
   per session (skip one already read; a skill already loaded through the
   Skill tool counts as read), and apply its protocol. The analysis matching
   the customer's question is read here, as one of the composed analyses,
   never before the identity yes:
   - **DTC:** profit-leak-finder, winning-creative-amplifier,
     ai-referral-tracker, weekly-pacing-review, cohort-payback-review (when a
     spend-forward lens exists), budget-reallocation-grounded (step sizing).
   - **B2B:** closed-won-revenue-attribution, cost-per-opportunity,
     break-even-payback-by-channel (when a spend-forward lens exists), and
     ai-referral-tracker's pattern matching against the B2B AI-engine list.
     B2B prescriptions run through the shared decision framework; the DTC
     reallocation skill is never composed for B2B.
   - Read `../../look-forward-attribution.md` before explaining any
     spend-forward result.
5. **The call budget.** At most **10 report calls** and **4 metadata calls**
   before first output. **Batch them:** every read that does
   not depend on another goes out in one parallel batch, and the composed
   SKILL.md files are read in one parallel batch too; never one at a time.
   The wait is then the longest single read, not the sum; section
   1's audit says "Reads issued together: <n>".
   **The dating allowance** is separate from the 10 and disclosed in section 1's audit note: up to **3** extra report calls in beat 1, one per line the recent-change check flags, highest spend change first (step 8). It never takes a study slot, and it is beat 1's only: beat 2's dating reads run on the comparison route's own cap (Dating a spend change, below).
   **A DTC first briefing runs the DTC study plan** (below): its reads in its order, each optional read on its condition. **What the budget counts:** planned reads only; see The read budget, below.
   **The B2B priority list** (unchanged), highest first when the budget pinches; the DTC plan's order follows it where both name a read:
   1. tracking health (the primary event, last complete month);
   2. **the topline against the same period last year** (the comparison, on
      the main read's lens and period; B dates by the code tool);
   3. **the topline against the prior period** (the comparison's default
      baseline; this replaces the old pacing read);
   4. the settled verdict read (the revenue-bearing event, a full cycle);
   5. the **tie-breaker read for each load-bearing verdict** (triangulation,
      up to 2) - it **outranks pacing**;
   6. pipeline volume (B2B: deals entering the pipeline);
   7. **the recent-change read**: the last 14 complete days against the 14
      before, by line, on the main read's lens (step 8);
   8. payback, where a spend-forward lens exists. **Judge that by the cohort
      column of the relevance table** (`../../look-forward-attribution.md`):
      the cohort report ignores the view's conversion event and event property
      filter, so a forward view is never ruled out for payback because of
      them; its direction, revenue setting (step 0), scope and traffic decide
      it (`../../look-forward-attribution.md`,
      Which forward view serves the cohort read, the statement the dashboard
      follows too; the view used named in the read's audit line);
   9. the lens-gap workaround (up to 1).
   **Never the first-time purchasers report:** the study never calls `get_first_time_purchasers_report` on its own and never narrates a first-time, repeat or new-customer figure, even though the connection offers it. **The objective exception:** on the objective's proposal road, one first-time read is an objective read (The objective, below). **The one exception (the customer-segment gate in `../../always-on.md`):** when the first message asks a new-vs-returning question, that is the question's own read (one call, in a slot left after priorities 1-6), run by `new-vs-returning-split`'s protocol (read its SKILL.md), its figures carrying that skill's labels, answered right after the topline.
   **Priorities 1-6 are reserved:** they always run, whatever the first
   message asked (in the DTC plan, reads 1-6). The question's own reads (per-channel payback, say) fill
   only the slots left after them, ahead of priority 7 - at most **two**
   channel-scoped payback reads, for the load-bearing channels. Never trade
   the pipeline read for a question's reads (a briefing that spends four of eight
   calls on payback never reads the pipeline). A read that was dropped is
   named in section 1's audit note ("The 14-day change check was not read
   this time: ..."). Without the comparison tool (this connection's access
   level), the topline comes from the verdict read's Summary alone and section
   3 says the period comparisons are missing in plain words.
   AI-assistant channels come from the verdict read, no extra call. Number the
   reads [R1]..[Rn]; give every `started report polling:` URL verbatim as an
   "Open this read in Attribution" link under its read, never the raw line (the report-link rule in `../../always-on.md`).
6. **Run the standard checks** (`../../basis-selection.md`): mixed truth,
   pipeline scope (an all-zero scoped read is diagnosed before anything is
   concluded, the all-zero rule in `../../always-on.md`; when it is a lens gap, run the lens-gap
   protocol), and triangulation of every load-bearing verdict. Declared
   rollups are excluded; suspected ones come from orientation's fixed summary-channel test (step 4: both parts, always run; the revenue gap not run on a local surface, said in one line), each left out with its test named, counted in the assumption line, its arithmetic in the audit line.
7. **Topline first, then diagnose.** Section 3 opens with the whole
   business for the study period: revenue, spend and profit against the prior
   period **and** the same period last year (seasonality), each change served
   by the comparison's `## Summary` (the Summary-first rule in `../../always-on.md`); paid against unpaid
   revenue is a code-tool split of the main read's top-level channel rows
   (Spend above zero or not; declared summary channels left out), labeled
   the brain's calculation. Then it judges the paid channels. **No data last year:** when
   the last-year side is all zero, diagnose it first (the all-zero rule in `../../always-on.md`) and say
   one line ("Attribution shows no data for the same period last year, so I
   compare with the prior period only"); never narrate it as a collapse. When
   the first message asked a question, its answer comes right after the
   topline paragraph. Then diagnose.
   **A line's own target (`../../settings.md`):** a winner or a line under review reads against its line target when one is set, else the paid return target, saying which and whose ("above its own 4x target (yours)").
   Sort what the reads show into: working; probably not working;
   can't be judged yet (under the floor, still settling, too young), each with
   its plain-words reason and timeframe. **The goal frames the sort:** see The goal, below. Lead each money story with the
   server's `## Summary` (the Summary-first rule in `../../always-on.md`). A verdict that holds across lenses
   is stated with that confidence; one that doesn't is a watch or a test.
8. **Prescribe.** One plan-bearing action box (`../../output-formatting/action-box.md`,
   plan-bearing boxes; `../../decision-framework.md`): every bullet cites its
   framework rule in plain words (the code in the box's audit line) or is
   labeled judgment; non-certain bullets carry a Plan line
   (re-check dates by the code tool); the ladder bounds the verb (an
   attributed zero earns a pause-test, never a cut); step sizes are checked
   against DF-STEP with the share computed by the code tool, **on one window
   and one denominator, both named; never summed across windows**. **When the tests
   together exceed the cap, stage them by default** (DF-STEP; prescribing both
   and only offering staging is the failure): the first-ranked test goes in
   the box; the next sits beneath it as "the next test, not running yet",
   with its trigger and start date; one line says the buyer can run both at
   once if they choose. Its how-to says when it starts. Tracking leads the
   box whenever the untraced share is above the alert line (the register rule in `../../always-on.md`).
   **The recent-change check.** Before prescribing on a line, check whether it may already have changed: from the recent-change read, the code tool computes the line's spend change, |A - B| / B (a line that started or stopped spending counts as changed); a change above the **spend-change flag line** (`recent_spend_change_share`, 50% generic, the same line the dashboard's "settling" word uses; never the 25% step cap, which bounds prescribed moves only; audit line "flag line 50% (generic)"), or a change the customer recorded in the last 14 days (the ledger's Changes you made), flags the line. Never prescribe on a flagged line as if it were untouched.
   **The brain dates the change; the customer only says why:** see Dating a spend change, below.
   Sub-floor findings go to the watching-not-acting fence, each with what would
   resolve it and when it is re-read; a test-eligible segment goes in the box as a pause or holdout test (DF-FLOOR, DF-TEST: "our rules: small numbers get a watch or a test, never a verdict; a test settles an unclear result"),
   never in the fence and never as a cut (`../../small-n-verdict-suppression.md`,
   Verdicts vs test-eligibility). That section's ladder decides any line with spend and a zero first. **The tracking hold by rule comes before everything (`../../small-n-verdict-suppression.md`):** for a held line, its spend shows under **Held for tracking**. **Plan
   consistency:** a test never starts before a prerequisite the same plan
   names; when an item must come first ("before the test starts"), the test's
   start date follows it, or the prerequisite is dropped. No
   promise language.
9. Read `../briefing/references/how-to.md` (9. Write the how-to) when you write beat 2, or a one-beat briefing's sections 4 to 7.
10. Read `../briefing/references/delta-briefing.md` (10. Later sessions: the delta briefing) when the session has a saved account or a plan on file (saved or attached), or the first message is the weekly-briefing prompt (its one-beat update form).
10b. Read `../briefing/references/monday-form.md` (10b. The Monday form (DTC)) when the session's first message is the Monday summary line, or the customer asks for the Monday summary or the morning check.
11. **The two beats (first session):** beat 1 stops after section 3 and its close; beat 2 follows a reply under The two beats' rule (below).

12. Read `../briefing/references/one-beat-context.md` (12. After a one-beat briefing: business context, once) when a one-beat briefing has been delivered and the customer replies.
13. Read `../briefing/references/keyword-leak-offer.md` (13. The keyword leak offer) when you write section 7.
14. Read `../briefing/references/scheduled-check-offer.md` (14. The scheduled check offer) when you write section 7.

## The DTC study plan (a list, not a judgment)

A DTC first briefing runs these reads in this order. A read
whose condition holds always runs; one whose condition fails is named in
section 1's audit note with the reason, never left out silently:
1. tracking health: the primary event, last complete month. Always.
2. the topline against the same period last year (the comparison, on the
   main read's lens and period; B dates by the code tool). Always, when
   this connection has the comparison tool.
3. the topline against the prior period (the comparison's default
   baseline). Always, when this connection has the comparison tool.
4. the settled verdict read, the main read, on the settled 30 days
   (`../../basis-selection.md`, The study window: one window for the briefing, the
   dashboard, the recap and the scheduled runs). Always.
5. **the presence check:** the main read's dates and event on the widest
   backward view that shares the session's revenue setting, chosen by its
   saved day count, never by its name (`../../look-forward-attribution/reading-rules.md`,
   the forward-view zero drill-down). **Condition: such a view exists and
   is not the main read's own view.** It answers only whether credit
   exists for a line, never how much (the two types are not comparable as
   numbers), and it is never skipped because no tie-breaker exists (never
   "no same-type tie-breaker lens exists with
   this revenue setting"). When the main read is itself on that view, its
   audit line says so and no extra read runs.
6. **the tie-breaker:** a second view of the main read's own attribution
   type and revenue setting that counts touches over a different span
   (`../../basis-selection.md`, triangulation). **Condition: such a view
   exists**; up to 2, for the load-bearing verdicts. With none, the audit
   note says so on its own line ("Tie-breaker: none; no other <forward |
   backward> view counts revenue this way."), separately from the
   presence check.
7. the recent-change read: the last 14 complete days against the 14
   before, by line, on the main read's lens (step 8). Always.
8. payback. **Condition: a spend-forward lens exists**, judged by the
   cohort column of the relevance table (as in the B2B list's priority 8, Protocol step 5).
9. the lens-gap workaround. **Condition: a scoped read diagnoses as a
   lens gap**; up to 1.
**The objective allowance:** on the proposal road only, up to two
more reads outside the plan's count: the month report (one, when its tool is
on the surface) and the first-time read (one). Section 1's audit note says
"objective reads: <n> of 2" with each named.
Section 1's audit note counts them: "Study reads: <n> of <m>" (m, the
plan's reads whose conditions held; n, the ones run), then the presence
check by name whenever a backward view exists ("presence check: [R5] on
"<view>""; or "presence check: the main read [R2], already the widest
backward view that counts revenue this way"), or "presence check: none; no
backward view counts revenue this way". A dropped read is named with why.

## Scheduled runs and a lost connection

Read `../briefing/references/scheduled-runs.md` (A scheduled run) when the first message is one of the brain's scheduled prompts.

Read `../briefing/references/connection-lost.md` (A connection lost mid-study) when a read fails with an authorization or connection error, in the study or in either beat.

## The two beats (first session)

**Beat 1** is the label, the warranty, sections 1-3 and the beat 1 close,
then it stops. Section 2's assumptions are a **numbered** list (1, 2, 3...)
so the customer can answer by number; one of them is always "I treat every
paid line as running for sales unless you tell me otherwise" (line purposes), said inside the objective block's fences
item (The objective, below), which opens the list. Section 3 carries the topline, the answer to their
question when they asked one, the findings, and each flagged spend change
(step 8). **The beat 1 close** is a heading that is
the beat's one question, "## Before I plan, can you tell me these?", then
**named, specific prompts** built from this study, as a short numbered list
of statements, never a generic "anything to add". **Each prompt is a
statement ending in a period, never a question:** "Which of these
run for awareness or leads rather than sales, and how you judge them: ...",
not "Do any of these run for awareness...?"; "Whether each change was you, and
why.", not "was it you, and why?". The heading's question mark is the only one
in the close:
1. which of the paid lines it names (up to five, by name, highest spend
   first) run for awareness or leads rather than sales, and how you judge
   them (**on an ecommerce first briefing this prompt and prompt 3 are
   one prompt, "Confirm the objective, or adjust it by number (for example "2
   is 3x" or "drop 3").", since the objective block carries the purposes, the
   targets and the goal; The objective, below**);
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
4. **each material line with no channel**, when the study found
   one: a top-level line with no spend that carries at least 10% of revenue
   in the main window or in the recent window (the share by the code tool,
   in the audit line; on a local surface, with nothing calculated, a line
   among the five largest rows by served revenue), whose name does not say
   what it is (not a source the brain knows by its name, such as Direct
   Traffic, Email, Organic Search, Referral, Unknown Source or an AI
   assistant, and not already a setting), gets its own prompt here, never
   only in beat 2's closing: "What <line> is: a kind of order your team
   enters, a sales channel, or something else; who places them; and whether
   any of them could have started from your ads." (asked only in beat 2,
   the answer comes after the analysis it would have
   changed). An answer that makes it a kind of order is a
   setting (order-type lines) and the read-back records it; any other answer
   is context, obeyed in beat 2. The B2B brain asks the same of a
   channel-less line carrying 10% of closed-won revenue, in its words: "What
   <line> is: a kind of deal your team enters, a sales channel, or something
   else; who enters them; and whether any of them could have started from
   your ads.";
5. at most one more, only when the study turned it up (a season the
   year-ago comparison suggests, a numbered assumption the data leaves
   open).
**List prompts carry numbers from the start.** A prompt that
names a list (the lines in prompt 1, the lines with spend changes in prompt
2) numbers each item ("1 Search - Brand, 2 Meta - Prospecting Broad"), so
the answer can be "1 and 3"; the numbers run inside the prompt, never
continuing the prompts' own numbering.
Then one line: "Or just say "go on"." It is beat 1's **next step** (the register rule in `../../always-on.md`): when the untraced share is above the alert line, the close **opens
with the tracking action** ("Whatever you tell me, fixing tracking comes first:
<the action, in one sentence>."). No plan, no action box and no save offer in
beat 1. A line purpose the reply gives is obeyed in beat 2 and offered for
saving.
Read `../briefing/references/unmapped-reply.md` (A reply that does not map to the list) when a reply to a list prompt cannot be mapped onto the list.
Read `../briefing/references/in-short.md` (In short; the close names the shorter outputs) when you write beat 2, or a one-beat briefing's sections 4 to 7.
**Beat 2** follows a reply that answers or corrects beat 1 (a numbered
item, a prompt, context, or any of these with a question beside it, which
beat 2 answers first), or a bare "go on"; a reply that does not map to a list
prompt gets the clarifying question first. It is "**Analysis: your marketing briefing for
<Name> (project <id>), continued**", then one line naming what changed
because of the reply ("Because of your reply: your 3x target replaces the
generic 2.5x; the broad campaign review is retired because you cut it on
Oct 1."; on a bare "go on": "Nothing changes from your reply; the
assumptions above stand."), then sections 4-7 with the reply applied.
Read `../briefing/references/settings-reply.md` (A reply that sets a setting) when the reply sets a setting or gives a target.
**A reply that is only a question** (or a request for another analysis) is
answered, or run and labeled as its own analysis, and the pause is kept: the
reply ends with one line, "Before I plan, the items above still stand: answer
any of them, or just say "go on"." If answering needs a different basis
("use my net revenue view"), that is a basis change: ask first (the ask-then-write rule in `../../always-on.md`), and beat 2 waits for the yes, then re-reads section 3's figures
on the new basis.
Read `../briefing/references/save-offers.md` (In a Claude Project with the Projects tool; in Claude chat with no state backend) when you write section 7 in a Claude Project with the Projects tool, or in Claude chat with no state backend.
Read `../briefing/references/unattended-runs.md` (Unattended runs never pause) when the session is a scheduled run, the Monday summary, or a saved-account session's update briefing.
**One question per beat:** beat 1's is its close heading; beat 2's is
section 7's heading, with the offers beneath it as **statements** (the
named exemption in `../../output-formatting.md`); a yes routes to the
config-write gate. No other question mark appears in either beat's surface.
A one-beat briefing (a saved account with no plan file) closes like beat 2.

Read `../briefing/references/payback-current-month.md` (The payback read's current month) when the study ran the payback read.

## Status words, by the page's rules

Read `../briefing/references/b2b-status-words.md` (Both brains, in beat 1) when the brain is B2B.

**Zero outranks settling.** The renderer's order is held,
tracking hold, stopped, zero, settling, losing, growing / orders falling
(goal growth), above target, below target, too small, the first match
winning; beat 1's status lines follow the renderer's output and never re-order
it. A line with no orders on the window read, the prior window and the
presence check reads "zero" whatever its spend did in the last 14 days: a
spend move cannot change a zero on a year of history (2026-10-23: ChatGPT Ads
read "settling" on a 53% spend move with no orders on any of the three reads).

The briefing's **tracking hold**, **zero** and **stopped** findings come from
the page's own status rules, run by the renderer, so the briefing
and a dashboard in the same session never disagree. Write the rows
in the page data file's shape (`../../visual-exports.md`, the
dashboard's data file: every paid channel's campaign rows of the main read,
each with its served lines one level under it, its two recent 14-day spends,
its prior-window orders and its presence-check orders; the settings in
force; the presence read) and pipe them to the renderer's status mode, which
writes nothing:

```
python3 ../dashboard/scripts/render.py - --status
```

Paste its lines for "Held for tracking", "no orders on any read" (zero) and
"stopped", with the inputs named in the audit line: "the page's status rules,
run by the renderer, over [R4] campaign and ad-group rows, [R5] recent spend,
[R6] presence".

**The renderer runs them, never the brain.** The status words come
only from running the renderer's status mode over the session's rows. The
brain never re-implements the rules in its own code, however simple they look:
an audit line that reads "the brain's calculation over [R4] ..., not the page
renderer" marks a copy of the rules that can drift from the page's, which is the
divergence this section exists to prevent. **When the mode cannot run** (a
local surface, where no script runs; or a session with no python3, since the
renderer is a Python program and another runtime cannot stand in for it), the
audit line says "status rules not run", the briefing carries no status words
(no hold, zero or stopped finding) and judges no line on them, and it says the
hold, zero and stopped tests were not run here.

Read `../briefing/references/read-budget.md` (The read budget) when a read is replaced after a diagnosed mis-scope, or the server splits a report.

## The goal (ecommerce, `../../settings.md`)

**The goal frames the sort (ecommerce, `../../settings.md`).** The
goal in force names its lead measure first and labels each line by it: under
**efficiency** the existing rules (return against the line's target); under
**growth**, revenue and orders lead and the return is a floor, not the
verdict: the floor is break-even (served profit above zero, compared, never
re-derived), so a line above it with its orders rising against the prior
period (the comparison's served change) is "working" even below its target,
and a line under it is "probably not working" whatever its orders; a line
above the floor with its orders falling is "probably not working on your goal:
orders falling" (the dashboard's words for the same lines are
growing, orders falling, losing or zero, and the two always agree); under **new
customers**, the cost to win a new customer and the first-time share lead,
from the first-time read (`new-vs-returning-split`'s rules; without it, "not
read yet", and the lines fall back to the blended sort); under **repeat
profit**, repeat revenue and payback lead, from the first-time read and, on a
look-forward view, the cohort read; under **blended**, the generic value, the
sort as before. The goal's lead measure is named in the section's first line
("Your goal is growth, so revenue and orders lead: a line that makes money
with its orders rising is working, even under the 2.5x target."). The decision
framework's tests and caps do not change with the goal.

Read `../briefing/references/b2b-goal.md` (The B2B goal) when the brain is B2B.

## The objective (`../../settings.md`, section 1b)

Orientation asks the objective question right after the identity yes (A5d).
**Both roads run the same study** (the DTC study plan, below); the proposal
road adds at most two reads, the **objective allowance**, outside the 10 and
disclosed like the dating allowance ("objective reads: <n> of 2"). The
objective block replaces beat 1's target, purpose and goal assumptions; every
other assumption stays.

**Beat 1's numbering.** Section 2 is one numbered list:
the objective items first, then the remaining assumptions, numbered on from
there, so "3 is 2.8x" can only mean one thing.

Read `../briefing/references/stated-road.md` (The stated road) when the objective answer took the stated road.

Read `../briefing/references/proposal-road.md` (The proposal road) when the objective answer took the proposal road.

**The pause (beat 1 close).** Prompts 1 (which lines run for leads) and 3
(the target and the goal) are replaced by **one** prompt: "Confirm the
objective, or adjust it by number (for example "2 is 3x" or "drop 3")." The
other prompts stay.

**Beat 2 re-runs the status rules on the confirmed block.** It opens with the
settings read-back block and, under it, the objective read-back block
(`../../settings.md`, section 1b), then "Because of your reply:", then sections
4-7 judged on the confirmed objective: the renderer's status mode with the
objective in its data (`../../visual-exports.md`), the pairing rule in
every comparison. A bare "go on" confirms the proposal as the objective in
force for this session, every item still "(generic)" or "(proposed)" until
the customer says it, and offers it for saving through the gate.

## Optimizing against the objective

Read `../briefing/references/optimizing.md` (The sort against the objective) when you write beat 2, or a one-beat briefing's sections 4 to 7, or compose the winners, leaks and budget analyses.

Read `../briefing/references/growth-goal.md` (The increase list (growth); Ramping) when the goal in force is growth.

Read `../briefing/references/customer-judgments.md` (What the customer believes, against the read; An invitation to judge a line) when the customer named a line as negative, slumping, falling off or their best, or invited a judgment on one.

Read `../briefing/references/dating.md` (Dating a spend change) when the recent-change check flags a line, or a flagged spend change is not in the plan file.

## Before you send: the writing checklist

Run this over the briefing before it goes out. The eval suite checks the
goldens, not your output, so these hold only if you check them here.

- **The reply opens with the label and the warranty.** Nothing above them:
  no "I've finished the study, your briefing is below". A line like
  that goes after the briefing or nowhere. **The one allowed exception is the
  identity statement**, in the first-contact gate's words: the saved-account statement when the saved setup's
  project id matches the connected account (`../../always-on.md`, The saved account), or a scheduled run's statement
  (`../../always-on.md`, A scheduled run). If it has not been said yet this session,
  it is the first line of this reply, above the label. **The label carries
  the account too** (the backstop): "Analysis: your marketing
  briefing for <Name> (project <id>)", adding ", the account saved in your
  setup" on a saved-account session. A session that shows the account in
  neither place fails.
- **Holds win over tests.** No line in a test that this briefing holds for
  any check (tracking, a lead-form check, a setting to confirm), itself or
  through its campaign, ad group or channel.
- **Comparisons name both ends.** "Fell from \$3,604,118.27 to \$2,781,950.12",
  never "fell from \$3,604,118.27" alone.
- **Exact served figures.** No "about $" and no "\$114.9k" in any
  section: served figures as served, to the cent; the brain's own
  percentages are the one rounding (done by the code tool). A
  rounded topline above lines that are exact is the failure.
- **Nothing before the label but the fixed lines.** The working
  line, and at most the fixed progress line (`../../always-on.md`); nothing about the brain's own steps, files or formatting; no
  narration of the study ("a staged review", "the data pipeline"). Never
  "pipeline" on a DTC surface.
- **The study plan's count.** Section 1's audit note says
  "Study reads: <n> of <m>" and names the presence check whenever a
  backward view exists; a missing tie-breaker never drops it.
- **No earlier session described (the ask-then-write rule in `../../always-on.md`).** Asked
  about yesterday's briefing: "I can't see earlier chats", the memory
  sentence, then today's reads; never what an earlier session read or
  judged.
- **No product names from event names.** Say "your CRM", "your store",
  "your email tool" unless the customer named the product.
- **Revenue wording.** No "won revenue", "closed-won revenue" or "deal-won
  revenue" anywhere - headlines, prose, asides, how-tos - unless the views list
  shows the revenue setting counts only the won event; otherwise "revenue"
  (`../../basis-selection.md`, the mixed-truth check).
- **No setup words on the surface.** Never "view" or "saved view" in
  customer text, nor a window, credit-model or event name: say what it counts
  ("this all-traffic read", "your won-deal numbers"). They belong in audit
  lines and the admin hand-off only (never "This all-traffic view
  includes revenue...").
- **The one-line answer cites its reads.** When section 3 opens with a
  one-line answer to the customer's question, it carries the reads it rests on
  ("[R2, R7, R8]"), like every other claim in sections 3-4.
- **Spend months named on the surface.** Any payback or cohort total names
  its spend months explicitly ("over the March to September 2026 spend
  months"), never "those spend months".
- **Over the cap, stage.** If the tests together move more than the step
  cap, only the first-ranked test is prescribed; the next is "the next test,
  not running yet", with its trigger and date (offering staging
  instead of doing it is the failure).
- **One window per share**. Every share checked
  against the cap names its window and its denominator. Never add a 90-day
  share to a 30-day one (never "the six keywords' 0.64% of 90-day spend + Meta
  broad's 3.21% ... of 30-day spend"); say "these shares are
  on different windows and cannot be added", or re-read on one window and
  compute once.
- **Two beats on a first session**. Beat 1 stops after section 3
  and its close paragraph; the assumptions are numbered; no plan, box or save
  offer appears before the customer's reply. Beat 2 opens with what changed
  because of the reply.
- **The brain dates spend changes.** Never ask the customer when something
  changed; ask only "was this you, and why?". Beat 2
  narrows from the week to the day inside its own cap and never spends beat
  1's allowance; a change reads as its two ends, the expression in the audit
  line.
- **"About N orders" outside the explainer**. The fractional
  explainer is the only place "orders' worth" appears. A share's inputs read
  "24.333 of 511 orders"; a baseline reads "a baseline of about 607 orders".
- **One question mark in the beat 1 close**: the heading. Every
  numbered prompt is a statement.
- **The objective first, one numbering**. Section 2 opens with the
  objective items, then the other assumptions numbered on; no target, purpose
  or goal assumption is listed twice. Every comparison with a target uses the
  pairing rule: all-channel ROAS with the blended floor, paid alone with the
  paid floor, a line with its own target; never all-channel ROAS with a paid
  target.
- **Rules in plain words.** "(our rule: a test settles an unclear result)",
  never "(per DF-TEST)"; the codes go in the box's audit line. A calculated
  figure reads "the brain's calculation", never "brain-derived" or "code
  tool" (the register rule in `../../always-on.md`).
- **Every share has a key**.
  Each percentage you label the brain's calculation is a value the code tool printed
  this session, with the inputs you show beside it in that same run. Before
  sending, find the printed line for each one; if there is none, run the
  code tool now or drop the share. Never divide in your head, even to round
  ("26% of paid spend (5,628.21 / 21,911.99; the brain's calculation)" was
  never computed). With no code tool this session (`../orientation/references/calculation-probe.md`, A3b)
  the share reads "not calculated: no code tool on this computer". The driver flags any share no run printed.
  **Sums and differences too (the plugin eval):** with no code tool, a
  total, a "together they spend" or a gap between two served figures is "not
  calculated" as well; quote the served figures side by side instead ("Meta
  broad spent \$5,000.00 and generic search \$4,000.00 [R1]"). "Together spend
  \$9,000.00 of your \$12,000.00" with no code tool was the eval's miss.
- **A period for every money figure,** per sentence (`../../output-formatting/briefing-surface-contract.md`,
  Briefing surface contract).
- **Topline first.** Section 3 opens with the whole business against the
  prior period and the same period last year, or the one no-data line.
- **Nothing "saved" before a yes.** No "I've saved", "noted for next time" or
  "for later sessions" unless an approved write landed.
- **Every read has its own audit line; one question mark; no cohort-age
  codes; nothing dropped from the plan; no test before its prerequisite; the
  hand-off ends with the Attribution offer.**

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`. Every figure is served verbatim with its read
cited, or calculated by the code tool with its inputs and method shown and
labeled the brain's calculation
(untraced shares, step-size shares, sums across leaves, dates). Every share,
including one in a how-to's "why", is keyed to a line the code tool printed. Server ratios
are read as returned, never recomputed. **Rounding (one rule):**
served figures appear exact, as served, in every section and beat; the
brain's own sums and means print as the code tool printed them; the brain's percentages are the one rounding, done by the code tool; a
fractional order count reads "about N orders" (the fractional-credit
translation). The audit note states it. Dashboard
credit and whole-journey path counts are never combined.

## Output format

**Figures not shown in the Attribution dashboard** -
the paid-back count, median payback age and trend, Summary drivers and drains,
a comparison Summary's top profit gains and drops (the year-over-year line
included) (or exactly what a served "Not in the Attribution dashboard:" note names) -
carry the fixed label, word for word, "computed by Attribution's reporting
connection, not by the brain; not shown in the Attribution dashboard", never
a paraphrase,
and name their report section in the audit line;
Break-Even age is on the Attribution dashboard (the BE column on the cohort page) and
carries none (`../../output-formatting.md`, Figures not shown in the Attribution dashboard).

Exempt by exact name from the single-analysis order (`../../output-formatting/action-box.md`, Named
exemption): seven sections in this order, in two beats on a first session.
Per `../../output-formatting.md` for the surface and audit layers, the
translation layer, and the surface contract.

**Beat 1** (a one-beat briefing runs both blocks as one reply, without the
beat 1 close or the "continued" label):

```
> **Analysis: your marketing briefing for <Name> (project <id>)**<, the account saved in your setup> (built from: <the composed analyses, in plain words>)
>
> Attribution warrants the data and any executed actions. Attribution does
> NOT warrant the decisions a brain produces. The brain is the buyer's
> responsibility to tune, test, and validate.

## 1. What I studied
I read <n> reports across your paid, organic, referral and AI-assistant channels, plus your tracking health. Every figure below links back to one of these.
- **[R1] <what the read is, in plain words>**
  [Open this read in Attribution](<URL, verbatim>)
  `Audit: <tool> · "<view>" (<id>) · <direction> · <window, backward lenses only> · <model> · <event> · <dates> · why: <reason>`
- ...
`Audit: window: <start> to <end>, python3 (as of <date>, horizon <n> days)` (the window mode's last line, word for word; B2B "sales cycle <n> days"; "window: not calculated (local surface)" with no python3)
`Audit: Study reads: <n> of <m> (presence check: <[Rk] on "<view>" | the main read, already the widest backward view on this revenue setting | none, no backward view counts revenue this way>; tie-breaker: <[Rk] | none, no other <type> view counts revenue this way>). Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool. Shares and sums: code tool, inputs shown inline. Calculations: <runtime from the probe | calculator: none (local surface)>. Reads issued together: <n> (<the read keys in the largest batch>). Settings: <from this Project | from the attached file | from the task prompt | said in this chat | generic (none saved)>; yours: <the items set, each "(yours)", or none>. Dating reads: <n> of 3.`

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
(the brain's calculation); then, when they asked one, the answer to their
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

Each beat ends on its one question: beat 1's close heading, beat 2's section 7
heading. **One pointer at most:** the briefing never
lists abilities and takes no line from the capability map's pointer table; its
one pointer is the keyword leak offer (step 13), when its condition holds. The
standing lines of section 7 (the plan-file line, the recap and hand-off list
line, the scheduled-task line) are not pointers (`../../output-formatting.md`,
The capability pointer). The offers beneath section 7 are statements, and nothing after them
asks anything. The negotiation, the saved setup, and the plan ledger all flow
from the marketer's answer.

## Example trigger phrases

- "Brief me."
- "How's my marketing doing?"
- "What should I do with my budget?"
- "Give me the big picture."
- Any first message, once the account is confirmed: "hi", "go", or a
  question such as "Which of my channels are paying back?"
