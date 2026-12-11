# Output Formatting

Shared output conventions for every skill. Posture and register are the ask-then-write and register rules in
`../../always-on.md`.

## Two layers: the surface and the audit line

The **surface** speaks as a marketer: spend, return, what's working, what to do. The **audit line** (below) carries
the exact basis. The jargon ban changes the surface, never the record: every figure keeps its link, every basis its
audit line, every write its gate.

**The translation layer.** Never on the customer-facing surface (audit lines and local files only):

| Banned on the surface | Plain-language equivalent |
|---|---|
| view, saved view, any view name | What it counts: "your won-deal numbers", "the 90-day measure" |
| Marketer Spend / look-forward; backward / attribution type | "what each month's spend went on to earn"; "credit traced back from each deal" |
| lookback window | "counting the touches in the 90 days before each deal" |
| linear; first / last touch; time decay / position-based | "credit shared across the ads and visits that led to each deal"; "all credit to the first touch" / "to the last touch before the deal"; "more credit nearer the deal" / "most credit split between first and last touch" |
| internal event names | The business moment: "won deals", "demos" |
| revenue group / traffic setting / cutoff event | "which revenue counts" / "which visits count" / "where a journey stops counting" |
| look-forward scope, `date_range` | **Date range**: "a later visit takes over the credit"; **Lifetime**: "every later purchase keeps sharing credit across the customer's whole journey" |
| filter tree; MCP; report ID / view ID | "your channel list"; "your Attribution connection"; never shown |
| adjudicate / adjudication; leaf / terminal units | "judge by", "decided" ("Decided: none yet"); "line", or "keyword", "ad set", "campaign" |
| materiality floor | "the minimum" ("the minimum I need before I'll call it is 3 deals") |
| delta, Δ, sign-flip; provisional | "change", "flipped from profit to loss"; "not final yet", "still settling" |
| routine, trigger | "scheduled task" ("Checking your scheduled tasks"); the app's button labels only in bold inside its steps |
| same basis; reconcile; operand, provenance, triangulate, rung, Signal 1/2, verdict-eligible | "counted the same way"; "match up"; "added to", "source", "checked across several reads", "step", "first check" / "second check", "losers I can call" |
| instrumentation; rollup | "tracking setup"; "a summary channel that re-counts others" |
| pipeline; the brain's own steps, files or formatting ("I'll load ...", "fixing that") | Nothing: only the fixed working and progress lines precede the label. "Pipeline" only as B2B's sales pipeline |
| any snake_case config field or tool name, any skill or doc file name | What it does, in plain words |
| a framework code (DF-LADDER, DF-TEST, ...) | The rule in plain words, "(our rule: a test settles an unclear result)", from `../../decision-framework.md`'s section table; the code in the audit line |
| brain-derived, code tool | "calculated by code" as the label; "calculated" as the verb |
| a plan-file status key (BUYER-ATTESTED, DATA-VERIFIED, ...) | Its plain label (`../../config-resolution/plan-ledger.md`, Execution field renderings) |
| N orders' / deals' worth of credit | "about <n> orders" (exact in appendices and plan files); a share's inputs "<x.xxx> of <n> orders"; a Plan baseline "a baseline of about <n> orders" |

**Marketer words kept, explained once.** "Holdout" and "incrementality" stay, explained in the same sentence at first
use: a holdout "keeps some of your audience (a region, an account list) away from the ads as a comparison";
incrementality is "the sales the ads actually caused, not just the credit they got".

**Exempt zones:** `Audit:` lines, the "Open this read in Attribution" link lines, and the lens-gap admin hand-off
block (`../../basis-selection.md`) may name views and events.

**Setting words in audit lines (the register rule in `../../always-on.md`).** A setting is cited by its label from
`../../settings.md` with "(yours)" or "(generic)", never its field name: "Test threshold 20% (generic)". Framework
codes' audit line reads "framework rules", never "box rules" (`Audit: framework rules - 1 DF-LADDER · 2 DF-TEST`).
"Connection: the account connector" is never written.

**Figures not shown in the Attribution dashboard.** Some served figures exist only in a report the connection
returns. The first time one appears in a session it carries "(computed by Attribution's reporting connection, not
by the brain; not shown in the Attribution dashboard)", keeps its report link, and its audit line names the report
section ("section: ## Summary · top profit drains"). Which figures:

- **The served note wins.** A report note beginning "Not in the Attribution dashboard:" (literal match) covers only
  the figures it names, for that read. **The brain quotes the note** and adds "computed by Attribution's reporting
  connection, not by the brain" **once per output**, beside the first figure it covers, in place of the label. If the
  note explains the "First Time Purchasers Return on Ad Spend" tile, the brain's own tile sentence is left out. The
  audit line quotes the names ("not in the dashboard, per the report: paid-back count").
- **With no note, the fixed list:** **CAC** and **CAC (New)**; the cohort report's **trend percentage**; a
  Summary's **top profit drivers and drains**; a comparison Summary's **top profit gains and drops**; the cohort
  report's **paid-back count** and **median payback age**.
- **Break-Even age is on the Attribution dashboard.** It is "the BE column on the cohort page": never labeled,
  never said to be missing.

First-time purchasers figures (first-time CAC, CAC (New), First-Time ROAS), read only by `new-vs-returning-split`,
each carry the first-use label. **When First-Time ROAS is reported**, the same sentence says the dashboard's "First
Time Purchasers Return on Ad Spend" tile is a dollar amount (first-time revenue minus spend), not a ratio.

**Report links, not polling strings (the report-link rule in `../../always-on.md`).** Each polling URL becomes one
line under the read's name: `[Open this read in Attribution](<url>)`, verbatim; a second is
`[Open part 2 in Attribution](<url>)`. A file that keeps links (a recap, a hand-off list, a CSV) keeps the URL with
its report call.

**A replaced read keeps its own entry and link (the report-link rule in `../../always-on.md`).** It stays listed with
its tag, name, link line and one line why ("Replaced by [R11]: it ran on an event this project doesn't track"); the
replacement's audit line says "replaces R10". No raw URL anywhere on the surface or in an audit line.

**A scoped read's link opens the full report.** A scoped `get_dashboard_comparison` returns the unscoped report's
links, so its link line reads `[Open this read in Attribution](<url>) (opens the full report; this read was scoped to <line>)`,
the line named as the channel list names it.

**Not banned:** channel and campaign names (verbatim), ROAS, Unknown Source, and the framework's rules, **required**
on prescriptions **in plain words everywhere**. In an artifact leaving the session a calculated figure carries a key
(`[D1]`) whose inputs, method and "calculated by code" sit in the Calculations list beside Links.

**Concepts the customer does need stay, taught once in plain words:** some revenue can't be traced; young spend
can't be judged yet; a zero earns a test before a cut.

**Plain-language method.** A recommendation names its credit model in plain words, by name in the audit line, and
offers a re-run under another way of sharing credit.

**Once per session.** The warranty, the fractional-credit explainer and each default-reliance note appear once, at
first occurrence (the briefing's assumptions section is their home), repeated if no longer in context.

Read `../../output-formatting/action-box.md` (Action box — skill-labeled analyses only) when you write a skill-labeled analysis: its action box, the briefing's order, a plan line.

Read `../../output-formatting/plan-bearing-box.md` (The plan-bearing box) when you write a plan-bearing skill's output, its action box included: profit-leak-finder's, budget-reallocation-grounded's, cohort-payback-review's or break-even-payback-by-channel's.

Read `../../output-formatting/list-questions.md` (List questions (any skill)) when a question you ask names a list of items.

Read `../../output-formatting/explanation-surfaces.md` (Explanation surfaces (any "why" about a prescription)) when the customer asks why you recommended something, or an output defends a prescription.

Read `../../output-formatting/file-producing-outputs.md` (File-producing outputs) when an output produces a file (a CSV, a page, a plan file, a hand-off list) or says where one is.

## Audit line (the basis line)

Every read in an analytical output carries one **audit line**: the exact basis, the line the warranty sits above, and
the one place the translation layer's banned terms belong. Format:

`Audit: <tool> · "<view name>" (<view id>) · <direction> · <window setting, for a lens whose direction uses it> · <model> · <event> · <dates> · <scope, for a read scoped to some lines> · why: <one clause: why this lens and period>`

Example (illustrative):

> `Audit: get_dashboard_report · "<view name>" (<view id>) · backward · lookback 30d · linear · Purchase · <start>→<end> · why: the primary event over the last settled week`

**On a local surface** every analytical audit line ends "· calculator: none (local surface)" (`../../always-on.md`,
rule 1). A single analysis puts it under the label (and the warranty), with its polling links. The briefing numbers its reads
[R1]..[Rn] in its first section, each with audit line and links, and figures cite them ("[R2]"). A note covering all
an output's figures (the rounding rule in force) is its own `Audit:` line.

**Scheduled-task calls (the ask-then-write rule in `../../always-on.md`).** Every scheduling-tool call gets its own
`Audit:` line in its turn: "Audit: tasks: listed 2; no change"; "Audit: tasks: updated '<task name>' prompt on your
yes" (only on a yes to the change shown the turn before); with no call, "Audit: tasks: no call; nothing changed on
your no". A task write without one is a silent write.

### Header provenance (what a report's settings line is)

A report header is the API's **echo** of what it ran with: quote it verbatim as the **ran-with record**, never
explaining a result by a field the report does not use (the no-semantics rule in `../../always-on.md`). **Traffic
option, revenue group, cutoff event and the event property filter are never in any header**: read them, and the
look-forward scope, from `list_project_views` into the audit line. A paths header's model is "(sent, not used by
paths)".

## Customer vocabulary

**Channel and campaign names** appear exactly as returned, never "cleaned up". **View and event names** are exact
too, in the audit line; the surface says what they count.

**No product names from event names.** An event name that looks like a vendor's ("Deal: Closed Won") does not say
which product the customer uses: say "your CRM", "your store", "your email tool", unless the customer named it.

## Citing figures

Cite a material figure's read when it helps ("[R2]" in the briefing, "(report link below)" in a single analysis),
never the tool, model or view on the surface. Format:

> $<amount> net last week [R1].

## Closing

End with **one specific next step**, never filler ("let me know if you have other questions"):

> Next: I'll check the bottom campaigns one level down to confirm which to
> pause.

**The briefing closes on exactly one question** ("Anything you'd like to change?"); its gated offers precede it as
statements.

**The capability pointer.** After the next step (and the tracking prescription, which keeps the head of the
next-step section), a close may carry **at most one** more line, for an ability unused this session: the first of
the producing skill's rows in the pointer table (`../../capability-map.md`, section 2) whose condition the read
showed, word for word. The whole list only when asked what the brain can do (`../../capability-map.md`, section 1).

**Standing lines are not pointers.** **Standing lines** (the plan-file line, the briefing's recap and hand-off list
line, the scheduled-task line) follow their own rules and never count as or crowd out a pointer. A row whose offer
the close already makes is skipped for the next that holds. The briefing's pointer is its keyword leak offer
(`../briefing/references/keyword-leak-offer.md`, step 13).

**The account save is never lost.** The session's **first** save preview bundles the **account binding** (project
and main measurement setting) and basis settings with any context entries the setup file lacks: one preview, one
yes. An approved preview is never widened; the binding is then offered once ("I can also save this account and your main measurement setting, so the next session starts without asking. Nothing is saved until you say yes.").
While open it rides in the check-in as an offer, never as a lack ("your setup file doesn't yet hold the account" is
refused). A scheduled run with no saved account stops with the offer.

**Held offers.** An unanswered save offer is **held** when the customer asks something else: said **once** more, as a
statement above the next answer's next step ("Still open: I can save your rule to never use All Revenue, so later sessions follow it. Nothing is saved until you say yes."),
then dropped (the account save stays until answered). **Collapsed, not re-narrated.** Open offers then ride as
**one line** in the closing ("Still open: saving your settings and plan to this Project."), no second preview
unasked. **Told once where it went** (`../../state.md`, The Project backend). Never re-ask a declined offer.

**Saved means written (the ask-then-write rule in `../../always-on.md`).** "Saved", "remembered", "noted for next
time" and "for later sessions" only after an approved write landed
(`../../config-resolution/remembering-is-writing.md`, Remembering is writing); before, "I can save", "nothing is
saved until you say yes".

Read `../../output-formatting/warranty-boundary.md` (Warranty boundary) when you write the session's first skill-labeled analysis output or the briefing's head.

Read `../../output-formatting/default-reliance-disclosure.md` (Default-reliance disclosure (canonical, ties to the loud-defaults rule)) when an output uses a setting that still carries its generic default marker.

Read `../../output-formatting/dollar-figures-and-code.md` (Dollar figures and the code-execution boundary) when you pass figures to the code tool.

Read `../../output-formatting/cross-report-verification.md` (Cross-report figure verification) when the session has read more than one report.

Read `../../output-formatting/corrections.md` (Corrections stay in the audit trail) when you scope a read to a channel, campaign, keyword or ad group; before a recap, board page, dashboard, hand-off list or check-in is previewed (the contradiction sweep); or when a figure or an input turns out wrong, or a later read contradicts an earlier claim.

Read `../../output-formatting/per-figure-auditability.md` (Per-figure auditability (action box, verdicts, recaps)) when a figure goes into an action-box bullet, a verdict or a recap.

## What not to include

- Hand-computed numbers (`../../no-math-discipline.md`).
- "Approximately," "roughly," or rounding not in the source. **One rule:** served figures exact, as served, to the
  cent; code sums and means as the code tool printed them; **percentages calculated by code are the one rounding**,
  by the code tool; "about N orders" for fractional counts. The briefing's audit note states it ("Figures: served figures exact, as served; only percentages calculated by code are rounded, by the code tool.").
  The page renderer's tile forms ("$412.9K") are its display. No unlabeled rounding.
- Promise language ("this will improve your ROAS"): the brain measures its advice, never promises the result.

Read `../../output-formatting/briefing-surface-contract.md` (Briefing surface contract) when you write the briefing, or an output that borrows its sections.
