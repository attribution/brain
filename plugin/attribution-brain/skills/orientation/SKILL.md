---
name: orientation
description: First stop on a session's first message - "Attribution brain, get started," "Attribution, get started," "start the Attribution brain," "open my Attribution brain," "hi," "go," "what can you do," "help," "what else can I ask," "what do you do," "remember my setup" - or its first question about this project's marketing, spend or channels; later, re-reads a saved plan item on request ("re-read the Meta test"). Confirms the account, then hands off. Do not use for any other later question; its analysis skill answers it.
allowed-tools: mcp__plugin_attribution-brain_attribution__get_project_context mcp__plugin_attribution-brain_attribution__list_project_views mcp__plugin_attribution-brain_attribution__whoami mcp__plugin_attribution-brain_attribution__get_dashboard_report
metadata:
  brain: "shared"
  version: "1.3.0"
  required_tools: "get_project_context, list_project_views, whoami, get_dashboard_report"
---

# Orientation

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

Bootstraps a session by calling the Attribution MCP for project context:
project ID and name, available views and the default view, tracked events,
attribution models, and the top of the filter tree. Once called, the result
is in conversation context for any downstream skill that consults this
protocol.

**All vocabulary it reports — view, event, channel, and source names —
comes from the live MCP context, never from a literal baked into skill prose
or a prior project's value.** And it reads the **default
view's** settings (event, model, lookback, revenue group) from
`list_project_views` (authoritative), **not** from `get_project_context`'s
"Default View Settings" summary, which can echo the *first* view's config
instead of the default's. So orientation never narrates a
view/event name the live context didn't return for THIS project.

## When to trigger

- The user asks to re-read or re-check an item in their saved plan ("re-read
  the Meta narrow campaign", "check the brand test again") - A5c.
- The user asks what the brain can do — "what can you do," "help," "what
  else can I ask," "what do you do" and their variants - A8.
- The user asks about the project landscape — "what project am I on,"
  "what's connected," "show me the views / events / models."
- A DTC skill is consulting this protocol while running, to establish
  project context before calling `get_dashboard_report`. (This is a
  *reference* — Claude Code does not invoke one skill from another; the
  consuming skill includes this logic in its own protocol.)

Do NOT trigger:

- For pure config questions about the brain itself (config lives in
  `brain-config.md`, not the MCP).

## Required tools

- `get_project_context` — project, the Views list (with the default
  identified), tracked events, models, and the filter tree.
- `list_project_views` — the **authoritative** per-view config (event, model,
  lookback, revenue group, date range). Required because
  `get_project_context`'s **"Default View Settings" summary is UNRELIABLE** —
  it can echo the *first* view's config, not the default's.
  Bind the default view's event/model/revenue-group from here, never from the
  summary.
  TODO: once a Default View Settings summary that reports the default view is available in the Attribution MCP, drop this workaround.
- `whoami` — the **first-run arc entitlement statement (A3)**. Read the
  `mcp_tools` claim and the exposed tool list to state which analyses this
  connection can run. Used only in the arc, not in the plain bootstrap.
- `get_dashboard_report` — the **first-run arc data-health probe (A4)**: a
  single health read keyed to the primary conversion event on the default view,
  to source the per-source Conversions the Unknown-Source share is computed
  from; and the **standing-plan beat's (A5b)** execution checks - one read of
  the latest complete week per active spend-visible test in the plan ledger,
  plus the adjudication re-runs the buyer says yes to. Neither is an analytical
  binding call.

Deliberately avoided: `list_event_names` — `get_project_context` already
returns what the arc needs (it reads its event list for near-duplicate flags
rather than calling `list_event_names`), and it carries the attribution models
itself.

## Required configuration

Fields resolve per `../../config-resolution.md`:
`brain-config.local.md` overrides `brain-config.md`. Reads:

- `project_id` — used to confirm the connected project matches what the brain
  expects. A mismatch is surfaced, not silently overridden.

Orientation is the project-context bootstrap (the detection front door), so it
is the one place a placeholder binding is the *expected* unbound state rather
than a hard stop: if `project_id` is still the template placeholder or missing,
orientation reports the brain is not yet bound and reads the connected project
from `get_project_context`, noting the fallback. Its report reads are the
first-run arc's A4 data-health probe (a health check on the connected default
view, not an analytical binding) and A5b's plan-ledger checks (which run only
on a ledger's recorded basis, so they exist only for a bound, confirmed
project); it otherwise makes no `get_dashboard_report` call, so no placeholder
is ever passed to a report.

## Protocol

**Scoped reads.** A channel or campaign row is a
filter group (`filter_group_ids`); a keyword or ad-group row is a filter
(`filter_ids`). A retry after a refused scope goes in the read's audit line
only; the surface never says a first attempt failed (`../../output-formatting/corrections.md`,
Scoped reads).

1. Decide whether to re-call. If `get_project_context` was already run
   earlier in this conversation and its result is still visible in context,
   you may reuse it. If you are not certain — including after context
   compaction, summary, or a long gap — call it again. Redundant calls are
   cheap; proceeding on stale or absent context is harmful.
2. With the result in hand, compare the project ID to
   `brain-config.md::project_id`. If they differ, surface a one-line
   warning and continue with the connected project.
3. **Bind vocabulary from live context only (— no bleed).** Extract
   project name, the saved views (the default identified from
   `get_project_context`'s Views list), tracked events, available models, and
   top-level channels — all from the **live** response, never from a literal
   or a prior project's value. For the **default view's** conversion event,
   model, lookback, and revenue group, read **`list_project_views`**
   (authoritative); do **NOT** narrate `get_project_context`'s "Default View
   Settings" summary (it can echo the first view's config). Name only what the live
   context returns for THIS project.
4. **Flag suspected summary channels: one fixed test, two parts, always run
   (FLAG, never auto-exclude).** A summary channel re-counts others
   (a manual rollup), so an undeclared one double-counts in every leaf-walking
   skill. From the filter tree, `Type: manual` marks a candidate only (it
   includes benign \$0-spend organic and referral buckets). Where a dashboard
   report is visible, run both parts on its **top-level rows**, every time,
   in this order; the briefing, the weekly pacing review and every scheduled
   run use this same test, so they agree on the same data:
   - **(a) Spend equality, a match of served figures.** Only rows with spend
     above \$0.00 take part (two \$0.00 rows are never a match: Direct Traffic
     and Unknown Source both at \$0.00 are not flagged). A row is flagged when
     its served spend equals another such row's served spend, or equals the
     served Total's spend **only when another top-level row also has spend
     above \$0.00** (then the top-level spends add up to more than the Total;
     with one paid channel, its spend equals the Total and is not a summary).
     Two rows that match each other are a pair: the one the filter tree
     marks `Type: manual` is the suspect; with neither or both marked, both
     are named as a pair ("one of these may re-count the other"). No
     calculation: it runs on every surface.
   - **(b) The revenue gap, by the code tool, in whole cents.** The top-level
     rows' served revenues summed against the served Total's revenue. Not
     above it: nothing more. Above it, by the excess: flag the single row
     whose revenue equals the excess (two such rows are a pair, as in (a));
     else the one row that, added to the rows (a) flagged, accounts for it;
     else say "the channels add up to more
     than the total by <the excess, the brain's calculation>, and I can't
     tell which of <the rows whose revenue is not above the excess> re-counts
     the others", naming those rows. **On a local surface (b) is not run**,
     and one line says so: "The revenue check for summary channels needs a
     calculation, so it was not run here."
   Every flagged row is listed as a **suspected summary channel** with its
   test named ("its spend matches Google Ads exactly"; "its revenue is the
   amount the channels exceed the total by"), left out of every sum and
   verdict, and its declaration offered through the settings (summary
   channels; the setup's `manual_rollup_channels`) (a declared
   one is the customer's, listed as theirs, not suspected). The assumption
   line counts them ("1 line looks like a summary channel that re-counts
   others: Paid Traffic"), and the audit line shows the arithmetic ("summary
   test: (a) Paid Traffic \$12,000.00 = the Total, with other paid rows; (b)
   \$66,900.00 - \$48,000.00 = \$18,900.00 = Paid Traffic's revenue, the brain's
   calculation"). The MCP exposes no
   definitive rollup flag, so this is a **suggestion for declaration, not a
   verdict**; never "rollup" on the surface.

4b. **Load the customer's own rules.** When the local setup file has
   a **Your business** section, read its standing instructions, judging rules
   and order sub-types before the first report read and obey them all session
   (the ask-then-write rule in `../../always-on.md`; `../../basis-selection.md` step 0). A saved basis or
   standing instruction outranks the brain's own pick. Goals and the seasonal
   plan shape the briefing's framing; dated changes from the plan ledger feed
   the recent-change check.

5. Return a short summary suitable for downstream skills to consume — no
   recommendations, no analysis (the rollup flag in step 4 is a declaration
   prompt, not analysis). The result is now in conversation context for any
   downstream skill that consults this protocol.

## First-run arc (first contact)

When the first-contact gate fires (the first-contact gate in `../../always-on.md`) — a session's first
message, whatever it says, or the first turn after a re-authentication — run
this arc before answering.

**The surface.** Decided once, from what the session can do, never
asked: **Claude Code or Cowork** when the session has file tools on a working
folder (Read, Write, Glob, Bash); **Claude chat** otherwise (the code sandbox,
with files handed to the customer through the chat). The surface picks the
connection steps (A1), the state backend (`../../state.md`), the calculation
probe order (A3b) and where files land. Name it in the first read's audit
line ("surface: chat"), with the brain's own files beside it, word for word
as this line gives them: "surface: chat; brain files: 13 shared documents at the plugin root".

**Cloud or local (the no-math rule and the ask-then-write rule in `../../always-on.md`; no
on-device language).** Decided in the same way, from what the session already
shows (its environment, its working folder, its tools), never by running a
command. **The cloud container:** Claude chat, Cowork in the cloud, a
scheduled run, a Claude Code web session (a Linux container the session's
environment names, such as a home folder under `/home/`, with no folder of
the customer's own computer). **A local surface:** Claude Code on the
customer's computer and Cowork with a connected folder (a working folder on a
Mac or Windows path). When unsure, it is local. Off the cloud container the
brain calls no interpreter and runs no script, ever: no probe (A3b), no
calculation, no renderer. Reads and prose work as normal; every derived
figure (a share, a sum, a date, a change, an against-target result) is
written "not calculated", never done in your head; and the audit line carries
"calculator: none (local surface)" ("surface: Claude Code (local); calculator:
none (local surface)"). A page or file request (a dashboard, a board page, a
recap or report file, a hand-off list, the export) gets one line: "Pages and
files are built in Claude chat; ask there and I will build it from the same
reads." What the brain does write into a local folder (the plan or the
settings block, as text) takes the gate, as every write does
(`../../settings.md`).

**Where the gate applies (the first-contact gate in `../../always-on.md`).** In Claude Code and
Cowork, on **any first message** in a **brain folder**: a folder holding brain
state (`brains/<brain>/brain-config.local.md` or `plan.local.md`) or the brain's
own files (`brains/`), never one holding the maintainer marker. In
Claude chat, and in a Code or Cowork folder that is not a brain folder, when
the message is about marketing or Attribution data, or names the brain.
Otherwise stay silent: answer as you would without the brain.

**Any first message fires the gate** where it applies: "hi", a
question, "go", "Attribution brain, get started", a command. The customer never needs a magic phrase. Call
`get_project_context`; with no connection, go to A1 (which also offers the
Quickstart tour). The reply before the yes is, in order: A2's
connection line, A3's access line, the settings line, the New-here line when
it applies, the help line ("Need
help? Ask me 'what can you do'."), and, last, A2's identity question
with the briefing statement folded into it (answering their question inside
the briefing, when they asked one; when they asked what the brain can do,
that the list follows, A8); it names no view, method, plan, or
report, and no analysis skill is read before the yes (a question-matching
skill read first steers the method and spends the call
budget). A first message clearly unrelated to marketing gets the same reply
plus one line: "If you meant something else, say so and I'll help with that
instead, with no briefing." If they do, help and skip the briefing; their
first marketing question later in the session gets it. This is the Layer-2
content the gate guarantees is *attempted*; the four verbs (identity →
entitlement → data-health → vertical) and the pre-yes reply are named in the
gate itself, so the floor survives even when this skill is not selected.

**The opening phrase.** The guides give one phrase for a customer
with nothing specific to ask: **"Attribution brain, get started"**. It names
the brain, so another plugin's "get started" never claims it, and in Claude
chat it fires the gate (a message that names the brain). Its natural
variants count the same: "start the Attribution brain", "open my Attribution
brain". A plain "hi" or "go" still starts the arc wherever the gate applies;
the phrase is a convenience, never a requirement.

**One confirmation, then the briefing.** The arc asks the person exactly
one thing, the identity confirm. Everything else the brain decides and states: access in one line, the vertical inferred, the health check run as
the first read of the briefing's study. No menus, no business-type question,
no basis questions.

Run the beats **in order**, and **do not read any report before A2 is
confirmed**: A2 identity confirm (wait for the answer) → A3 entitlement
(`whoami`; may run alongside the A2 question) → A4 data-health (only after the
yes) → A5 vertical → A5b standing plan (only when a plan ledger exists) →
engage the question: **read and run `../briefing/SKILL.md`** (a specific first
question is answered inside it; a later session gets its delta briefing). A4's
`get_dashboard_report` probe is a data read and must not fire on an
unconfirmed account — reading data from the wrong project is the failure this
arc exists to prevent; the same holds for A5b's ledger read and its spend
checks.

Read `../orientation/references/empty-state.md` (A1. Empty state (no connection)) when Attribution's tools are not connected in this session.

Read `../orientation/references/connection-lost.md` (A1b. A connection lost mid-session) when a report call fails because the connection was lost mid-session, or comes back saying the access token expired.

### A2. Identity confirm

**The reply before the yes is the first-contact gate's** (`../../always-on.md`, The reply before the yes): its lines, their order and their words. Its first and last lines, kept here as printed text:

> "Connected to **[project name] (project [id])**, signed in as [login]."
>
> ...
>
> "Is **[project name] (project [id])** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch."

What follows here adds only what the first-contact gate (`../../always-on.md`) does not say.

**Your settings at session start** (`../../settings.md`, sections 4 and 5; `../../state.md`, The Project backend)
are the first-contact gate's (`../../always-on.md`, State from the Project and A settings block): the settings
lines in their words, the mismatch line in place of the connection line, and the state's source in the first
read's audit line.

Read `../orientation/references/several-accounts.md` (Several accounts) when the customer mentions more than one account, or the connection changes account mid-session.

Read `../orientation/references/two-connections.md` (Two connections open) when in Claude Code the account's connector and the plugin's own Attribution server are both live.

**The saved account is the first-contact gate's** (`../../always-on.md`, The saved account): how it is read, and when the identity line is the saved-account statement, kept here as printed text:

> "Connected to **[project name] (project [id])**, the account saved in your
> setup."

**Where the statement goes and what a mismatch says** are the first-contact gate's (`../../always-on.md`, The
saved account), and so are **the read-only Monday session** and **a scheduled run**: its binding, its settings
clause (`../../settings.md`, section 3), its statement and its stop line (`../../always-on.md`, A scheduled run).

Read `../orientation/references/scheduled-runs.md` (A scheduled run is read-only; the offer and the set-up) when the first message is one of the brain's scheduled prompts, or the customer asks for the Monday summary, a morning check or a scheduled task.

Read `../orientation/references/earlier-sessions.md` (Earlier sessions) when the customer asks about an earlier session.

**Every line before the briefing's label is a fixed line**, said in its fixed words (`../../always-on.md`, Fixed
lines).

Read `../orientation/references/bare-event.md` (A bare event in a saved measure) when a settings doc, an attached block or a task clause read at session start holds a purpose line judged on a bare event.

**When each opening line is sent, and the working line's words,** are the first-contact gate's (`../../always-on.md`,
When the opening's lines are sent).

Read `../orientation/references/project-switch.md` (The project switch) when the customer says no to the identity question, or asks to switch accounts.

Read `../orientation/references/write-permission.md` (Why does the screen say write?) when the customer asks why the Authorize Claude screen shows a write permission.

Read `../orientation/references/sign-out.md` (Sign the folder's own connection out too) when a reconnect or a sign-out is needed in Claude Code.

Read `../orientation/references/recovery.md` (Recovery is re-authentication only) when the customer says no, or asks you to switch to another account by its name.

### A3. Entitlement statement

**One line unless something is blocked.** When every analysis is runnable, say
so in one line with the brain version, in the first-contact gate's words (`../../always-on.md`, The reply before the yes) and move on: no capability
list. Only a restricted connection gets the detail below.

Call `whoami` and state which of the brain's analyses this connection can run,
by aggregating the `required_tools` frontmatter across the installed skills
against the connection's callable tool list (whoami's `mcp_tools` claim plus the
exposed list — the exposed list is authoritative). State the result in **plain
language** customer-facing — "this connection's access level," never a preset
name, `mcp_tools`, or `dashboard_only`; those field names stay in your
reasoning, not the reply (the register rule in `../../always-on.md`). The claim resolves to one of
four modes:

- **wildcard** (`["all"]`) — every analysis is runnable.
- **whitelist with presets** — enumerate runnable vs unavailable analyses by
  matching each skill's `required_tools` against the exposed list.
- **dashboard-only fallback** — only dashboard-based analyses run; cohort and
  paths analyses are unavailable.
- **deny-all** — nothing runs. State that plainly and give the escalation
  message; never print an empty or confusing enumeration.

**Name the brain version** in the same statement: read the `VERSION` file at
the folder root (the release package writes it: version, commit, build time in UTC), or
in the plugin, `VERSION` in this skill's folder, and
say "brain version <version> (<commit>)"; with no `VERSION` file, say this is a
development copy of the brain. A session can then always say which brain it is.

For any analysis whose required tool is missing, name it unavailable and give
the escalation **before** the marketer invests in binding — e.g. "your
Attribution admin needs to widen this connection's access to include cohort
reporting" (name the missing capability). A widened claim takes effect on the
next re-authentication.

**A stale page preview (the ask-then-write rule in `../../always-on.md`; folder only).** After the identity
yes (or the saved-account statement), look for `exports/.preview/*.json` with
the Glob tool, that exact pattern. A file there is a page preview an earlier
session never finished: end the first reply with one line offering to discard
it ("There's an unfinished page preview from an earlier session in
exports/.preview; want me to discard it?"), and on a yes run the renderer's
discard mode (`../../visual-exports.md`). The read-only Monday session
mentions it and acts on nothing.

Read `../orientation/references/calculation-probe.md` (A3b. Calculation runtime probe) when the session's first calculation is due, or the surface is local and nothing can be calculated.

### The session's as-of date

**One session, one as-of date.** When the session's first report read runs
(A4's, or the first read of whatever the customer asked for), record its
as-of date: today's date from `get_project_context`, in the project's
timezone, never the system clock. Every later read, window, page, file name
and task prompt in the session uses that date, and a page says "as of
<date>" from that record. A chat that runs past midnight keeps its date (otherwise a
briefing and a dashboard a day apart in the same chat read windows a day apart
and disagree on a channel's revenue). A new session gets a new date.
When the customer asks for fresher figures later in the same chat, say in one
line that this session reads as of its date, and offer a new chat for today's.
The audit line of each read carries its dates as always; the record itself is
never narrated.

### A4. Data-health check

**Only after A2's identity confirmation (never before)**, and before the first
analysis, measure and disclose tracking health, in marketer language.
This is the first read of the briefing's study (`../briefing/SKILL.md`), not a turn
of its own; its findings land in the briefing's data and meaning sections, and
fixing tracking leads its action box whenever the share is above the line:

- **Unknown-Source share of the primary conversion event.** Read per-source
  Conversions and the Total from a `get_dashboard_report` keyed to the primary
  event on the default view, and **compute the share with the code-execution
  tool** (inputs and method shown — never by hand). Present it in the
  customer-facing provenance form, not internal vocabulary:
  > "About 74% of your conversions currently have no channel attached — I
  > calculated that from the raw counts; it's not a figure Attribution reports
  > directly."
  Compare it to `unknown_source_alert_share` (from config; a loud-marked
  default if unset — say so). **The generic value is 25% in both brains**: while the setting still carries its generic default, call it "25%,
  a generic starting value", never any other figure. If it is high, set expectations plainly:
  "channel analyses will be thin until tracking improves."
- **Look-forward view existence.** Check whether a look-forward (Marketer Spend)
  view exists — the cohort / payback family requires one. If none does, give the
  remedy a non-admin can follow: "ask whoever manages your Attribution account
  to create a look-forward (Marketer Spend) view cloned from [best candidate
  view]'s settings, with the Date range scope (the default; Lifetime only if
  renewals and reorders are a large share of revenue)." Before explaining any
  forward-view result or anomaly, read `../../look-forward-attribution.md` — on a
  forward view a stored `lookback_window` is inert (the parameter-pool rule),
  forward accrual has no time cap, and forward reach depends on the view's
  look-forward scope: the next touch and the view's traffic/cutoff rule under
  Date range, none under Lifetime; never a forward time window (the no-semantics rule in `../../always-on.md`).
- **Near-duplicate events.** From `get_project_context`'s event list, flag
  near-duplicate conversion events (a base event vs an ARR-variant twin, say) so
  the wrong one is not bound silently (this feeds the A6 ask-then-write binding).

Keep the internal labeling ("brain-derived, not server-provided," the raw
division string) in logs and your maintainer notes, outside the shipped folder,
never in customer-facing output.

### A5. Vertical confirm (inferred, stated, correctable)

**Infer the vertical from the data shape; do not ask.** Read the event list and
the views from `get_project_context` (no report needed): deals, demos, pipeline
stages, or won deals and no online orders → a **B2B sales pipeline**; orders or
purchases carrying revenue and no deal pipeline → **Ecommerce (DTC)**. State it
once, as the first assumption in the briefing's section 2, with its reason
("You run a B2B sales pipeline. Your data tracks demos, deals, pipeline stages
and won deals, and no online orders.") and record it for the session; the
person corrects it by saying so. The ecommerce reason is said **in store
terms** - orders, products, checkout - and never by what the business lacks:
"You run an online store. Your data tracks orders and the revenue from your
products at checkout." Never "no sales pipeline", "no deals" or any other
sales-team word on an ecommerce surface.

**Ask only when the data can't settle it** (both shapes present, or neither),
once, and record the answer:

> "Which best describes your business? Ecommerce (DTC), meaning you sell
> products directly to consumers, or a B2B sales pipeline, meaning you close
> deals through a sales team? I'll set this once for the session."

Read `../orientation/references/standing-plan.md` (A5b. Standing plan) when a plan ledger exists for the confirmed account.

Read `../orientation/references/plan-item-reread.md` (A5c. Re-reading a plan item) when the customer asks to re-read a plan item, or says yes to a due re-read.

### A5d. The objective question

After the identity yes (or the saved-account statement), once per session,
before the study and before any skill file is read for it, one question and
nothing else in the reply (on a saved account, after the lines the first-contact gate puts before it, `../../always-on.md`, The objective question):

> The objective question, in the first-contact gate's words (`../../always-on.md`, The objective question).

- **Skipped** when the Project's settings doc (A2) already holds an objective
  block of the customer's: the opening working line follows the yes directly,
  and beat 1 opens its objective block with "Your objective from this
  Project", numbered like every item, each confirmable.
- **Skipped, too, when a plan is on file** (saved, or a plan file the
  customer attached) whose setup names the customer's goal or return target:
  that session is a check-in, not a first session. After the yes, the
  standing-plan check (A5b) and the one-beat update follow (a returning
  customer, `../briefing/SKILL.md`); the objective question is not asked.
- **Never asked** by a scheduled run, the Monday summary, or after a "what can
  you do" first message (the capability list stands in place of the briefing,
  A8; the question comes when they then ask for the briefing).
- **The roads** (`../briefing/SKILL.md`, The objective): an objective stated in any
  words takes the **stated road**; "propose one", "you tell me", "go", or no
  objective at all takes the **proposal road**. **The two exits:** "I don't know" takes the proposal road; a statement that fits
  nothing in the objective block ("just make it work") takes the proposal road
  too, and beat 1 quotes it back as the customer's words ("You said: "just
  make it work". I can't set that as a number, so here is the objective I'd
  set from your data.").
- After the answer, the opening working line, then the study (`../briefing/SKILL.md`,
  Protocol step 2). The answer is never asked about again in the same session.
- **The B2B brain** asks the same question; the stated
  road maps onto its own items (goal, payback target, cost-per-opportunity
  target), the rest said in prose only, and there is no proposal from data:
  "propose one" gets its generic values, named as generic, in beat 1's
  assumptions.

Read `../orientation/references/remember-setup.md` (A6. Offer to remember your setup) when the project is unbound and the first analysis is done, or the customer asks the brain to remember the setup.

Read `../orientation/references/events-named.md` (A6b. Events the customer names) when the customer names an event or an order type for a read.

Read `../orientation/references/settings-said.md` (A7. Settings said in conversation) when the customer states a setting in conversation.

Read `../orientation/references/what-can-you-do.md` (A8. What can you do) when the customer asks what the brain can do, or for help.

## Critical: no math, no estimation

**Computed before printed.** Any percentage, share or sum goes
through the code tool in the same turn, before it appears on the surface;
with no code tool it never appears ("not calculated"). Never print a figure
and then retract it: a retraction line is not a fix, the number must not
appear.

Per `../../no-math-discipline.md`, the bootstrap reports only what
`get_project_context` returns — it does not compute counts, totals, or shares
across views or events by hand. The one derived figure in this skill is the
first-run arc's A4 **Unknown-Source share**, and it is **computed by the
code-execution tool** (permitted source 2) with the inputs and method shown —
never by mental arithmetic — and presented in the customer-facing provenance
form (A4), labeled the brain's calculation. No other number is ever hand-computed.

## Output format

Per `../../output-formatting.md`. The header names the project and default
view. The body is a compact list: views, the default view's event and model,
top-level channels. This skill emits no numeric metrics.

## Closing

End with one specific next step keyed to the user's actual question. After a
first contact the next step is the briefing itself (read and run
`../briefing/SKILL.md`), not a menu of analyses. The one exception is the
customer's own "what can you do" (A8), answered from the capability map.

## Example trigger phrases

- "What project am I looking at?"
- "Set me up — what views do we have?"
- "Walk me through what's connected."
- "What attribution models are available?"
- "What can you do?"

<!-- TODO: once Claude keeps a connector's sign-in after a reconnect inside the same chat, drop the line that tells the customer to start a new chat when continue fails. -->
