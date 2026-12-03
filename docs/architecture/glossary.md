# Glossary

The terms a contributor meets in the skills, the root documents and these docs, as the shipped text uses them. A term
that names a rule is defined in a line and points at the rule's home; the rule itself is stated only there. Paths are
from the repository root; "the plugin" is `plugin/attribution-brain/`.

**Action box.** The three to five imperative bullets of a skill-labeled analysis that say what to do: after the
analysis body, before the standing lines and the closing "Next:"; direct reads carry none. In the verdict-bearing
skills each bullet follows the decision-rule grammar and, unless it is certain, carries a Plan line.
`plugin/attribution-brain/output-formatting.md` (Action box).

**Always-on rules.** The rules that bind the model on every turn, whether or not a skill runs: the cases where a
skipped discipline gives a wrong or unsafe answer. They ship in `plugin/attribution-brain/always-on.md`, their one home; this
repository's `CLAUDE.md` points at it. Why each exists is in
[always-on-rationale](always-on-rationale.md).

**Attribution type.** Which end of the journey a view's date range anchors on: Lookback Window (backward: conversions
in the range, looking back for the visits that earned them) or Marketer Spend View (look-forward: visits in the range,
looking forward to what they produced). A report runs with its view's type. `plugin/attribution-brain/look-forward-attribution.md`.

**Audit line.** The line under each read that names its basis exactly (view, event, model, window, scope, rule
codes), so the buyer can check it; the surface above it stays in plain words. `plugin/attribution-brain/output-formatting.md` (Audit line).

**Backward view.** See Look-forward and backward views.

**Beat.** One delivery of the briefing. A first session gets two: beat 1 (what was studied, numbered assumptions, what
the data says, then a pause for corrections) and beat 2 after any reply (what it means, what to do, how, one closing
question). Later briefings are one beat. `plugin/attribution-brain/skills/briefing/SKILL.md`.

**Brain.** One vertical's judgment on top of the Attribution MCP: its skills (`metadata.brain`), its config template
and its decision-framework overrides under `plugin/attribution-brain/brains/<brain>/`. Two ship: dtc-ecommerce (the
ecommerce brain) and b2b-enterprise-slg (the B2B brain, closed-won).

**Brain folder.** A customer working folder holding brain state (a saved setup or plan file under `brains/<brain>/`)
or the brain's own files: where the first-contact gate fires on any first message (the gate in
`plugin/attribution-brain/always-on.md`). The plugin ships no hook, so the rules reach a session in a brain folder as
they reach Claude chat: through each skill's step 0.

**The brain's calculation.** The label on a figure the code-execution tool computed, with its inputs and method
shown; the buyer validates it. Only produced in the cloud container. The no-math rule in `plugin/attribution-brain/always-on.md`;
`plugin/attribution-brain/no-math-discipline.md`.

**The briefing.** The default first deliverable after a confirmed first contact: one capped study of the account,
delivered in beats, in plain marketer language. `plugin/attribution-brain/skills/briefing/SKILL.md`.

**Capability map.** The one list of what the brain can do. Section 3 lists every line with its skill; section 1, the
"what can you do" answer per brain, and the README lists are drawn from it by `npm run capability-map`. Section 2 is
the table an analysis close reads for its one capability pointer. `plugin/attribution-brain/capability-map.md`.

**Classifier.** A script that proves every change a wide rewrite made to the plugin folder is one of a listed set of
edits, by diffing old against new and failing on anything else as UNCLASSIFIED (`scripts/guards/clause-diff.ts`, by
clause). See [testing](testing.md#diff-classifiers).

**Claude Project.** The Claude workspace a customer makes for one Attribution account. With the Projects tool the
brain keeps that account's settings doc and plan doc there, and every chat in it starts from them.
`plugin/attribution-brain/state.md` (The Project backend).

**Cloud container.** Where a session can run code: Claude chat, Cowork in the cloud, a scheduled run, a Claude Code web
session. The code-execution tool and the page renderer run only here. Its opposite is a local surface. The no-math rule
in `plugin/attribution-brain/always-on.md`.

**Gate.** The spans of `plugin/attribution-brain/always-on.md` marked `<!-- gate -->` ... `<!-- /gate -->`: the rules
that must bind before anything is read or written, each recorded in `scripts/guards/floor-inventory.json`. A
SessionStart hook printed them in a brain folder from step 5(a) until it was removed for the Claude directory, which
refuses command hooks from an organization it has not Verified; they now reach the model with the rest of the file, at
each skill's step 0.

**Config-write gate.** Nothing is written to the setup file, the plan or a Project doc until the exact write is shown
and the customer says yes. "Through the gate" means through it. The ask-then-write rule in `plugin/attribution-brain/always-on.md`;
`plugin/attribution-brain/config-resolution.md` (The config-write gate).

**Customer-segment gate.** New-versus-returning questions have one route, the ecommerce brain's new-vs-returning-split
skill on the first-time purchasers report. The always-on rule in `plugin/attribution-brain/always-on.md`; run by
`plugin/attribution-brain/skills/new-vs-returning-split/SKILL.md`.

**Decision framework.** The buyer's readable, replaceable rules for what the brain may prescribe and on what evidence,
in sections with stable IDs (DF-TEST, DF-FLOOR and the rest). On the surface it is cited as the rule in plain words;
its codes appear in the audit line only. Generic default `plugin/attribution-brain/decision-framework.md`, per-brain
overrides beside each config template, checked by `npm run validate-framework`.

**Decision rule.** A prescription in the framework's five-field grammar: action, trigger, duration, the metric that
judges it, and the reversal condition. Missing a field, it is posture, not a plan. `plugin/attribution-brain/decision-framework.md` (DF-GRAMMAR).

**Default-reliance disclosure.** The once-per-session note, at first use, that a figure or verdict rests on a config
value still at its generic default (one carrying the loud marker). `plugin/attribution-brain/output-formatting.md`
(Default-reliance disclosure).

**Dev harness.** This repository used as a session folder: the plugin loaded with
`claude --plugin-dir plugin/attribution-brain`; the rules arrive when a skill's step 0 reads them. A local surface.
`docs/dev/DEVELOPING.md`.

**Direct read.** An answer given without reading any skill's SKILL.md. How it labels itself is the skill-mode
labeling rule in `plugin/attribution-brain/always-on.md`.

**Filter tree, filter group, filter.** The project's channel list, from `get_filter_tree`. A channel or campaign row
is a filter group, a keyword or ad-group row a filter. Scope ids, and which groups cannot be scoped, are set in
`plugin/attribution-brain/output-formatting.md` (Scoped reads).

**First-contact gate.** The always-on rule that confirms which account is connected, by name and id, before any data
is read. `plugin/attribution-brain/always-on.md`; run by orientation.

**First-run arc.** Orientation's opening sequence: the identity confirm with the access statement, then after the
yes the objective question, the data-health probe, the vertical, the standing-plan check when a plan exists, and the
hand-off to the briefing. `plugin/attribution-brain/skills/orientation/SKILL.md` (First-run arc).

**The floor.** The always-on rules seen as the minimum that holds when no skill is selected; the skill or root
document that acts on a rule is its fuller handler. `plugin/attribution-brain/always-on.md`.

**Fractional credit.** The dashboard's multi-touch credit: each conversion is shared across the touches that led to
it, so counts can be fractional. How a fractional count is said, and why it never mixes with the paths report's
whole-journey counts, are the register rule and the paths rule in `plugin/attribution-brain/always-on.md`; the
surface wording is in `plugin/attribution-brain/output-formatting.md`.

**Gate.** Read from context. "Through the gate" means the config-write gate; "fires the gate" and "where the gate
applies" mean the first-contact gate; the customer-segment gate is always named in full.

**Golden.** A pinned example output in a skill's examples folder. A skill may name its golden, but no skill step
reads one; the tests do. Most open with a comment saying what they pin. All names and figures synthetic. Reached
through `golden()` in `scripts/plugin-paths.ts`; see [testing](testing.md#goldens).

**Local surface.** Claude Code on the customer's computer, or Cowork with a connected folder: a session outside the
cloud container. What the brain does and does not do there is the no-math rule's surface clause and the ask-then-write
rule in `plugin/attribution-brain/always-on.md`.

**Look-forward and backward views.** A view's attribution type. A backward (Lookback Window) view credits conversions
in the range over a lookback window; a look-forward (Marketer Spend) view credits what the range's visits went on to
earn, with no time cap. The cohort report needs a look-forward view. `plugin/attribution-brain/look-forward-attribution.md`.

**Look-forward scope.** A look-forward view's Date range or Lifetime setting, read as `look_forward_scope` from
`list_project_views`. How far forward each scope reaches is the no-semantics rule in
`plugin/attribution-brain/always-on.md`, with the mechanism in `plugin/attribution-brain/look-forward-attribution.md`.

**Loud marker.** The "Generic ... default" note on a config template field that shapes a recommendation, verdict or
reading of money; a skill that uses a marked value says so. `plugin/attribution-brain/brains/dtc-ecommerce/brain-config.md`
(How the loud marker works).

**Maintainer marker.** `maintainer.local.md` at this repository's root, gitignored. With it present, a first message
that does not name the brain is maintainer work. The first-contact gate in
`plugin/attribution-brain/always-on.md`.

**Materiality floor.** The minimum (a spend floor, or a deal-count floor) below which a finding gets a watch or a test,
never a verdict. Said "the minimum" on the surface. `plugin/attribution-brain/decision-framework.md` (DF-FLOOR);
`plugin/attribution-brain/small-n-verdict-suppression.md`.

**Monday summary.** The ecommerce brain's short weekly read: the last 7 complete days against the 7 before and the
same week last year. `plugin/attribution-brain/skills/weekly-pacing-review/SKILL.md` (The Monday summary); how a
session that opens with it is handled is the first-contact gate in `plugin/attribution-brain/always-on.md`.

**Morning check.** The ecommerce brain's weekday read (what is running, what is due, what needs the customer today),
run on request or as a scheduled task. `plugin/attribution-brain/skills/weekly-pacing-review/SKILL.md`.

**Name check.** `scripts/name-check.ts` (`npm run name-check`, and `--staged` from `.githooks/pre-commit`): refuses a
real account name, id or report link in the tree, against a deny list kept outside it, and real-looking filter ids;
it also checks each skill is named after its folder. See
[testing](testing.md#keeping-customer-data-out).

**Open correction.** A later read that contradicts the reason a saved plan entry was set, or an earlier claim in the
session; it is carried in every later output until resolved through the gate. `plugin/attribution-brain/always-on.md`.

**Orientation.** The shared skill that runs first contact (the first-run arc), the empty-state setup, scheduled-run
and Monday handling, the plan check-in and the "what can you do" answer; the context other skills consult first. Its
`VERSION` names the brain version. `plugin/attribution-brain/skills/orientation/SKILL.md`.

**Part C report.** `npm run part-c` (`scripts/guards/part-c.ts`): architecture measures beside their committed
baselines and targets, printed in CI on every pull request. The report exits 0 and its CI step is `continue-on-error`;
since step 5(a) the rows at their target block through tests in `npm test`. See
[testing](testing.md#the-part-c-report).

**Plan ledger, plan doc.** The plan: the tests, changes and watches the customer approved, with their dates and
outcomes. In a folder it is `brains/<brain>/plan.local.md` with its archive; in a Claude Project, the plan doc
`<account-slug>/plan.md`. Interface `plugin/attribution-brain/state.md`; format `plugin/attribution-brain/config-resolution.md`
(Plan and test ledger).

**Plugin evals.** The `claude plugin eval` cases in `plugin/evals/`, run by `npm run plugin-evals` on a copy of the
plugin, with mocked Attribution responses (none for `empty-state`, which runs unconnected): real model calls on the
plugin as Claude Code loads it. `plugin/evals/README.md`.

**Polling link.** The URL an async report returns while it runs: the buyer's way to open the exact read behind a
figure. How it reaches the buyer is the polling rule in `plugin/attribution-brain/always-on.md`.

**Release gate.** `scripts/public-gate.ts` (`npm run public-gate`): checks that every tracked file is publishable;
CI runs it on every pull request, blocking. `docs/dev/RELEASING.md`;
[testing](testing.md#the-release-gate).

**Revenue setting.** The view's revenue group: which revenue counts. It is set in Attribution, not in the brain's
settings (`plugin/attribution-brain/settings.md`); reading another view's revenue setting is a basis change, under the
ask-then-write rule in `plugin/attribution-brain/always-on.md`.

**Root document.** A shared Markdown file at the plugin root (`plugin/attribution-brain/output-formatting.md`,
`plugin/attribution-brain/state.md` and the rest), read with the file tool at the step that names it. Its paths are
written from a skill's folder (the Paths paragraph in `plugin/attribution-brain/always-on.md`). See
[plugin structure](plugin-structure.md#the-plugin-folder).

**Saved-account statement.** The first-contact line that stands in for the identity question when the folder's saved
setup holds the live project's id. Its wording and when it applies are the first-contact gate in
`plugin/attribution-brain/always-on.md`.

**Scheduled run.** A session started by one of the brain's scheduled-task prompts ("For Acme (project 1234): morning
check: ..."). What it takes from its prompt and what it may write are the first-contact and ask-then-write rules in
`plugin/attribution-brain/always-on.md`; `plugin/attribution-brain/settings.md` (Settings in the scheduled-task
prompts).

**Served figure.** A number read as returned from an Attribution MCP response, server-computed ratios included:
Attribution-warranted, never recomputed. Contrast the brain's calculation. The no-math rule in `plugin/attribution-brain/always-on.md`.

**Settings block, settings doc.** The settings block is the one format for an account's settings: "Your settings for
Acme (project 1234):", one line per item, keyed by project id. The settings doc, `<account-slug>/settings.md` in the
Claude Project, holds it with the objective. `plugin/attribution-brain/settings.md`; `plugin/attribution-brain/state.md`.

**Setup file.** `brains/<brain>/brain-config.local.md` in a customer's working folder: the account binding and tuned
values, resolved over the plugin's config template. `plugin/attribution-brain/config-resolution.md` (The two files).

**Shared skill.** A skill with `metadata.brain` set to shared: it runs in both brains, on request (briefing,
dashboard, recap and the rest). pick-conversion-event and pick-attribution-model also run on request, and the DTC
skills consult them as references while they run.

**Step 0.** The blockquote at the top of every SKILL.md body, under its title, that reads the always-on block when it
is not in context: the only carrier of the rules in Claude chat. `scripts/lint-skills.ts` checks every skill has it.

**Summary block.** The server-computed `## Summary` at the head of a report response, where a report's headlines
come from: the Summary rule in `plugin/attribution-brain/always-on.md`.

**Unknown Source.** The virtual group that holds revenue with no channel attached. How its share is disclosed and
what the next step does above the alert share are the register rule in `plugin/attribution-brain/always-on.md` and
`plugin/attribution-brain/output-formatting.md`.

**View.** A saved set of report settings in Attribution, listed by `list_project_views`. A parameter pool, not a
report definition: which of its settings apply depends on the attribution type and the report. Its exact name goes
in the audit line; the surface describes it in plain words (`plugin/attribution-brain/output-formatting.md`, the
translation layer). The no-semantics rule in `plugin/attribution-brain/always-on.md`; `plugin/attribution-brain/look-forward-attribution.md`
(section 1).

**Warranty boundary.** The fixed statement that Attribution is not responsible for the brain's AI recommendations,
and how a buyer tunes, tests and validates the brain: saved preferences, or a fork of the repository. Its text and placement are the warranty rule in
`plugin/attribution-brain/always-on.md`.
