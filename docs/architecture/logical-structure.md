# Logical structure: how the brain works as a system

This page explains how the plugin's parts fit together at run time: what a brain
is, which tools the skills call, how a session starts, how the brain prescribes
and follows up, where state lives, and where the no-math rule is enforced. The
file layout itself is in [plugin structure](plugin-structure.md); the reasons
some rules are always-on are in [always-on rationale](always-on-rationale.md).

## What the library is

The library is a set of Markdown skills that compose the Attribution MCP into
media-buying analyses for marketers. The brain reads reports; what it and the
MCP never change is stated in `plugin/attribution-brain/always-on.md`. The
MCP's one write besides a project setting, `log_report_issue`, records a
diagnosed report failure in the server log. Most
marketers cannot turn the raw reports into a sound analysis themselves, so the
skills carry the method and the agent does the composing. The marketer asks a
plain question and never needs to understand attribution models or multi-touch
math.

A **brain** is a vertical's bundle: its own skills, a configuration template
that encodes the buyer's methodology, and that vertical's overrides to the
decision framework. Two brains ship:

- **DTC ecommerce** (`dtc-ecommerce`), whose north star is attributed profit.
- **B2B Enterprise SLG, closed-won half** (`b2b-enterprise-slg`), whose north
  star is closed-won payback and pipeline efficiency. Its skills read won deals
  and opportunities; stage-to-stage rates are declined
  (`plugin/attribution-brain/skills/cost-per-opportunity/SKILL.md`).

The second brain's job is to prove the pattern carries to a business of a
different shape, not just to add skills. Its objective differs from DTC's, and
its skills, gates and cadence follow from that. Long sales cycles (the template
default is 90 days) and single-digit monthly deal counts are why its skills
suppress per-channel verdicts on thin data. Some things stay the same across
brains: the MCP, the always-on rules, the config contract with its loud-marker
convention, and the eval pattern.

The library is a reference architecture, meant to be forked. The brains are
worked examples. What lasts is the config contract, the disciplines and the
eval pattern. Three groups are expected to fork it: marketers who install it
as it is, in-house teams who fork and tune it, and agencies or consultancies
who deploy it for clients. The docs and the first run therefore have to work
with no Attribution staff involved. The forking guide is
`docs/forking-a-brain.md`.

There is one hard limit: **no skill ever holds Attribution's opinion about what
a good target is.** Judgment stays on the buyer's side of the warranty
boundary. The boundary's text and where it is printed are set by the warranty
rule in `plugin/attribution-brain/always-on.md`. The always-on rules bind every
turn. A skill's analysis runs only when that skill is selected from its
description, so a request that says plainly what it wants (in the customer's
own words) is the surest way to get that analysis.

## The tool surface

`scripts/mcp-tool-surface.json` is the single list of tools a skill may name.
It holds only tools from the vendor's stable catalog. `scripts/lint-skills.ts`
fails a skill whose `metadata.required_tools` names a tool that is not on the
list, or one that its `allowed-tools` does not pre-approve. Two preview-catalog
tools (`get_timeframe_report`, `get_channel_performance_report`) are listed as
optional: no skill may require them, and the briefing uses one only when it
appears on the session's own tool list. The attribution models come back from
`get_project_context`; there is no separate models tool.

The table shows what each tool serves and which skills declare it in
`metadata.required_tools`. `get_project_context` is in every skill's list, and
`list_project_views` in every list except `handoff-list` and the two `pick-*`
references.

| Tool | Serves | Required by |
|---|---|---|
| `get_project_context` | One-call bootstrap: project, timezone, today's date, signed-in account, views, models, revenue groups, top of the filter tree | every skill |
| `list_project_views` | The whole parameter pool for every saved view (attribution type, lookback, look-forward scope, revenue group, ...) | all but three |
| `whoami` | The connection's access level | `orientation`, `break-even-payback-by-channel` |
| `list_event_names` | Tracked conversion events and their revenue flags | `pick-conversion-event` |
| `get_filter_tree_markdown` | Channel and campaign taxonomy, for picking filter ids | `keyword-leak-report`, `mmm-export` |
| `get_dashboard_report` | The single-period marketing P&L per channel and sub-filter, fractional multi-touch credit, with a server `## Summary` | all but `cohort-payback-review`, `new-vs-returning-split`, `journey-patterns` and the two `pick-*` references (`orientation` uses it for the data-health read) |
| `get_dashboard_comparison` | Server-side period over period: deltas, top gains and drops, sign flips | `weekly-pacing-review`, `keyword-leak-report`, `recap`, `dashboard` |
| `get_cohort_report` | Revenue accumulation by first-visit cohort, with server Break-Even age | `cohort-payback-review`, `break-even-payback-by-channel`, `dashboard` |
| `get_first_time_purchasers_report` | First-time vs repeat revenue, CAC (New), First-Time ROAS | `new-vs-returning-split`, `dashboard` |
| `get_paths_report` | Whole-journey conversion patterns (a live read, no polling) | `journey-patterns` |
| `get_filter_tree`, `log_report_issue`, `logout` | Full-depth taxonomy; a server log for a diagnosed report failure; sign-out | none (`log_report_issue` is used only through `plugin/attribution-brain/zero-result-protocol.md`) |

How each report is read (Summary first, served ratios never recomputed,
paths never mixed with dashboard figures, cohorts only on a look-forward view,
customer segments only through the first-time report) is set by the always-on
rules in `plugin/attribution-brain/always-on.md`, with the detail in the
skills and in `plugin/attribution-brain/look-forward-attribution.md`.

## How a brain composes shared skills and its own

Every skill declares `metadata.brain`: `shared`, `dtc-ecommerce` or
`b2b-enterprise-slg`. A brain's skill set is its own skills plus every shared
skill.

- **DTC:** `profit-leak-finder`, `budget-reallocation-grounded`,
  `winning-creative-amplifier`, `weekly-pacing-review`,
  `cohort-payback-review`, `new-vs-returning-split`.
- **B2B:** `break-even-payback-by-channel`, `cost-per-opportunity`,
  `closed-won-revenue-attribution`.
- **Shared:** `orientation`, `briefing`, `recap`, `dashboard`,
  `handoff-list`, `mmm-export`, `keyword-leak-report`, `journey-patterns`,
  `ai-referral-tracker`, `platform-vs-attributed-credit-check`, and the two
  reference skills `pick-attribution-model` and `pick-conversion-event`, which
  other skills consult while they run.

Orientation decides which brain applies by inferring the vertical from the
project's events and views, then stating it as an assumption the customer can
correct. It asks only when the data cannot settle it. A shared skill then
reads the config of the brain the session confirmed.

Each brain has two files under `plugin/attribution-brain/brains/`:

- **The config template** (for example
  `plugin/attribution-brain/brains/dtc-ecommerce/brain-config.md`) is
  forkable. Binding fields (project, view, event, model, and the
  look-forward view, named by its role so every payback skill shares one
  binding) are placeholders. Methodology fields (thresholds, horizons,
  targets) carry generic defaults, each with a loud marker.
- **The framework overrides** (for example
  `plugin/attribution-brain/brains/b2b-enterprise-slg/decision-framework.md`)
  hold only that brain's overrides to the shared framework, keyed by section
  id. It also maps each section to the config field that supplies its number.

`plugin/attribution-brain/config-resolution.md` sets the resolution rule. The
customer's local binding (`brain-config.local.md`) wins over the template. A
binding field still holding its placeholder stops a skill that reads it (the
analysis skills: profit-leak-finder, weekly-pacing-review, the payback skills
and the rest), because an unbound brain never passes a guessed view to a
report. Not every skill reads one. Orientation reads the connected project from
`get_project_context` and notes the fallback. The briefing runs an unbound
project, once the account is confirmed, on session-scoped choices it states as
assumptions, and offers at its close to remember the setup.
`keyword-leak-report` and the pages and lists built from the session's reads
(`dashboard`, `recap`, `handoff-list`) run on the session's basis. A
methodology field may fall back to its default, but the output then says it is
relying on a default.

**What is shared across brains, and how.** Methodology used by more than one
brain lives in one shared root document, and each brain ships a thin
skill file that binds its own config and framing; method prose is never copied
from one skill to another. Two examples:

- `plugin/attribution-brain/cohort-payback-discipline.md` is the reading core
  behind both DTC `cohort-payback-review` and B2B
  `break-even-payback-by-channel`. The B2B wrapper adds per-channel source
  scoping and deal framing.
- `plugin/attribution-brain/small-n-verdict-suppression.md` defines how a
  verdict degrades below a materiality floor. The floor itself stays a
  per-brain config field.

The other root documents work the same way for rules that cut across skills:
`no-math-discipline.md`, `output-formatting.md`, `basis-selection.md`,
`zero-result-protocol.md`, `look-forward-attribution.md`, `decision-framework.md`,
`config-resolution.md`, `state.md`, `settings.md`, `visual-exports.md` and
`capability-map.md`, all under `plugin/attribution-brain/`. Copying a method
into a second skill would leave two versions free to drift. Moving an
analysis into a shared skill would force one file to carry two verticals'
config and framing.

## First contact and the hand-off

The first-contact gate in `plugin/attribution-brain/always-on.md` sets when
the brain speaks and what its first reply carries. The first-run arc in
`plugin/attribution-brain/skills/orientation/SKILL.md` carries it out.
Neither is restated here. In outline:

1. **Any first message** starts the arc where the gate applies; the customer
   needs no magic phrase. Orientation calls `get_project_context`, reads the
   saved state and decides the surface.
2. **The reply before the yes** names the account with its id, says what this
   connection can run, and ends on the identity question, which carries the
   briefing statement (its lines and their order are the gate's; orientation
   A2 and A3). No report is read and no analysis skill is opened before the
   yes. Where a saved setup matches the live id the question becomes a
   statement; a scheduled run with nothing saved binds to the id in its
   prompt.
3. **After the yes** come the objective question (orientation A5d, with its
   skips), the data-health read (A4), the vertical (A5) and, when a plan
   exists, the standing-plan check (A5b). The order of A4, A5 and A5b has one home, orientation's arc (#57): the
   briefing's preconditions point at it.
4. **The hand-off.** Orientation hands off to the briefing, with the
   customer's question answered inside it. A "what can you do" first message
   gets the capability list from `plugin/attribution-brain/capability-map.md`
   instead. After that, each question goes to the skill whose description it
   matches.

With no connection, orientation runs its empty-state path: the connection
steps for the surface in use and the trial link. In this source repository the
gitignored maintainer marker at the folder root turns the gate off for
maintainer work.

## The prescriptive layer

The brain does more than report: it prescribes, from a written framework the
buyer can read and replace. Four principles hold for every prescription:

- **Prescriptions never relax the rails.** No-math, honest basis, small-N
  suppression, the zero-result protocol and the warranty apply to a
  prescription exactly as they apply to a report.
- **Authority, not vibes.** Every prescription cites the framework rule that
  licenses it, in plain words on the surface and by section id in the audit
  line. Anything no cited rule supports is labeled judgment. The citation is
  required by the register rule in `plugin/attribution-brain/always-on.md`,
  so it binds every turn; `plugin/attribution-brain/output-formatting.md`
  carries its surface form, and tests guard it.
- **Auditable figures.** Every figure follows the per-figure auditability rule
  in `plugin/attribution-brain/output-formatting.md`.
- **An unearned verdict becomes the experiment that would settle it.** It is
  never a bare hedge, a cut or a scale.

The framework is `plugin/attribution-brain/decision-framework.md`. It defines
the section ids (the escalation ladder, testing, the step cap, reversibility,
the decision-rule grammar, the floor, maturity) and the protocol for judging a
test once it is due. The numbers the rules use live in each brain's
config template, so they have one home and are disclosed as defaults the
same way as everything else. A company can swap in its own framework: the
framework-selection field points at it, and `npm run validate-framework`
(`scripts/validate-framework.ts`) checks the structure a replacement must keep.

**Plan-bearing action boxes.** Every skill-labeled analysis ends with an
action box. In the verdict-bearing skills (`profit-leak-finder`,
`budget-reallocation-grounded`, `cohort-payback-review`,
`break-even-payback-by-channel`), and in the briefing and
`keyword-leak-report`, the box is a plan: each bullet follows the
decision-rule grammar (action, trigger, duration, the metric that judges it,
and what reverses it), and each bullet that is not certain carries a Plan line
with its dated re-check. The box's shape is in
`plugin/attribution-brain/output-formatting.md`. `weekly-pacing-review`
carries an ordinary action box, not a plan: a seven-day comparison has no
floor or verdict gate, so one week's movement is not grounds for a
prescription.

## The advisory loop

The advisory loop gives the brain a memory of its own advice. A prescription
becomes a plan entry. The entry comes due, and it is judged against the rule
written down when it was made.

- **The plan ledger.** Its format is the "Plan and test ledger" section of
  `plugin/attribution-brain/config-resolution.md`: a standing plan, tests with
  ids, recorded changes and dated watches. Every entry records its baseline
  (figure, link, window, basis) and its threshold at the time it is written.
  Nothing enters or changes the ledger without the write gate's yes.
- **Session-open reconciliation.** When a ledger exists, orientation's
  standing-plan beat runs after the vertical is confirmed and before the
  question. It checks execution with one scoped weekly read per active test
  whose spend is visible. It treats three mismatches as advice of their own:
  a test that was never executed, a confirmed pause whose spend continues,
  and a test broken mid-window. It judges due entries by the protocol in
  `plugin/attribution-brain/decision-framework.md`: confirm execution,
  re-run the named report on the recorded basis, compare against the recorded
  rule, and propose the status change at the gate. Judging a test never
  re-argues the case or moves the goalposts. A rule that turns out wrong opens
  a new framework conversation instead.
- **The recap** (`plugin/attribution-brain/skills/recap/SKILL.md`) turns the
  session's analyses and the ledger into the write-up a marketer sends their
  boss. It restates and never re-analyzes. It reads the ledger and never
  writes it.
- **Open corrections.** When a later read contradicts the reason an entry was
  set, every later recap, page and check-in carries that until the customer
  resolves it (the open-corrections rule in
  `plugin/attribution-brain/always-on.md`).

## Chaining between skills

One skill does not invoke another. A chain is an offer, and the next skill
re-reads what it needs with its own call.

- `profit-leak-finder` offers its cut candidates to
  `budget-reallocation-grounded`. Both run in the same brain on the same
  dashboard basis. The hand-off passes leaf names only, and reallocation
  re-reads them, never taking a figure from the hand-off.
- Losers in the payback skills go to a pause or holdout test in the plan,
  never to a reallocation. DTC cohort payback is not split by channel, so it
  has no channel candidates. The only reallocation skill runs on the DTC
  dashboard basis and would misread recent spend on a long B2B cycle. Both
  payback skills say in one line when there is no eligible loser. There is no
  B2B reallocation skill.
- **Compositions** build on the session's reads instead of chaining. The
  briefing applies other skills' protocols, but the skills it composes print
  no labels or action boxes of their own. `recap`, `dashboard` and
  `handoff-list` build from what the session already read, plus the few reads
  a page needs. An analysis whose list runs long offers a hand-off list.

## State: the Claude Project, read and saved

`plugin/attribution-brain/state.md` is the one interface for everything kept
between sessions. Skills call read and write through it and never pick a path
themselves. The interface has four backends; one is chosen per session and
named in the audit line:

- **The Claude Project**, when the session has the harness's `Projects` tool.
- **A working folder** (Claude Code, Cowork with a folder), using the files
  under `brains/<brain>/` there.
- **A vendor store**, behind a flag that stays off.
- **None**, when the session has none of these: Claude chat outside a
  Project, or a chat inside one whose session lacks the Projects tool. Which
  backend runs depends on the tools the session has, not on where the chat
  sits. With none, the brain is read-only and hands the plan over as a file to
  keep.

With the Projects tool, each account has **two docs** in the Project,
`<account-slug>/settings.md` (the settings block and the objective) and
`<account-slug>/plan.md` (the plan, in flight and decided). They are read at
session start, before the first reply, and written only on a yes to the exact
preview, with a fresh preview and a new yes when a doc changed since; the read
and write protocol is "The Project backend" in `plugin/attribution-brain/state.md`.

The Projects tool methods the brain may name are listed in
`scripts/project-tool-surface.json`, with the ones it never calls, and the
skill lint fails on any method not listed there. `eval/helpers/project-backend.ts`
stubs the tool for tests.

`plugin/attribution-brain/settings.md` covers settings the customer states in
conversation. It holds the settable items, the fixed read-back block, the
settings clause in a scheduled task's prompt, the Project route, and the rule
of one account at a time. Settings travel this way (read-back block, task
prompt, Project doc) because a chat without the Projects tool has nowhere to
store them, and a scheduled run could otherwise never know them. Nothing is called
saved unless an approved write landed. The brain never uses Claude's own
memory for the customer's context. These limits are the ask-then-write rule
in `plugin/attribution-brain/always-on.md`; how a stated setting is confirmed
and used is orientation's A7, which runs this file.

## A scheduled run against a chat

The scheduled prompts are the morning check, the weekly briefing and its
short form, the Monday summary. Where the session has a scheduling tool, the
brain creates a task on the customer's yes; otherwise it gives the app's steps.
Both, and what each prompt runs (the morning check's sections, the weekly
briefing's one-beat update, the Monday summary's shape), are in
`plugin/attribution-brain/skills/weekly-pacing-review/SKILL.md`, whose set-up
steps also list the existing tasks before proposing one and say which Project a
task reads. A page or list a run's prompt asks for is handed over as the output
skill's chat step hands it over. A run differs
from a chat in three ways, each set by the first-contact and ask-then-write
rules in `plugin/attribution-brain/always-on.md`:

- **Its prompt carries the binding and the settings**, so it can run with no
  one there to confirm the account.
- **It is read-only but for one unattended write,** the one `plugin/attribution-brain/state.md`
  names. The app does not block unattended writes, so that rule is the only
  guard; `eval/helpers/project-backend.ts` carries its reference
  implementation for tests.
- **It skips the conversation** and ends on one sentence written to be the
  app's notification line.

## The briefing's design principles

The briefing (`plugin/attribution-brain/skills/briefing/SKILL.md`) is the
default first deliverable, for a marketer who does not speak attribution. Its
design, as the skill states it:

- **It speaks as a marketer about the business**, never as an analyst
  explaining attribution machinery; the machinery lives in the audit lines.
- **It decides what the data can settle**, and states each choice as a
  numbered, correctable assumption with a one-line reason. It never asks a
  question it can answer itself, or asks the customer to pick a view, window,
  model or event (`plugin/attribution-brain/basis-selection.md`, which picks
  the lens).
- **Plain words change the surface, never the record:** every figure keeps
  its link and every basis its audit line.
- **It measures its advice and never promises the result**
  (`plugin/attribution-brain/output-formatting.md`): a recommendation that is
  not certain carries the test that will judge it and the date.

A first session comes in two beats. Beat one covers what was studied, the
assumptions and what the data says, then pauses for corrections. Beat two
covers what it means, what to do and how, with the reply applied, so the
customer's knowledge shapes the plan before it is written. A returning
customer (a saved account, or a plan on file) gets a one-beat update.

## Where the no-math rule is enforced

The no-math rule keeps the model from inventing, estimating or miscalculating
a number. It does not forbid derived metrics. It is enforced at four levels:

- **The always-on rule** in `plugin/attribution-brain/always-on.md` binds
  every turn, whether or not a skill is selected. The rule against
  recomputing a served ratio and the rule to lead with the server's Summary
  apply it at the tool boundary. In Claude Code or Cowork, in a folder holding
  brain state, the session-start hook
  (`plugin/attribution-brain/hooks/session-start.sh`) prints the gate, the
  rules file's marked spans, and a line to read the whole file. Each skill's
  first step reads the full file in any case.
- **The canonical doc**, `plugin/attribution-brain/no-math-discipline.md`,
  sets three things. The permitted sources: served, or computed by the code
  tool with inputs and method shown. The surface label, "the brain's
  calculation". And the surface rule: a calculator runs only in the cloud
  container, and orientation probes for a runtime at session start; on a
  local surface every derived figure reads "not calculated". Its staging
  table records which skills compute today.
- **The skills that compute through the code tool**, each labeling its
  result "the brain's calculation". For example: `weekly-pacing-review`
  calculates its Visits and Conversions deltas (its Spend, Revenue and Profit
  deltas are served); `budget-reallocation-grounded` its per-scenario
  spend-freed and revenue-at-risk sums, where revenue at risk is a ceiling and
  never a forecast; the verdict-bearing skills their re-check dates;
  orientation its tracking share. The study window's dates come from the
  renderer's window mode
  (`plugin/attribution-brain/skills/dashboard/scripts/render.py`, described in
  `plugin/attribution-brain/basis-selection.md`). Each skill's protocol says
  what it calculates.
- **The tests.** `eval/helpers/number-extractor.ts` pulls every numeric token
  out of a skill's golden output. The no-math regression guards in
  `eval/dtc-brain.test.ts` and `eval/b2b-brain.test.ts` fail when a token
  appears in neither the source fixture nor the brain config, apart from the
  calculated values a test lists explicitly. `eval/prescriptive.test.ts`
  traces the export golden the same way. `eval/visual-exports.test.ts` checks
  that every number on a rendered page occurs in its data file. Testing in
  general is covered in [testing](testing.md).
