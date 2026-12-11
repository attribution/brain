# Forking a brain

This guide is for a developer who forks this repository to tune a brain's defaults or rebuild one. Two brains ship in
the one plugin: DTC ecommerce and B2B Enterprise SLG (its closed-won half). For what each file in the plugin is, read
`docs/architecture/plugin-structure.md`; for what each check proves, `docs/architecture/testing.md`.

The warranty boundary holds for every fork:

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Every verdict, threshold and prescription a brain makes is yours to tune, test and validate before you ship it.

## Where the defaults live

| File | What it holds |
| --- | --- |
| `served-docs/brains/dtc-ecommerce/brain-config.md` | the DTC config template: binding placeholders and loud-marked defaults |
| `served-docs/brains/b2b-enterprise-slg/brain-config.md` | the B2B config template |
| `served-docs/decision-framework.md` | the generic decision framework: the rules every prescription cites |
| `served-docs/brains/dtc-ecommerce/decision-framework.md` | the DTC brain's overrides of the generic framework |
| `served-docs/brains/b2b-enterprise-slg/decision-framework.md` | the B2B brain's overrides |

Rules live in the frameworks; the numbers they use live in the templates. Each brain's framework file maps every
section to the template field that supplies its number, so changing a number never means editing a rule. Paths
inside a template are written from a skill's folder (`../../` reaches the plugin root).

## What a customer changes, and what you change

**A customer tunes by saying so.** "Set my ramp band to 15%" or "my tracking alert line is 15%" is mapped to one
item, validated, read back in a fixed block and used for the rest of the session. On the customer's yes it is saved:
in a Claude Project, to the account's settings doc (`<account-slug>/settings.md` in the Project); in a working
folder, to `brains/<brain>/brain-config.local.md`; outside both, it is handed over as a file to keep. The items a
customer can set, their labels, validation and the template field each maps to are the settings list in
`served-docs/settings.md`. Where they are kept is `served-docs/state.md`.

**A forker changes the defaults themselves,** in the templates and framework files, and ships their own plugin. Those
files are served documents: the plugin fetches them from the Attribution MCP, which serves this repository's copies,
so a fork's own copies reach its customers only from a server that serves them (`docs/architecture/plugin-structure.md`,
The served documents' contract). A
template field with no item in the settings list has no chat setting: your default is what every customer of your
build gets, unless a folder setup file overrides it.

Keep what belongs to one account out of the template: the binding placeholders (project, views, events, model,
lookback, currency), `manual_rollup_channels` (empty), and the "Your business" entries (empty). Those are filled per
account, on the customer's yes. Never commit a real account's ids or names.

## How a config value is resolved

There is one rule, the same for every field and every skill (`served-docs/config-resolution.md`): the
customer's value first, the brain's template default otherwise. The customer's value is one they said in this chat,
one carried in a scheduled task's prompt, or one saved in the Project's settings doc, an attached settings file or
a folder setup file. A scheduled run takes its prompt's settings first and the Project's block for anything the
prompt does not name.

Two classes of field fall back differently:

- **Binding fields** are placeholders in the template, and a placeholder is not a value: it is never passed to the
  MCP. An unbound project runs on choices the brain makes for the session and states as assumptions; after the first
  analysis the brain offers to remember the setup, and saves it only on a yes.
- **Methodology fields** fall back to the template default. While the field carries its loud marker
  (`> NOTE — Generic DTC default` or `> NOTE — Generic B2B SLG default`), a skill that uses it discloses the
  reliance, and the customer's read-back labels it "(generic)" until they set it.

## How the brain in use is resolved

1. **Orientation infers the vertical from the data.** After the customer's identity yes, orientation reads the event
   list and views from `get_project_context`, with no report: deals, demos, pipeline stages or won deals and no
   online orders mean B2B; orders or purchases carrying revenue and no deal pipeline mean ecommerce. It states the
   vertical once, as the first assumption in the briefing, records it for the session, and the customer corrects it
   by saying so. It asks only when the data shows both shapes or neither. See "Vertical confirm" in
   `plugin/attribution-brain/skills/orientation/SKILL.md`.
2. **Every skill names its brain** in its SKILL.md frontmatter, as `metadata.brain`: 6 skills carry
   `dtc-ecommerce`, 3 carry `b2b-enterprise-slg`, and 12 carry `shared`. The skill lint (`scripts/lint-skills.ts`)
   accepts only those three values, and the capability map builder (`scripts/build-capability-map.ts`) checks each
   "what can you do" line against its skill's brain, so a customer hears the list for the brain in use.
3. **A shared skill is one file that runs as whichever brain is in use.** Where its B2B behaviour differs, it says so
   in place: `ai-referral-tracker`, `journey-patterns` and `platform-vs-attributed-credit-check` each carry a
   `## The B2B reading` section; the briefing reads its `b2b-` reference files (window, status words, goal, under
   `served-docs/skills/briefing/references/`) when the brain is B2B; the other shared skills branch
   inline.
4. **Every config field resolves the same way,** whichever brain: the customer's value first, the template default
   of the brain in use otherwise (above).
5. **The choice of brain has no field of its own.** Neither template names it, and a Project's settings doc opens
   with its title, `project_id` and `format_version`, with no brain line. The session holds the choice. A saved
   setup implies it: in a folder by the directory it sits in (`brains/<brain>/`), in a Project by its settings
   block, whose items are that brain's own (the ecommerce block lists the settling horizon, the B2B block the sales
   cycle).

To move a skill between brains or add one, set its `metadata.brain`, add its rows to the tables in
`served-docs/capability-map.md`, then run `npm run capability-map` and `npm run quickstart`. The lint
is the contract for a skill's shape ("How a skill is built" in `docs/architecture/plugin-structure.md`).

## Changing a default

1. **Edit the value in the template.** Update any NOTE text under the field that names the old value. Keep the loud
   marker on a default you ship to many accounts: the value is still not the customer's own, and the read-back
   still calls it "(generic)".
2. **Change the other places the same figure is stated.** The settings list in `served-docs/settings.md`
   states each item's generic value. The page renderer, `renderer/render.py`,
   keeps its own generic values for the settings a page reads (`DASH_SETTINGS`: paid return target, review line,
   verdict minimum spend, settling horizon, sales cycle, spend-change flag line, tracking alert line, ramp band).
   Skill text names some generic figures too: orientation and the briefing say the tracking alert line's "25%, a
   generic starting value", and the shared skills' B2B readings name the 3-deal floor. Search the plugin for the old
   figure. `eval/settings-lists.test.ts` fails while the template, the settings list and the renderer disagree on a
   setting or its default, and names the setting and the list that lacks it.
3. **Update the tests that pin a shipped default.** `eval/settings-and-accounts.test.ts`,
   `eval/connection-loss-and-saving.test.ts` and `eval/briefing-replies-and-files.test.ts` check template values;
   they fail until they change with the default.
4. **Run the checks:** `npm run check`, then `npm run validate-plugin`.

## The DTC brain

The north star, `primary_metric`, is `attributed_profit_after_media_spend_net_of_refunds`: the served `Profit (loss)`
column (revenue minus spend), not contribution margin. It is reference only, read by no skill. The variable-cost fields
(`delivery`, `payment_processing`, `returns_provision`) and `refund_return_adjustment` are reference only, applied by
no skill.

**Fields a customer can also set** (the label in brackets is the settings list's):

| Field | Default | What it does |
| --- | --- | --- |
| `conversion_settling_days` | `7` | (settling horizon) How long after a period closes its returns keep firming up; forward, not the backward `lookback_window`. `weekly-pacing-review` labels a younger week provisional; `DF-MATURITY` and the `DF-TEST` minimum duration use it. |
| `materiality_floor` | `$25` | (verdict minimum spend) The spend a leaf needs for `profit-leak-finder`'s "material spend, zero return" highlight. Never gates which leaves surface. |
| `kill_loss_threshold` | `-$500` | (cut-candidate line) Labels a surfaced leak at or below it recommend-cut. A label, not a gate. |
| `fix_loss_threshold` | `-$100` | (review line) Labels a leak between it and the cut line review. Must be less negative than `kill_loss_threshold`, or the skill surfaces an error. |
| `per_channel_targets.blanket_roas` | `2.5` | (paid return target) `profit-leak-finder` surfaces a leaf below target as review (below ROAS target); `winning-creative-amplifier` filters and labels winners against it. Served ROAS is compared, never recomputed. |
| `per_channel_targets.overrides` | `{}` | (line targets) Per-channel targets; the blanket value applies where none is set. |
| `max_spend_shift_per_period` | `25%` | (step cap) Bounds `budget-reallocation-grounded`'s scenarios; the `DF-STEP` cap. |
| `unknown_source_alert_share` | `0.25` | (tracking alert line) Above this share of the primary event's conversions with no channel attached, the tracking disclosure is prominent and fixing tracking leads the next steps. A disclosure trigger, never a verdict. |
| `manual_rollup_channels` | `[]` | (summary channels) Aggregation channels that re-slice spend already counted elsewhere. Undeclared, they double-count in every leaf-walking skill. Per account: leave it empty. |
| `ai_engines` | nine names | (AI assistant names) Matched as case-insensitive substrings against the account's channel and source names. |
| `primary_goal` | `blended` | (goal) Orders the briefing's framing, the dashboard's headline boxes and a scheduled run's summary line. The framework's tests and caps do not change with it. |
| `recent_spend_change_share` | `50%` | (spend-change flag line) A line whose spend moved more than this share in the last 14 days against the 14 before gets a question instead of a prescription. |
| `objective` | none set; `new_customer_share` `50%`, `ramp_band` `10%` | The blended floor, periods, new-customer allowance and share line, order-type allocations, never-touch lines and the ramp band (`settings.md`, section 1b). |

**Fields only you set:** `scale_profit_floor` (`$500`) and `scale_min_conversions` (`5`), context labels on
`winning-creative-amplifier`'s winners, which it ranks by `Profit (loss)` regardless; `scale_spend_ceiling`
(`$2,000`), retired as a gate and kept as an optional pace reference; `test_moved_threshold` (`20%`), how far a
test's metric must move against its baseline (`DF-TEST`); `long_read_days` (`30`) and `long_read_test_window_days`
(`14`), the window for a test fired by a long read (a customer's test window replaces it); `first_time_credit_floor`
(`1.0`), below which `new-vs-returning-split` reads no CAC (New) or First-Time ROAS for a channel;
`alert_variance_threshold` (`15%`), what `weekly-pacing-review` escalates; `weekly_review_day` (`Monday`);
`platform_aliases` (Meta, Google, TikTok, X patterns) for `platform-vs-attributed-credit-check`, which confirms with
the customer when patterns match no channel or several; `search_channel_patterns` for `keyword-leak-report` and the
briefing's keyword offer; `keyword_leak_window_days` (`90`),
`keyword_leak_offer_spend_share` (`10%`) and `handoff_offer_min_items` (`8`).

**Framework overrides** (`served-docs/brains/dtc-ecommerce/decision-framework.md`): a test runs as long
as the read that fired it plus the settling horizon, and a long read's test runs `long_read_test_window_days` plus
the settling horizon; a zero-return leaf above the floor is a pause test, never a cut, until adjudicated;
reallocation scenarios are sized, not verdicts.

## The B2B brain

Its north star, `primary_metric`, is `closed_won_payback` (the template names `pipeline_efficiency` and
`closed_won_roas` as alternatives); it is reference only, read by no skill. Its binding adds `opportunity_event`, the
opportunity-created event beside the deal-won `primary_conversion_event`, and, as in the DTC brain, carries
`look_forward_view_id`, the look-forward view the payback family requires. The lookback window is read from the saved view, not tuned: on a look-forward
view it is inert, and a different basis means a different view.

| Field | Default | What it does |
| --- | --- | --- |
| `sales_cycle_days` | `90` | (sales cycle) Maturity in months, not weeks: drives the three-state maturity label, `DF-MATURITY`, and the `DF-TEST` minimum duration of one sales cycle. |
| `deal_count_materiality_floor` | `3` | (minimum deal count) Below it a per-channel verdict degrades to an observation; read by all three closed-won skills and `DF-FLOOR`. |
| `payback_target_months` | `12` | (payback target) `break-even-payback-by-channel` compares the served Break-Even age with it; never a recomputed age. |
| `cpo_target` | unset | (cost-per-opportunity target) Set, it enables `cost-per-opportunity`'s served cost-vs-target signal. |
| `zero_segment_test_spend_floor` | `$5,000` | (verdict minimum spend) A group with zero on every measure at or above this spend is test-eligible: a pause or holdout test, never a cut. |
| `unknown_source_alert_share` | `0.25` | (tracking alert line) Above this Unknown-Source share, a prominent disclosure; the share is never redistributed or ranked as a channel win. |
| `max_spend_shift_per_period` | `25%` | (step cap) The `DF-STEP` cap. |
| `test_moved_threshold` | `20%` | How far a test's metric must move against its baseline (`DF-TEST`). No chat setting. |
| `primary_goal` | `blended` | (goal) Orders the briefing's framing; the B2B page does not read it. The framework's tests and caps do not change with it. |
| `manual_rollup_channels` | `[]` | (summary channels) As in the DTC brain. |
| `reporting_cadence` | `quarterly` | The pacing unit the template names; reference only, read by no skill. |

`ai_engines`, `search_channel_patterns`, `platform_aliases` (the DTC brain's map plus LinkedIn) and the offer fields
carry the same defaults as the DTC brain.

What else differs from the DTC brain:

- **No objective block.** The objective question maps onto the goal, the payback target and the cost-per-opportunity
  target; "propose one" gets the generic values, with no proposal from data.
- **No stage-level analysis.** `cost-per-opportunity` produces no opportunity-to-won or stage-to-stage rate, and
  there is no B2B reallocation skill: a payback loser gets a test.
- **Framework overrides** (`served-docs/brains/b2b-enterprise-slg/decision-framework.md`): `DF-FLOOR`
  makes a zero-on-every-measure group test-eligible and limits a first test to those groups; `DF-STEP` stages that
  test first; `DF-MATURITY` reads in months against the sales cycle; `DF-TEST` runs one sales cycle, judged on deal
  creation; `DF-LADDER` hands a payback loser to an experiment.

## Swapping in your own decision framework

Every prescription cites a framework section by ID (`DF-LADDER`, `DF-TEST`, `DF-STEP`, `DF-REVERSE`, `DF-GRAMMAR`,
`DF-FLOOR`, `DF-MATURITY`). There are two ways to change the rules.

**Edit a brain's overrides.** A brain's `decision-framework.md` may cover any subset of sections, each as a
`## <ID> - <title>` heading. Check it with:

```bash
npm run validate-framework -- --overrides served-docs/brains/<brain>/decision-framework.md
```

**Replace the generic framework.** A replacement must meet the contract in "Replacing this framework" in
`served-docs/decision-framework.md`:

1. every section ID is present as a `## <ID> - <title>` heading;
2. `DF-GRAMMAR` names the five grammar fields: action, trigger, duration, adjudicating metric, reversal condition;
3. `DF-LADDER` names the five rungs: observation, hold, review, experiment, cut/scale;
4. the rails are not relaxed. A replacement may be stricter, never looser: it may ask for more evidence per rung,
   but `DF-FLOOR` and `DF-MATURITY` still forbid a cut or a scale on a sub-floor or immature finding.

```bash
npm run validate-framework -- path/to/your-framework.md
```

Then point `decision_framework` in the template at your file. While that field carries its loud marker, every output
says its prescriptions rest on the generic framework; `eval/prescriptive.test.ts` pins the marker, so a build that
ships its own framework changes both.

The validator (`scripts/validate-framework.ts`) checks structure: section IDs, grammar fields and ladder rungs, and
for an override file only that each heading names a known ID. It does not check the fourth requirement, and the
override files state no rule of their own on it; the generic framework's rails hold for every prescription. Whether
your rules suit the business is the warranty boundary.

## Leave the always-on rules alone

The always-on rules (`plugin/attribution-brain/always-on.md`) bind every turn, whether or not a skill runs. A skill
runs only when the model selects it, so a safety rule that lived only in a skill could silently not run. Tune
methodology in the templates, frameworks and skills; change an always-on rule only deliberately, after reading why it
exists (`docs/architecture/always-on-rationale.md`).

## Shipping your build

1. After changing a template: `npm run check` and `npm run validate-plugin`.
2. After changing a framework: `npm run validate-framework -- path/to/your-framework.md` for a replacement, or
   `npm run validate-framework -- --overrides served-docs/brains/<brain>/decision-framework.md` for a
   brain's overrides.
3. `npm run plugin-zip` builds the plugin zip from the committed plugin folder at HEAD, so commit first.
4. Publishing under your own name means editing the manifests (`plugin/attribution-brain/.claude-plugin/plugin.json`
   and `.claude-plugin/marketplace.json`); the tests that pin them change with them.
