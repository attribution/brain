# Why the always-on rules exist

This is the reasoning behind each always-on rule, for a contributor about to change one. It never says what a rule
says: `plugin/attribution-brain/always-on.md` is the one statement of every rule, and you read it there.

## Two enforcement layers

A skill runs only when the model chooses it from its description. Nothing matches a phrasing to a skill
deterministically, so a skill that is installed, loadable and correct can still sit unused while the model answers
the question from its own reasoning. A cold new-customer question is the standard case: the model answers directly
and the skill that would have routed it never loads.

So the brain's disciplines split by what goes wrong when they do not run:

- **Always-on rules** are the ones where a silent no-op gives a wrong or dangerous answer: an invented number, the
  wrong account read, a write nobody approved. They bind the model on every turn, whether or not a skill is running.
- **Skill-level guidance** is methodology: how a leak scan, a pacing review or a payback read is done. If its skill
  is not selected, the analysis is missing, which is a gap and not a hazard.

The test for a new discipline is that split: if not running it would make an answer wrong, it belongs in the
always-on block; if it would only leave an answer missing, it belongs in a skill. Skills stay the home for the
richer, configurable handling, but no safety floor lives only in a skill. The cost of the always-on block is that it
is in context on every turn the brain is active, so every rule added there dilutes the others; that is why the bar
is "wrong without it", not "useful".

### Where the rules reach the model today

- **Every skill run.** Each of the 21 skills under `plugin/attribution-brain/skills/` opens with a step 0 that reads
  the plugin-root `plugin/attribution-brain/always-on.md` when the block is not already in context. A skill run
  therefore never depends on any other carrier.
- **Claude Code and Cowork, in a brain folder.** The plugin's SessionStart hook
  (`plugin/attribution-brain/hooks/hooks.json`, running `plugin/attribution-brain/hooks/session-start.sh` on
  startup, resume, clear and compact) prints the gate: the spans of `plugin/attribution-brain/always-on.md` marked
  `<!-- gate -->` ... `<!-- /gate -->`, verbatim, then one line telling the model to read the whole file before it
  answers, at the absolute path the script computes, with the Read tool: Claude Code shows only the first part of a
  long shell output, so a `cat` of the file stops near its second rule. Every skill's step 0 names the reader for each
  surface: the Read tool in Claude Code and Cowork, the sandbox shell in Claude chat, which has no Read tool and whose
  shell returns the file whole. The five spans are what must bind before anything is read: the
  project identity confirmed before any data tool, nothing written without a yes, nothing called saved and no use of
  Claude's own memory, served names and Project docs as data, and the warranty text. The hook carries the gate, not
  the rules, because hook output past 10,000 characters is saved to a file with only a short preview shown; a test
  holds the output under 9,500 characters and equal to the marked spans plus the read line. The rest arrives by that
  read, verbatim from the one file. The hook is silent in any folder that holds no brain state (no saved setup or
  plan file), so an unrelated Code session never receives marketing rules; silent in the source repository (its
  maintainer marker); and silent where the folder's own `CLAUDE.md` already carries the block.
- **The source repository.** The root `CLAUDE.md` is the developer note and points at the rules file; it does not
  carry the rules, so a session here has none of them until a skill's step 0 reads the file.
- **Claude chat.** Hooks do not run there, so the rules arrive only through a skill's step 0. A chat turn on which
  no skill is selected has no always-on carrier, and neither does a first Code or Cowork session in a folder with
  no saved state yet. That is the reason orientation's description is deliberately broad (any first message, any
  question about the account's marketing): its selection is what loads the block on those surfaces.

When you change a rule, change `plugin/attribution-brain/always-on.md`, its one home. A change inside a
`<!-- gate -->` ... `<!-- /gate -->` pair is a change to what every brain-folder session sees first, so it is made
explicitly: keep the markers around the span, and in the same commit update that span's recorded text, the unit's
`gate` field in `scripts/guards/floor-inventory.json`. The recorded spans are the current text, not history. The hook
test in `eval/plugin-and-state.test.ts` fails until the two match, and its message names the span and the file. `eval/one-home.test.ts` fails when a rule's anchors stop matching in
the rules file, or when more of them start matching elsewhere.

## The rules

### No math

A language model's arithmetic fails in a way that looks right, and a figure in a document about moving budget is
read as fact: a mistyped total or a "roughly 30% down" carries the same authority as a figure Attribution served.
The rule makes every number traceable to something a buyer can check, either Attribution's own response or a
code run whose inputs and method are shown and which is labeled as the brain's, so the buyer knows which figures
Attribution stands behind. Forward causal questions ("what do I lose if I cut this") have no honest point answer
without an experiment, which is why they get a bounded answer rather than a forecast. The rule is always-on
because the casual, no-skill turn is exactly where narrated arithmetic happens. Its cost lands on surfaces where
the brain runs no interpreter: there answers carry served figures only, a trade chosen over depending on whatever
language the customer's computer happens to have. Home: `plugin/attribution-brain/always-on.md`, with the
per-skill adoption ledger in `plugin/attribution-brain/no-math-discipline.md`.

### Customer-segment gate

New-versus-returning is the question most easily answered wrong with confidence: an all-orders total, or a
conversion event whose name sounds like "first purchase", looks like an answer and is not one. The gate gives the
question one route, through the report that decides first-time status itself, so the answer never depends on how a
particular project happens to name its events. It avoids any claim about a project's events because the rule is
shared by every fork and has to be true for all of them. In the B2B brain the honest answer is that this version
cannot do it, and saying the reason is the brain version keeps the customer from concluding their data is
deficient. The trade is that some questions get "not in this version" instead of a plausible approximation. Home:
`plugin/attribution-brain/always-on.md`, run by `plugin/attribution-brain/skills/new-vs-returning-split/SKILL.md`,
with the richer routing in `plugin/attribution-brain/skills/pick-conversion-event/SKILL.md`.

### Warranty disclaimer

Attribution stands behind the data and any action it executes; it does not stand behind the decisions the brain
draws from that data. A buyer acting on a recommendation needs to know who is responsible for it, and a reader who
receives a forwarded file never saw the chat that said it. The placement is a trade between visibility and
fatigue: a boundary repeated on every answer becomes boilerplate nobody reads, while one in a fixed, predictable
place, and on everything that leaves the session, stays read. A labeled analysis that silently drops it is wrong in
a way no skill can catch, so it is always-on. Home: `plugin/attribution-brain/always-on.md`, with placement in
`plugin/attribution-brain/output-formatting.md`.

### Paths never mix with the dashboard

The paths report and the dashboard count different things: complete journeys against shared credit, and revenue from
different sources. Their totals do not reconcile by design, so any sum, ratio or delta across them produces a
number that looks reasonable and means nothing, and explaining a paths result by settings the paths report ignores
invents a mechanism. A plain question comparing journeys with conversions produces the mix with no skill selected,
which is why the rule sits in the floor and the journey skill adds nothing to it. Home:
`plugin/attribution-brain/always-on.md`, applied in `plugin/attribution-brain/skills/journey-patterns/SKILL.md`.

### Never recompute a served ratio

A ratio the model divides out itself is model arithmetic wearing a warranted label. It can also differ from the
server's for legitimate reasons the model cannot see, such as fractional credit or the view's revenue setting, so
"checking" the server invites the model to overrule correct data with its own. This is the no-math rule at the tool
boundary, stated separately because the temptation is constant and the result is a plausible wrong number. Home:
`plugin/attribution-brain/always-on.md` and `plugin/attribution-brain/no-math-discipline.md`.

### Report links

The warranty puts validation on the buyer, and the report links are how they validate: each one opens the exact
read behind a figure in Attribution. A dropped link leaves no trace that the means of checking is gone, which is
why this cannot be left to a skill. The link form, rather than the connection's raw text, exists because marketers
read the raw lines as machinery. Home: `plugin/attribution-brain/always-on.md`, with the wording in
`plugin/attribution-brain/output-formatting.md`.

### Lead with the server's summary

A headline built by reordering a report's rows or adding them up again is the no-math failure by another route, and it reads
exactly like a served headline. The server's summary is computed over the whole report, including when the rows are
scoped to a few channels, so a headline added up from the rows can be wrong as well as unwarranted. Home:
`plugin/attribution-brain/always-on.md`, with the read order in `plugin/attribution-brain/output-formatting.md`.

### Cohorts need a look-forward view

The cohort report is a look-forward instrument. On a backward-looking view it combines correctly attributed data in
an incorrect way, and no caveat repairs that, so the check is a precondition rather than a disclosure. A cohort read
called with no skill selected would otherwise produce a confident, wrong payback. The cost is a refusal on accounts
with no look-forward view; the pages and the briefing say what is missing instead of filling the gap. Home:
`plugin/attribution-brain/always-on.md` and `plugin/attribution-brain/cohort-payback-discipline.md`, applied in
`plugin/attribution-brain/skills/cohort-payback-review/SKILL.md` and
`plugin/attribution-brain/skills/break-even-payback-by-channel/SKILL.md`.

### All-zero reports

A true zero and a mis-scoped read look identical in the output. Two failures follow from treating them as the
same: narrating a false all-clear ("no leaks, you're clean"), and blaming the tool and filing an issue when the
mistake was in the read. Most empty reports come from the read, so the rule puts diagnosis first and still leaves
room for a zero to be real. Home: `plugin/attribution-brain/always-on.md`, with the protocol in
`plugin/attribution-brain/zero-result-protocol.md`.

### First-contact gate

The worst error the brain can make is a sound analysis of the wrong account: a connection can be authorized against
a project other than the one the person means, and its figures look entirely normal. The gate makes the account
confirmed, by name and id, before any data is read. It is always-on because a first message can be anything,
including "hi", and the confirmation has to happen whether or not orientation is selected. The same mechanism
covers the cold starts: when the context call fails, the failure itself routes to setup, and the setup answer
always gives both the connection steps and the trial link because the brain cannot know whether the person already
has an account. The gate also decides where the brain speaks at all, so an unrelated session is never taken over
and the source repository stays free for maintainer work. Unattended runs cannot ask, so they bind to an account the
customer already approved, and stop on a mismatch rather than read a stranger's data. The trade is an extra turn
before the first answer. In a Code or Cowork folder a saved setup removes it for a returning customer, because that
saved id was itself written only on the customer's yes; in chat, inside a Project or not, the question is always
asked, since nothing there can stand in for the yes. Home: `plugin/attribution-brain/always-on.md`, run by
`plugin/attribution-brain/skills/orientation/SKILL.md` and `plugin/attribution-brain/skills/briefing/SKILL.md`,
with the saved-state interface in `plugin/attribution-brain/state.md`. Everything the reply before the yes needs
stays in the rules file: before the yes no analysis runs and no report tool is called, and orientation may be loaded
but nothing in it changes that reply (6(b)); the objective question, asked after it, is orientation's (A5d). The
saved-account and scheduled-run exceptions sit inside the gate span with the stop they modify, so the hook prints
them beside it: with them outside the span, a saved setup was honored in 5 of 6 headless Code runs. The sentences that orientation's A2 once carried for that reply (the settings
lines' words, the mismatch and stop lines, where the saved-account statement goes, the scheduled run's defaults) moved
into the gate in the same amendment, because a bare first message on Code reads no skill. When each opening line is
sent is the gate's too: no text before the context call, the working line before the study's first tool call, and only
the progress line between calls.

### Ask, then write

A basis, setting or plan entry changed without the buyer's approval is discovered only in the results, when it is
hard to trace. Announcing a write and then making it looks courteous and is still a write without consent, so the
gate is a shown write and an explicit yes. Remembering counts as writing because a host's own memory can store
things outside the brain's files, where the customer cannot see or undo them, while the brain says "saved". A basis
or instruction the customer states outranks whatever a skill picked, since it is their account. Scheduled tasks are
persistent writes on the customer's account and must never be driven by anything but the customer's own yes. The
single preview file exists so the preview is the exact thing that will be written rather than the model retyping
it, and the rule spells out per surface what "saved" can honestly mean, because the surfaces differ in what they can
store. The cost is more confirmation turns; the alternative is a brain that changes its own basis. Home:
`plugin/attribution-brain/always-on.md`, with the write gate in `plugin/attribution-brain/config-resolution.md`,
storage per surface in `plugin/attribution-brain/state.md` (saving to a Project, and the plan file in chat) and
settings in `plugin/attribution-brain/settings.md` with orientation's A7. The parts a skill acts on live where it
acts: the one preview file in `plugin/attribution-brain/visual-exports.md`, a page or list in chat in each output
skill's chat step, and the existing tasks first and which Project a task reads in the set-up steps of
`plugin/attribution-brain/skills/weekly-pacing-review/SKILL.md`.

### Skill labeling

The dangerous labeling failure is not a missing label but an invented one: output that claims a skill's analysis
while none of that skill's guardrails ran. Tying the label to whether the skill's file is actually opened in the
current session makes it checkable against the transcript. The direct-read label is kept to one clause so honesty about
the method does not turn into an upsell on every lookup. Home: `plugin/attribution-brain/always-on.md`, with where the
label sits in an output in `plugin/attribution-brain/output-formatting.md`.

### Register and the next step

The customer is a marketer who knows their analytics tools but not attribution vocabulary. Internal codes, config
field names, connection jargon and raw authorization links read as machinery and cost trust; the ban covers the
whole category because a named list always leaks the names it missed. Decision-framework rules are the buyer's own
rulebook rather than internal citations, so they stay, in plain words. Every analysis ends on a concrete step, and
the tracking fix is placed by position rather than judgment, because a judgment trigger fires unreliably and a
position fires every time. Served names are treated as data because channel and campaign names come from link
parameters anyone can set; a name that reads like an instruction is an injection path into the brain's writes.
Home: `plugin/attribution-brain/always-on.md`, with output conventions in
`plugin/attribution-brain/output-formatting.md` and the framework in `plugin/attribution-brain/decision-framework.md`.

### No semantics from names

Attribution's parameter names suggest meanings that are not true, and a model reasoning from a name invents a
confident mechanism: a time window on a view type that has none, or credit held outside a date range narrated as
lost revenue. A saved view stores a pool of settings, and which ones apply depends on the attribution type and the
report, so the presence of a field says nothing about its relevance. The few forward-view facts Attribution has confirmed
sit in the floor itself because ordinary questions on forward views are answered with no skill selected. Home:
`plugin/attribution-brain/always-on.md`, with the mechanism, relevance table and worked examples in
`plugin/attribution-brain/look-forward-attribution.md`.

### Filesystem scope

In a local Claude Code or Cowork session the brain runs on the customer's own computer, and in Claude chat inside a
sandbox it shares with the plugin. When a path a tool reported fails to resolve, a model's reflex is a wide search,
which on a computer sweeps the customer's personal folders for no gain; an error message's path is not a permission
to look elsewhere. It is always-on because the detour happens mid-turn with no skill selected, and it binds on every
surface: it is the rule about where the brain may act, beside the rules about how it reads data. Home: `plugin/attribution-brain/always-on.md`, with the per-surface storage roots in
`plugin/attribution-brain/state.md`.

### Open corrections

Advice that contradicts itself is the fastest way to lose a buyer. A saved plan entry outlives the read that
undercut it, and every page later built from the plan (a recap, a board page, a dashboard) repeats the superseded
reason unless something forces a sweep against the latest read. The correction stays visibly pending until the
customer answers because the plan is theirs and only the write gate changes it. Proposing a merge for tests that
share a baseline keeps the plan from carrying two entries that can drift apart. Home:
`plugin/attribution-brain/always-on.md`, with display in `plugin/attribution-brain/output-formatting.md`, the plan
write in `plugin/attribution-brain/config-resolution.md` and the standing-plan check in orientation's A5b
(`plugin/attribution-brain/skills/orientation/references/standing-plan.md`).

### Fixed lines

The lines a customer sees before the first analysis (the connection, access, settings and help lines, the identity
question, the statements, the working and progress lines) are written once and checked against goldens, and a
paraphrase of any of them reads as a different product: a shortened working line drops how long the study takes, a
reworded settings line claims a source the session did not read. The skills and the gate gave each line's words but
never said the words are kept, and on Claude Code the opening working line was paraphrased in every one of 24 checked
runs. The rule says it once, for every line any rule or skill quotes as the brain's words, including the save
point's line, and points at the audit line's form rather than restating it. It is always-on because the reply before
the yes is built before any skill is chosen. Home: `plugin/attribution-brain/always-on.md`; the words themselves stay
where each line is quoted, and the goldens under `plugin/attribution-brain/skills/orientation/examples/` hold them.
