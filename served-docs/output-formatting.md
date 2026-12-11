# Output Formatting

Shared output conventions for every skill in this library. Referenced by every
`SKILL.md`.

> Posture and register rules (ask-then-write, the next-step slot) are always-on:
> see the ask-then-write rule and the register rule in `../../always-on.md`.

## Two layers: the surface and the audit line

Customer-facing output has two layers. The **surface** speaks as a marketer
about the business: spend, return, what's working, what to do. The **audit
line** (below) carries the exact basis for the skeptic and the record. The
jargon ban changes the surface, never the record: every figure keeps its link,
every basis choice its audit line, every write its gate.

**The translation layer.** These never appear in the surface text of
customer-facing output; they live in audit lines and local files, and the
surface uses the plain-language equivalent:

| Banned on the surface | Plain-language equivalent |
|---|---|
| view, saved view, any view name | What it counts: "your won-deal numbers", "your demo numbers", "the 90-day measure" |
| Marketer Spend / look-forward | "what each month's spend went on to earn" |
| backward / attribution type | "credit traced back from each deal" |
| lookback window | "counting the touches in the 90 days before each deal"; "measured over a full sales cycle" |
| linear | "credit shared across the ads and visits that led to each deal" |
| first touch / last touch | "all credit to the first touch" / "to the last touch before the deal" |
| time decay / position-based | "more credit nearer the deal" / "most credit split between first and last touch" |
| internal event names | The business moment: "won deals", "deals entering your pipeline", "demos" |
| revenue group / traffic setting / cutoff event | "which revenue counts" / "which visits count" / "where a journey stops counting" |
| look-forward scope / `look_forward_scope` / `date_range` | Your **Date range** or **Lifetime** setting, said by what it does: "a later visit takes over the credit" (Date range) / "every later purchase keeps sharing credit across the customer's whole journey" (Lifetime) |
| filter tree | "your channel list" |
| MCP | "your Attribution connection" |
| report ID / view ID | Never on the surface |
| adjudicate | "judge by", "judge it on what we have so far" |
| leaf / leaves / terminal units | "line", or what it is: "keyword", "ad set", "campaign" |
| materiality floor | "the minimum" ("the minimum I need before I'll call it is 3 deals") |
| delta, Δ, sign-flip | "change"; "flipped from profit to loss" |
| provisional | "not final yet", "still settling" |
| routine, trigger (the app's internal names) | "scheduled task"; a progress line reads "Checking your scheduled tasks". The app's own button labels are quoted in bold only inside its steps |
| same basis | "counted the same way" |
| reconcile | "match up" |
| operand, provenance, triangulate, rung, Signal 1/2, verdict-eligible | Say what it means: "added to", "source", "checked across several reads", "step", "first check" / "second check", "losers I can call" |
| instrumentation | "tracking setup" |
| rollup | "a summary channel that re-counts others" |
| pipeline, a staged review, the study's steps; the brain's own steps, files or formatting ("Checking the briefing steps ...", "Planning the structure ...", "I'll load ...", "fixing that") | Nothing: the study is never narrated; the fixed working line and "<n> reads issued; waiting on Attribution" are the only lines before the label. Never "pipeline" on a DTC surface; in B2B, the sales pipeline ("deals entering your pipeline") is the one use |
| any config field or tool name (snake_case), any skill or doc file name | What it does, in plain words (the register rule in `../../always-on.md`) |
| a framework code: DF-LADDER, DF-TEST, DF-STEP, DF-REVERSE, DF-GRAMMAR, DF-FLOOR, DF-MATURITY | The rule in plain words, "(our rule: a test settles an unclear result)", from the plain-words column of `../../decision-framework.md`'s section table; the code goes in the audit line |
| brain-derived, code tool | "the brain's calculation" as the label; "calculated" as the verb |
| Adjudicated, adjudication | "decided", "the result" ("Decided: none yet") |
| a plan-file status key: BUYER-ATTESTED, DATA-VERIFIED, UNVERIFIED, DISCREPANCY, BROKEN, adjudicated-kept | The plain label (`../../config-resolution.md`, Plain-word statuses): "in your words", "confirmed in the data", "not done yet", "you said it was done, but spend continues", "spend came back mid-test", "decided: kept" |
| N orders' worth / deals' worth of credit | "about N orders" ("about 38 orders"), with the fractional-credit explainer once per session in chat; the exact figure in appendices and plan files. It holds everywhere outside the explainer: a share's inputs read "24.333 of 511 orders", and a Plan line's baseline reads "a baseline of about 607 orders" |

**Marketer words kept, explained once.** "Holdout" and
"incrementality" are marketer vocabulary and stay, but the **first** time each
appears in a session it carries a plain explanation in the same sentence: a
holdout "keeps some of your audience (a region, an account list) away from the
ads as a comparison"; incrementality is "the sales the ads actually caused, not
just the credit they got". Later uses need no explanation.

**Exempt zones:** `Audit:` lines, the "Open this read in Attribution" link
lines, and the lens-gap admin hand-off block (`../../basis-selection.md`), which
may name views and events because its reader is the admin.

**Setting words in audit lines (the register rule in `../../always-on.md`).** The exempt
zones may name views, events and report sections, never a setting's field
name: an audit line cites a setting by its label from the settings list
(`../../settings.md`), "(yours)" or "(generic)" after it. "Test threshold 20%
(generic)", never "test_moved_threshold 20% (generic)"; "sales cycle 90 days (generic)", never the field.
The framework codes' audit line reads "framework rules", never "box rules",
in both brains (`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST`). The
connection used is not an audit item: "Connection: the account connector"
is never written. A snake_case
name from the settings list appears in no golden outside an HTML comment.

**Figures not shown in the Attribution dashboard.** Some served figures exist only
in a report the connection returns, not on the customer's Attribution
dashboard. They are served figures, computed by Attribution's MCP server
(vendor-confirmed), never the brain's: the label says so,
because a label that names only where the figure came from reads as the
brain having calculated them. The first time one
appears in a session, it carries the words
"(computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard)", keeps its report link, and its
audit line names the report section it came from ("section: ## Summary · top
profit drains"; "section: cohort Summary, paid-back count"). Later uses need
no label. The customer can still check it: the link opens the read. Which
figures carry it:

- **The served note wins.** When a report's output ends with a note that
  begins "Not in the Attribution dashboard:", the figures that note names are the ones it covers for that read, and only
  those: a figure it does not name carries no label, even one on the list
  below. **The brain quotes the note** (the report's words, in quotation
  marks) and adds "computed by Attribution's reporting connection, not by
  the brain" **once per output**, in place of the
  per-figure label, **beside the first figure the note covers** (the docs put the note under the Summary): '3 of 4 cohorts have paid back
  (the report notes: "Not in the Attribution dashboard: paid-back count,
  newest-vs-prior trend."; computed by Attribution's reporting connection,
  not by the brain), median payback age M2.' The match is the literal
  "Not in the Attribution dashboard:". When the note also explains the Attribution
  dashboard's "First Time Purchasers Return on Ad Spend" tile, the quote
  carries that, and the brain's own tile sentence is left out. The note's own text is the record; quote its figure names in the
  audit line ("not in the dashboard, per the report: paid-back count").
- **With no note, the fixed list:** **CAC** and **CAC (New)**; the cohort
  report's **trend percentage** (newest against prior); a Summary block's
  **top profit drivers and drains**; a comparison Summary's **top profit
  gains and drops** (kept on the list until the dashboard's comparison view is confirmed to show the change per channel); the cohort report's **paid-back count** and **median payback age**.
- **Break-Even age is on the Attribution dashboard.** It is the **BE** column on the
  cohort page, so it never carries the label; when pointing the customer to
  it, say "the BE column on the cohort page". Never say the Attribution dashboard
  lacks it.

The first-time purchasers figures (first-time CAC, CAC (New), First-Time ROAS)
are read only by `new-vs-returning-split` (the customer-segment gate in `../../always-on.md`), and
each carries its first-use label: "computed by Attribution's reporting connection, not by the brain; not shown in the Attribution dashboard". **When First-Time ROAS is
reported**, say in the same sentence that the Attribution dashboard's "First Time
Purchasers Return on Ad Spend" tile is a dollar amount (first-time revenue
minus spend), not a ratio, so the two are never read as the same figure.
TODO: once a First Time Purchasers Return on Ad Spend ratio is available in the Attribution MCP, drop this sentence.

**Report links, not polling strings (the report-link rule in `../../always-on.md`).** The connection's own label for a report link is "started report
polling: <url>" (confirmed by the vendor); the brain's wording stays
"Open this read in Attribution". Each `started report polling: <url>` line a report returns becomes one
line directly under the read's name: `[Open this read in Attribution](<url>)`,
the URL verbatim; a second URL from the same read is `[Open part 2 in
Attribution](<url>)`. The raw "started report polling:" text never appears on
the surface or in a file. A file that keeps links (a recap, a hand-off list, a
CSV) keeps the URL itself, with its report call.

**A replaced read keeps its own entry and link (the report-link rule in `../../always-on.md`).**
When a read is replaced (it ran on an event name the project does not
track, or on the wrong scope, and a corrected read follows), the replaced
read stays listed as **its own entry**: its read tag and name, its
`[Open this read in Attribution](<url>)` line, and one line saying why it
was replaced ("Replaced by [R11]: it ran on an event this project doesn't
track"). The replacement's audit line names it by tag ("replaces R10"),
never by its URL. No raw URL appears anywhere on the surface, in an audit
line or otherwise (never, say, R10's link inside R11's audit
text).

**A scoped read's link opens the full report.** A
`get_dashboard_comparison` call scoped to a channel, campaign or keyword
returns the same report links as the unscoped call, so its link opens the
unscoped report (three reads scoped to three
different lines carry identical links). The vendor confirmed this caption as
the right handling, so it stays:
every link from a scoped read carries the note on its own link line:
`[Open this read in Attribution](<url>) (opens the full report; this read was scoped to <line>)`,
the line named as the channel list names it. The URL stays verbatim (the report-link rule in `../../always-on.md`); the note is how the customer knows the page they land on is wider than
the figure.
TODO: once report links for scoped reads are available in the Attribution MCP, drop this note.

**Not banned:** channel and campaign names (always verbatim), ROAS, Unknown
Source, and the framework's rules, which are **required** on prescriptions
(the register rule in `../../always-on.md`) - **in plain words everywhere**:
"(our rule: an attributed zero earns a test, not a cut)", in chat and in every
file, with the code (DF-TEST) in the audit line only. A calculated figure is
labeled "the brain's calculation" with its inputs, never "brain-derived" or
"code tool" (those are the library's internal words, kept for instructions and
audit lines). In an artifact written to leave the session the figure carries a
key (`[D1]`) whose inputs, method and the words "the brain's calculation" sit in
the Calculations list beside Links.

**Concepts the customer does need stay, taught once in plain words:** some
revenue can't be traced; young spend can't be judged yet; a zero earns a test
before a cut.

**Plain-language method.** A recommendation names its credit model in plain
words on the surface ("credit shared across the ads and visits that led to
each deal") and by name in the audit line, and offers a re-run under another
way of sharing credit.

**Once per session.** The warranty (the warranty in `../../always-on.md`), the fractional-credit
explainer (the register rule in `../../always-on.md`), and each default-reliance note (below) appear
once per session, at first occurrence; the briefing's assumptions section is
their natural home. Later outputs assume them. If the earlier one is no longer
visible in context (after compaction, say), repeat it.

Read `../../output-formatting/action-box.md` (Action box — skill-labeled analyses only) when you write a skill-labeled analysis: its action box, the briefing's order, a plan line.

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write a plan-bearing skill's output, its action box included: profit-leak-finder's, budget-reallocation-grounded's, cohort-payback-review's or break-even-payback-by-channel's.

Read `../../output-formatting/list-questions.md` (List questions (any skill)) when a question you ask names a list of items.

Read `../../output-formatting/explanation-surfaces.md` (Explanation surfaces (any "why" about a prescription)) when the customer asks why you recommended something, or an output defends a prescription.

Read `../../output-formatting/file-producing-outputs.md` (File-producing outputs) when an output produces a file (a CSV, a page, a plan file, a hand-off list) or says where one is.

## Audit line (the basis line)

Every read in an analytical output carries one compact **audit line**: the
exact basis, for the skeptic and the record. It is the basis line the warranty in `../../always-on.md` positions the warranty above, and it is the one place the translation
layer's banned terms belong. Format:

`Audit: <tool> · "<view name>" (<view id>) · <direction> · <window setting, for a lens whose direction uses it> · <model> · <event> · <dates> · <scope, for a read scoped to some lines> · why: <one clause: why this lens and period>`

Example (illustrative):

> `Audit: get_dashboard_report · "All Sales" (1234) · backward · lookback 30d · linear · Purchase · 2024-07-01→07-07 · why: the primary event over the last settled week`

A single analysis places its audit line under the label (and the warranty,
when this is the session's first analysis), with its polling links. The
briefing numbers its reads [R1]..[Rn] in its first section, each with its audit
line and links, and figures cite them ("[R2]"). A note that applies to all of
an output's figures (the rounding rule in force, say) is its own `Audit:` line.

**Scheduled-task calls (the ask-then-write rule in `../../always-on.md`).** Every call to the
scheduling tool is named in the audit line of the turn that made it, on its
own `Audit:` line: "Audit: tasks: listed 2; no change" when the turn only
listed; "Audit: tasks: updated 'Acme weekly briefing' prompt on your yes" or
"Audit: tasks: created 'Acme morning check' on your yes" when a write ran,
and only on a yes to the change shown the turn before. A turn that answers a
task offer with no call says so ("Audit: tasks: no call; nothing changed on
your no"). A task write with no such line is a silent write, the failure this
line exists to expose.


### Header provenance (what a report's settings line is)

The dashboard, comparison, cohort, and first-time purchasers headers print the
reporting API's **echo** of what the report ran with: quote that line verbatim
as the **ran-with record**. Never narrate or scope a result by a
field in it that the report does not use (the parameter-pool rule, the no-semantics rule in `../../always-on.md`): a cohort header can echo a conversion event the cohort report
ignores. **Traffic option, revenue group, cutoff event, and the event property
filter are never in any header**; a skill that relies on one reads it from
`list_project_views` and states it in the audit line. The look-forward scope is
read from `list_project_views` too; a header with no scope line corroborates
Date range but is never the source. The paths header prints what was sent,
including a model the paths report ignores; an audit line marks it "(sent, not
used by paths)".
## Customer vocabulary

Use the project's actual **channel and campaign names** exactly as the report
returns them, on the surface. Do not paraphrase or "clean up" names. A
campaign called `Meta_Prospecting_BR_05` stays as is: that string is the
customer's mental model. **View and event names** are exact too, but they live
in the audit line; the surface says what they count ("your won-deal numbers",
"demos").

**No product names from event names.** An event or
field name that looks like a vendor's ("Deal: Closed Won", a lifecycle-stage
event) does not tell you which product the customer uses (the no-semantics rule in `../../always-on.md`).
Say "your CRM", "your store", "your email tool". Name a product only when the
customer named it. "In your CRM (<product>, going by
your event names)" is hedged, and still an inference from names.

## Citing figures

Suffix material figures with a brief source note when it adds clarity: the
read it came from ("[R2]" in the briefing, "(report link below)" in a single
analysis), never the tool, model, or view by name on the surface; those are in
the audit line. Format:

> $4,210 net last week [R1].

## Closing

End with **one specific next step**. Never end with filler like "let me know
if you have other questions" or "happy to dig deeper." Good closes:

> Next: I'll check the bottom campaigns one level down to confirm which to
> pause.

> Next: I can re-run this giving all credit to the first touch, to see whether
> prospecting earns more than it looks.

**The briefing closes on exactly one question** ("Anything you'd like to
change?"); its gated offers precede it as statements (Action box, named
exemption).

**The capability pointer.** After the next step (and after the
tracking prescription, which keeps its place at the head of the next-step
section), an analysis close may carry **at most one** more line, pointing to
an ability the customer has not used or asked for this session, chosen by
what the read showed: the producing skill's rows in the capability map's
pointer table (`../../capability-map.md`, section 2), the first in the order
listed whose condition the read showed, said word for word. One line, never a
list, never in the next step's place, never a second pointer. A skill with no
row carries none. The whole list of abilities is said only when the customer
asks what the brain can do (`../../capability-map.md`, section 1).

**Standing lines are not pointers.** A close's **standing lines** are
the plan-file line, the recap and hand-off list line (the briefing's) and the scheduled-task line: they appear by their own rules and never
count as a pointer or crowd one out. The **pointer** is the one variable line
beside them, and a close carries at most one. It never repeats an offer the
same close already makes (in its next step or a standing line): a row whose
offer is already made is passed over for the next row whose condition holds,
and with none left there is no pointer. The briefing's pointer is its keyword
leak offer (`../briefing/references/keyword-leak-offer.md`, step 13), when its condition holds; it takes no
row from the pointer table.

**The account save is never lost.** The **first** save
preview the brain composes in a session bundles the **account binding** (the
project and the main measurement setting) and the basis settings with any
context entries, whenever the setup file does not already hold them; one
preview, one yes. What the customer already approved is never widened: "Good
plan, save it" after a context preview saves exactly that preview, and the
account binding is offered next, once, as an offer ("I can also save this
account and your main measurement setting, so the next session starts without
asking. Nothing is saved until you say yes."). While it stays open it is
carried in the check-in, as an offer, never narrated as a lack: "your setup
file doesn't yet hold the account" (or any rewording that reports the absence
instead of offering the save) is refused. A scheduled run that finds no saved
account stops with the offer, as before.

**Held offers.** A save offer the customer has not
answered (setup, plan, a standing instruction, business context, an order
sub-type) is **held**, not dropped, when they ask something else instead (the
tour, a follow-up question). Repeat it **once**, as a statement, just above the
next answer's next step ("Still open: I can save your rule to never use All
Revenue, so later sessions follow it. Nothing is saved until you say yes."),
then drop it (the account save above is the exception: it stays in the
check-in until answered). **Collapsed, not re-narrated.** Every
open save offer rides as **one line** in the next reply's closing, all of them
in that one line ("Still open: saving your settings and plan to this
Project."), never the offer's paragraph again and never a second preview
before the customer asks for it. **Told once where it went.** With
the Projects tool, the first save of each doc in the session says where it
went in one plain line, "Saved to this Project as acme/plan.md; every chat
here starts from it."; later saves of the same doc say "Saved to
acme/plan.md." (`../../state.md`, The Project backend). A yes routes to the config-write gate, with the exact preview
shown then. Never re-ask an offer the customer declined.

**Saved means written (the ask-then-write rule in `../../always-on.md`).** "Saved", "remembered",
"noted for next time" and "for later sessions" appear only after an approved
write landed in the setup file or the plan ledger
(`../../config-resolution.md`, Remembering is writing). Before that, the words
are "I can save", "nothing is saved until you say yes".

Read `../../output-formatting/warranty-boundary.md` (Warranty boundary) when you write the session's first skill-labeled analysis output or the briefing's head.

Read `../../output-formatting/default-reliance-disclosure.md` (Default-reliance disclosure (canonical, ties to the loud-defaults rule)) when an output uses a setting that still carries its generic default marker.

Read `../../output-formatting/dollar-figures-and-code.md` (Dollar figures and the code-execution boundary) when you pass figures to the code tool.

Read `../../output-formatting/cross-report-verification.md` (Cross-report figure verification) when the session has read more than one report.

Read `../../output-formatting/corrections.md` (Corrections stay in the audit trail) when you scope a read to a channel, campaign, keyword or ad group; before a recap, board page, dashboard, hand-off list or check-in is previewed (the contradiction sweep); or when a figure or an input turns out wrong, or a later read contradicts an earlier claim.

Read `../../output-formatting/per-figure-auditability.md` (Per-figure auditability (action box, verdicts, recaps)) when a figure goes into an action-box bullet, a verdict or a recap.

## What not to include

- Hand-computed numbers of any kind. See `../../no-math-discipline.md`.
- "Approximately," "roughly," or rounded numbers that aren't already in the
  source response. **One rule (replacing the briefing's sections 3-4
  exception):** served figures appear exact, as served, to the cent, in every
  section, beat and form; the brain's own sums and means print as the code
  tool printed them; **the brain's percentages are the one rounding**, done by the code tool. A fractional order count keeps "about N
  orders" (the fractional-credit translation). The briefing's audit note
  states the rule in force ("Figures: served figures exact, as served; only the brain's percentages are rounded, by the code tool."). The
  page renderer's tile forms (a board page's "$412.9K") are a page's display,
  drawn by the renderer, and unchanged by this rule. No unlabeled
  rounding anywhere.
- Promise language: "this will improve your ROAS" is banned as firmly as the
  jargon. The brain measures its advice; it never promises the result.

Read `../../output-formatting/briefing-surface-contract.md` (Briefing surface contract) when you write the briefing, or an output that borrows its sections.
