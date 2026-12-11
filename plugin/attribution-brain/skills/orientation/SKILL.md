---
name: orientation
description: First stop on a session's first message - "Attribution brain, get started," "Attribution, get started," "start the Attribution brain," "open my Attribution brain," "hi," "go," "what can you do," "help," "what else can I ask," "what do you do," "remember my setup" - or its first question about this project's marketing, spend or channels; later, re-reads a saved plan item on request ("re-read the Meta test"). Confirms the account, then hands off. Do not use for any other later question; its analysis skill answers it.
metadata:
  brain: "shared"
  version: "1.3.0"
  required_tools: "get_project_context, list_project_views, whoami, get_dashboard_report"
---

# Orientation

> **Step 0, the always-on rules.** If the `## ALWAYS-ON disciplines`
> block is not in your context, read `../../always-on.md` now, whole, before anything else (with the Read tool where the session has one: a shell read there is cut short): the one copy at the plugin's root, two folders up from this skill's folder.

> **Scope reading (forward views only):** read `look_forward_scope` from
> `list_project_views` for the view this skill binds, only when that view's
> attribution type is forward, and handle its value as
> `../../look-forward-attribution.md`, section "Scope reading", says.


## What this skill does

Bootstraps a session from the Attribution MCP (project, views and the default
view, events, models, the filter tree's top) for downstream skills, every name
from the live context for THIS project (Protocol step 3).

## When to trigger

- Re-read a saved plan item ("re-read the Meta narrow campaign") - A5c.
- "What can you do," "help," "what else can I ask," "what do you do" - A8.
- The project landscape: "what project am I on," "what's connected."
- A DTC skill consults this protocol before `get_dashboard_report` (a
  *reference*).

Do NOT trigger for config questions about the brain (`brain-config.md`).

## Required tools

- `get_project_context` — project, Views list (default identified), events,
  models, filter tree.
- `list_project_views` — the **authoritative** per-view config (event, model,
  lookback, revenue group, date range). `get_project_context`'s **"Default
  View Settings" summary is UNRELIABLE**: bind the default view from here.
- `whoami` — the **first-run arc entitlement statement (A3)** only.
- `get_dashboard_report` — the **first-run arc data-health probe (A4)** and
  the **standing-plan beat's (A5b)** checks; never an analytical binding call.

Not `list_event_names`: `get_project_context` already returns the events.

## Required configuration

Per `../../config-resolution.md`, reads `project_id` to confirm the connected
project; a mismatch is surfaced, never overridden. Placeholder or missing:
the brain is unbound (say so) and reads the connected project from
`get_project_context`. No placeholder is ever passed to a report.

## Protocol

**Scoped reads.** Scope by the row's kind in this session's filter tree,
never its name: a filter group takes `filter_group_ids`, a filter `filter_ids`.
A retry after a refused scope goes in the audit line only
(`../../output-formatting/corrections.md`, Scoped reads).

1. Reuse an earlier `get_project_context` result only if still visible in
   context; if not certain, call it again.
2. Compare the project ID to `brain-config.md::project_id`. If they differ,
   a one-line warning, then continue with the connected project.
3. **Bind vocabulary from live context only (— no bleed).** Project name,
   views (default from `get_project_context`'s Views list), events, models
   and top-level channels come from the **live** response, never a literal or
   a prior project's value. The **default view's** event, model, lookback and
   revenue group come from **`list_project_views`**; do **NOT** narrate the
   "Default View Settings" summary.
4. **Flag suspected summary channels: one fixed test, two parts, always run
   (FLAG, never auto-exclude: a suspect stays in every count and ranking).** An undeclared summary channel (a manual
   rollup) double-counts. `Type: manual` in the filter tree marks a candidate
   only (benign \$0-spend buckets carry it too). On a visible dashboard
   report's **top-level rows**, run both parts, in order, every time (the
   briefing, weekly pacing review and scheduled runs use this test):
   - **(a) Spend equality, a match of served figures.** Only rows with spend
     above \$0.00. A row is flagged when its served spend equals another such
     row's, or the served Total's **only when another top-level row also has
     spend above \$0.00**. Of a matching pair, the `Type: manual` one is the
     suspect; with neither or both marked, both are named ("one of these may
     re-count the other"). No calculation: every surface.
   - **(b) The revenue gap, by the code tool, in whole cents.** Top-level
     revenues summed against the Total's. Above it: flag the row whose
     revenue equals the excess (two are a pair); else the one row that, with
     (a)'s rows, accounts for it; else "the channels add up to more
     than the total by <the excess, calculated by code>, and I can't
     tell which of <the rows whose revenue is not above the excess> re-counts
     the others". **On a local surface (b) is not run**: "The revenue check
     for summary channels needs a calculation, so it was not run here."
   Each flagged row is a **suspected summary channel** with its test named
   ("its spend matches <channel> exactly"; "its revenue is the amount the
   channels exceed the total by"), left out of every sum and verdict, its
   declaration offered through the settings (summary channels;
   `manual_rollup_channels`). The assumption line counts them ("1 line looks
   like a summary channel that re-counts others: <channel>"); the audit line
   shows each test, (b) "calculated by code". A **suggestion for
   declaration, not a verdict**; never "rollup" on the surface.

4b. **Load the customer's own rules.** A local setup file's **Your business**
   section (standing instructions, judging rules, order sub-types) is read
   before the first report read and obeyed all session; it outranks the
   brain's own pick (`../../basis-selection.md` step 0).

5. Return a short summary for downstream skills: no recommendations, no
   analysis.

## First-run arc (first contact)

When the first-contact gate fires (`../../always-on.md`) — a session's first
message, or the first turn after a re-authentication — run this arc before
answering.

**The surface.** Decided once from what the session can do, never asked:
**Claude Code or Cowork** with file tools on a working folder; **Claude chat**
otherwise. It picks the connection steps (A1), the state backend
(`../../state.md`), the probe (A3b) and where files land. Named in the first
read's audit line, word for word as this line gives it: "surface: chat".

**Cloud or local (the no-math rule and the ask-then-write rule in `../../always-on.md`; no
on-device language).** Decided from what the session shows, never by a
command. **The cloud container:** Claude chat, Cowork in the cloud, a
scheduled run, a Claude Code web session (a Linux container, home under
`/home/`). **A local surface:** Claude Code on the customer's computer, Cowork
with a connected folder; when unsure, local. There: no interpreter, no script,
no probe; reads, prose and the renderer's tools work; every other derived
figure is "not calculated"; audit line "surface: Claude Code (local);
calculator: none (local surface)". A file request gets: "Files are built in
Claude chat; ask there and I will build it from the same reads." A page is no
file (`../../visual-exports.md`, A page). Local writes take the gate
(`../../settings.md`).

**Where the gate applies (the first-contact gate in `../../always-on.md`).** In Claude Code and
Cowork, on **any first message** in a **brain folder** (one holding
`brains/<brain>/brain-config.local.md`, `plan.local.md` or `brains/`, never
one holding the maintainer marker). In Claude chat, and in other folders,
when the message is about marketing or Attribution data, or names the brain.
Otherwise answer as you would without the brain.

**Any first message fires the gate** where it applies. Call
`get_project_context`; with no connection, A1. The reply before the yes, in
order: A2's connection line, A3's access line, the settings line, the
New-here line when it applies, the help line ("Need
help? Ask me 'what can you do'."), and last A2's identity question with the
briefing statement folded in (after "what can you do", that the list follows,
A8). It names no view, method, plan or report; no analysis skill is read
before the yes. A first message unrelated to marketing adds: "If you meant
something else, say so and I'll help with that instead, with no briefing."

**The opening phrase.** **"Attribution brain, get started"** ("start the
Attribution brain", "open my Attribution brain") fires the gate in Claude
chat; another plugin's "get started" never claims it.

**One confirmation, then the briefing.** The arc asks only the identity
confirm; everything else is decided and stated (no menus, no business-type or
basis questions). Run the beats **in order**, and **do not read any report
before A2 is confirmed**: A2 identity confirm (wait) → A3 entitlement
(`whoami`; may run alongside A2) → A4 data-health → A5 vertical → A5b
standing plan (only with a ledger) → **read and run `../briefing/SKILL.md`**
(a first question is answered inside it; later sessions get the delta
briefing).

Read `../orientation/references/empty-state.md` (A1. Empty state (no connection)) when Attribution's tools are not connected in this session.

Read `../orientation/references/connection-lost.md` (A1b. A connection lost mid-session) when a report call fails because the connection was lost mid-session, or comes back saying the access token expired.

### A2. Identity confirm

**The reply before the yes is the first-contact gate's** (`../../always-on.md`, The reply before the yes): its lines, their order and their words. Its first and last lines, kept here as printed text:

> "Connected to **[project name] (project [id])**, signed in as [login]."
>
> ...
>
> "Is **[project name] (project [id])** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch."

**Your settings at session start** (`../../settings.md`, sections 4 and 5; `../../state.md`, The Project backend)
are the first-contact gate's (`../../always-on.md`, State from the Project and A settings block): the settings
lines in their words, the mismatch line in place of the connection line, and the state's source in the first
read's audit line.

Read `../orientation/references/several-accounts.md` (Several accounts) when the customer mentions more than one account, or the connection changes account mid-session.

Read `../orientation/references/two-connections.md` (Two connections open) when in Claude Code the account's connector and the plugin's own Attribution server are both live.

**The saved account is the first-contact gate's** (`../../always-on.md`, First-contact gate): how it is read, and when the identity line is the saved-account statement, kept here as printed text:

> "Connected to **[project name] (project [id])**, the account saved in your
> setup."

**Where the statement goes and what a mismatch says** are the first-contact gate's (`../../always-on.md`,
First-contact gate), and so are **the read-only Monday session** and **a scheduled run**: its binding, its settings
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

**One line unless something is blocked**, with the brain version, in the
first-contact gate's words (`../../always-on.md`, The reply before the yes).
Call `whoami` and match each installed skill's `required_tools` against the
exposed tool list (authoritative over the `mcp_tools` claim). Say it in
**plain language** ("this connection's access level"), never a preset name,
`mcp_tools` or `dashboard_only`. Modes: **wildcard** (`["all"]`, all runs);
**whitelist with presets** (list runnable vs unavailable); **dashboard-only
fallback** (no cohort or paths); **deny-all** (say so plainly with the
escalation, never an empty list).

**Name the brain version**: `VERSION` at the folder root, or this skill's
folder in the plugin: "brain version <version> (<commit>)"; none: a
development copy. A missing tool's analysis is named unavailable with the
escalation up front ("your Attribution admin needs to widen this connection's
access to include cohort reporting"); a widened claim needs a
re-authentication.

Read `../orientation/references/calculation-probe.md` (A3b. Calculation runtime probe) when the session's first calculation is due, or the surface is local and nothing can be calculated.

### The session's as-of date

**One session, one as-of date.** At the first report read, record today from
`get_project_context` (project timezone, never the system clock). Every later
read, window, page, file name and task prompt uses it ("as of <date>"), past
midnight too. Asked for fresher figures, say so in one line and offer a new
chat. Never narrated.

### A4. Data-health check

**Only after A2's identity confirmation (never before)**: the first read of
the briefing's study (`../briefing/SKILL.md`), its findings in the briefing's
sections; fixing tracking leads the action box when above the line.

- **Unknown-Source share of the primary conversion event.** Per-source
  Conversions and the Total from a `get_dashboard_report` keyed to the primary
  event on the default view; **compute the share with the code-execution
  tool** (inputs and method shown). Present it in the provenance form:
  > "About <n>% of your conversions currently have no channel attached — I
  > calculated that from the raw counts; it's not a figure Attribution reports
  > directly."
  Compare it to `unknown_source_alert_share`. **The generic value is 25% in both brains**: while generic, call it "25%,
  a generic starting value", never any other figure. If high: "channel
  analyses will be thin until tracking improves."
- **Look-forward view existence.** With no look-forward (Marketer Spend)
  view (cohort / payback need one): "ask whoever manages your Attribution
  account to create a look-forward (Marketer Spend) view cloned from [best
  candidate view]'s settings, with the Date range scope (the default; Lifetime
  only if renewals and reorders are a large share of revenue)." Read
  `../../look-forward-attribution.md` before explaining any forward-view
  result (a stored `lookback_window` is inert there).
- **Near-duplicate events.** Flag them (a base event vs an ARR-variant twin)
  so the wrong one is not bound silently (A6).

### A5. Vertical confirm (inferred, stated, correctable)

**Infer the vertical from the data shape; do not ask.** From events and
views: deals, demos, pipeline stages or won deals and no online orders → a
**B2B sales pipeline**; orders with revenue and no pipeline → **Ecommerce
(DTC)**. State it once as the first assumption in the briefing's section 2
("You run a B2B sales pipeline. Your data tracks demos, deals, pipeline stages
and won deals, and no online orders."); corrected by saying so. Ecommerce is
said **in store terms**, never by what it lacks: "You run an online store.
Your data tracks orders and the revenue from your products at checkout."

**Ask only when the data can't settle it** (both shapes, or neither), once:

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

- **Skipped** when the Project's settings doc holds the customer's objective
  block: beat 1 opens it with "Your objective from this Project", each item
  numbered and confirmable.
- **Skipped, too, when a plan is on file** naming the customer's goal or
  return target: a check-in (A5b, then the one-beat update).
- **Never asked** by a scheduled run, the Monday summary, or after a "what can
  you do" first message (A8).
- **The roads** (`../briefing/SKILL.md`, The objective): an objective in any
  words, the **stated road**; "propose one", "you tell me", "go" or none, the
  **proposal road**. **The two exits:** "I don't know" and a statement that
  fits nothing ("just make it work") take the proposal road, the latter quoted
  back ("You said: "just make it work". I can't set that as a number, so here
  is the objective I'd set from your data.").
- Then the working line and the study (`../briefing/SKILL.md`, Protocol step
  2). Never asked again in the session.
- **The B2B brain** maps the stated road onto goal, payback and
  cost-per-opportunity targets; "propose one" gets the generic values.

Read `../orientation/references/remember-setup.md` (A6. Offer to remember your setup) when the project is unbound and the first analysis is done, or the customer asks the brain to remember the setup.

Read `../orientation/references/events-named.md` (A6b. Events the customer names) when the customer names an event or an order type for a read.

Read `../orientation/references/settings-said.md` (A7. Settings said in conversation) when the customer states a setting in conversation.

Read `../orientation/references/what-can-you-do.md` (A8. What can you do) when the customer asks what the brain can do, or for help.

## Critical: no math, no estimation

**Computed before printed.** A percentage, share or sum goes through the code
tool before it appears; with none it is "not calculated"; never printed and
retracted. The one derived figure here is A4's **Unknown-Source share**
(`../../no-math-discipline.md`), labeled "calculated by code".

## Output format

Per `../../output-formatting.md`: project and default view in the header;
views, the default view's event and model, top-level channels. No metrics.

## Closing

One next step keyed to the question; after a first contact, the briefing
(`../briefing/SKILL.md`), never a menu, except after "what can you do" (A8).

## Example trigger phrases

- "What project am I looking at?"
- "What attribution models are available?"
- "What can you do?"
