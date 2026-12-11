# Settings in conversation

One account's settings: set by saying so in any chat, read back in one fixed
block, carried into scheduled-task prompts, kept in the account's Claude
Project. They are the briefing's beat 1 assumptions. The customer sees labels,
never keys (the register rule in `../../always-on.md`).

## 1. The settings list

Generic values are the brain templates' (`brain-config.md`). A value the
customer set reads "(yours)"; one they did not, "(generic)".

**Both brains.**

| Key | Label | Generic value | Validation | Setup-file field |
|---|---|---|---|---|
| `revenue_setting` | revenue setting | read from the view the session reads | not settable: "Your revenue setting is set in Attribution, not here: tell me which of your Attribution setups to read instead and I'll ask before I switch." | (the view's revenue group) |
| `tracking_alert_line` | tracking alert line | 25% | a percentage, 1% to 100% | `unknown_source_alert_share` |
| `summary_channels` | summary channels | none declared | a list of top-level channel names, each one this account's tree serves | `manual_rollup_channels` |
| `order_type_lines` | order-type lines | none | a list of lines this account's tree serves, each "<line> are orders" | `order_subtypes` |
| `leads_lines` | leads or awareness lines | none (every paid line runs for sales) | a list of "<line> (judge on <setup>)", the line served by this account's tree and the measure a setup (what it counts in the customer's words, the Attribution setup's id and its filter in their words; with no setup that counts only them, the tracked event with its caveat; The judging measure is a setup, below) | `line_purposes` |
| `step_cap` | step cap | 25% | a percentage, 1% to 100% | `max_spend_shift_per_period` |
| `recent_spend_change_share` | spend-change flag line | 50% | a percentage, 1% to 100% | `recent_spend_change_share` |
| `test_window_days` | test window | the length of the read that fired the test (ecommerce: 14 days when that read is longer than 30 days) | a whole number of days, 7 to 120 | (the decision framework's minimum duration) |
| `ai_engines` | AI assistant names | ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic | a list of names, none empty | `ai_engines` |

**The ecommerce brain adds.**

| Key | Label | Generic value | Validation | Setup-file field |
|---|---|---|---|---|
| `settling_horizon_days` | settling horizon | 7 days | a whole number of days, 1 to 365 | `conversion_settling_days` |
| `primary_goal` | goal | blended (no measure leads) | one of efficiency, growth, new customers, repeat profit, blended | `primary_goal` |
| `paid_return_target` | paid return target | 2.5x | a number of times spend, 0.1x to 20x | `per_channel_targets.blanket_roas` |
| `line_targets` | line targets | none (every paid line is judged on the paid return target) | a list of "<line> target <n>x" or "<line> target <a>x to <b>x" (a range, its low end the target, its high end context only), the line served by this account's tree, each 0.1x to 20x | `per_channel_targets.overrides` |
| `verdict_min_spend` | verdict minimum spend | $25 | a dollar amount, $0 to $100,000 | `materiality_floor` |
| `review_line` | review line | a $100 loss | a loss amount, $1 to $1,000,000, smaller than the cut-candidate line | `fix_loss_threshold` |
| `cut_candidate_line` | cut-candidate line | a $500 loss | a loss amount, $1 to $1,000,000, larger than the review line | `kill_loss_threshold` |

**The B2B brain adds.**

| Key | Label | Generic value | Validation | Setup-file field |
|---|---|---|---|---|
| `sales_cycle_days` | sales cycle | none (not set) | a whole number of days, 1 to 1,825, or none | `sales_cycle_days` |
| `primary_goal` | goal | blended (no measure leads) | one of pipeline volume, won revenue, cost per deal, blended | `primary_goal` |
| `payback_target_months` | payback target | 12 months | a whole number of months, 1 to 60 | `payback_target_months` |
| `cost_per_opportunity_target` | cost-per-opportunity target | none | a dollar amount, $1 to $1,000,000, or none | `cpo_target` |
| `verdict_min_spend` | verdict minimum spend | $5,000 | a dollar amount, $0 to $1,000,000 | `zero_segment_test_spend_floor` |
| `deal_count_floor` | minimum deal count | 3 deals | a whole number, 1 to 50 | `deal_count_materiality_floor` |
| `opportunity_event` | opportunity event | the project's opportunity-created event, as detected | an event this project tracks | `opportunity_event` |
| `won_event` | won event | the project's deal-won event, as detected | an event this project tracks | `primary_conversion_event` |

**The goal (ecommerce).** **efficiency** (ROAS leads), **growth** (revenue
and orders lead; the return is a floor), **new customers** (cost to win one and
first-time share lead), **repeat profit** (repeat revenue and payback lead) or
**blended** (generic). Beat 1 states it beside the target: "What matters most
right now: efficiency, growth, new customers, or repeat profit. I'm using
blended, a generic starting value." It acts only on (a) the briefing's
framing, the goal's lead measure first (under growth, a line above the
break-even floor with orders rising is "working" below its target); (b) the
dashboard's headline boxes (efficiency: ROAS first; growth: revenue, orders;
new customers: cost to win a new customer, first-time share; repeat profit:
repeat revenue; blended: revenue, profit, ROAS, ad spend); (c) a scheduled
run's summary line (weekly-pacing-review, The last line). **The decision
framework's tests and caps do not change with the goal.** New-customer and
repeat measures come only from the first-time read (`new-vs-returning-split`;
the customer-segment gate in `../../always-on.md`).

**The B2B goal.** Asked beside the payback target in beat 1: "What matters
most right now: pipeline volume, won revenue, or cost per deal. I'm using
blended, a generic starting value." **Pipeline volume** (new deals lead),
**won revenue** (won-deal revenue and count lead), **cost per deal** (served
cost per won deal and per opportunity lead) or **blended**. It only orders the
briefing's framing (section 4 names its lead measure first). B2B says "your
sales cycle" where ecommerce says "settling horizon".

**Goals and targets.** A line target replaces the paid return target for its
line: the briefing judges it against **the line's own target**, saying whose
("above its own 4x target (yours)"). The dashboard draws the
return-against-target band only for the customer's own targets
(`../dashboard/SKILL.md`). Targets compare the **served** return (the
served-ratio rule in `../../always-on.md`).

**The judging measure is a setup, not an event name.** A leads or awareness
line (or a line a judging rule adds a measure for) is judged on the Attribution setup that counts the measure, stored
and printed as "<line> (judge on <what the setup counts>, Attribution setup
<setup id>, <its filter>)"; each read's audit line names it ("view: <setup
name> (<setup id>)"). Block, read-back, Project doc, task clause and every
skill that judges the line carry the setup. **A read that judges the line is
made on the stored setup:** its id as the view, no event passed, scoped to the
line; **never the bare event on the session's view** (it counts that event
site-wide). This is not a basis change.

- **The customer names only an event:** the brain names each setup whose
  conversion event it is (the views list) by what it counts and its filter,
  and asks which in one line (with one, asks for the yes). The answer is
  stored as the setup.
- **No setup carries the event:** the bare event is stored with its caveat,
  "<line> (judge on every <event> on the site; no Attribution setup counts
  only these forms yet)", printed wherever the line is judged; the read-back
  adds: "Your Attribution admin can create a setup that counts only these
  forms; when one exists, I'll offer to switch to it." A later read-back that
  finds one offers the switch through the gate.
- **A bare event saved before 1.1.1 (the 1.1.0 migration).** A doc or
  clause holding "judge on <event>". **On the first read of such a doc or
  clause in a chat**, the brain asks once in one line (in the first briefing's
  beat 1 close: "The Attribution setup that should judge <line>: <setup>, or
  <setup>."; or closing the first analysis that judges the line). On the
  answer: the read-back, the save through the gate, then the clause-update
  offer for every task naming the project (section 3). Once per session per
  line. **Until the customer answers,** the bare event is used with "judged on
  every <event> on the site until you pick the setup that counts only these
  forms". **A scheduled run never asks:** it uses the bare event with the
  caveat and puts the question under "Anything that needs me" and in its audit
  line ("open: which Attribution setup judges <line>; your next chat will
  ask"), never in its summary line, never as a write.

A setting is a customer-chosen basis, cited "per your setting" (the
ask-then-write rule in `../../always-on.md`). The revenue setting is never set
by saying so: another revenue setting is another view, a basis change asked
about first.

## 1b. The objective (ecommerce)

What the brain optimizes against (asked or proposed after the identity yes:
`../briefing/SKILL.md`, The objective): the goal, the all-year **paid floor**
(the paid return target), the **line targets** and the **purpose-tagged
lines** (leads or awareness lines) from the list above, plus:

| Key | Label | Generic value | Validation | Setup-file field |
|---|---|---|---|---|
| `blended_floor` | blended floor | none (all-channel ROAS is compared with nothing) | a number of times spend, 0.1x to 20x | `objective.blended_floor` |
| `periods` | periods | none (one all-year period on the values above) | a list of "<name>, <month> to <month> (peak, when the customer or the confirmed proposal calls it the peak): blended floor <n>x, paid floor <n>x, <line> expected <a>x to <b>x, step cap <n>%, spend ceiling $<n> a month (or for the period)", each part optional; every return 0.1x to 20x, a range low at or under high, step cap 1% to 100%, the ceiling a dollar amount, and no month in two periods | `objective.periods` |
| `new_customer_allowance` | new-customer allowance | none | a number of times spend, 0.1x to 20x, at or under the paid floor in force | `objective.new_customer_allowance` |
| `new_customer_share` | new-customer share line | 50% | a percentage, 1% to 100% | `objective.new_customer_share` |
| `order_type_allocations` | order-type allocations | none | a list of "<n>% of <line> to marketing", the line one of the order-type lines, 0% to 100% | `objective.order_type_allocations` |
| `never_touch_lines` | never-touch lines | none | a list of lines this account's tree serves | `objective.never_touch_lines` |
| `ramp_band` | ramp band | 10% | a percentage, 1% to 100% | `objective.ramp_band` |

**The pairing rule.** Every return compared with a target uses its pair:

- **all-channel ROAS** (served) against the **blended floor** of the period in
  force (else the all-year one; with none, nothing);
- **the return on paid alone** (paid revenue over paid spend, calculated by
  code, the dashboard's "Return on paid alone") against the **paid floor** in
  force (else the paid return target);
- **a line** (served ROAS) against **its own target** (a range's low end; the
  high end beside it as "(expected 4x to 6x)", context only), else the paid
  floor in force, else the paid return target.

The period in force holds the window's end month. A value said with a period
("paid 2x floor in the off-season") lands in it; otherwise in the all-year
values.

**The allowance.** A channel whose served first-time revenue share (the
first-time read, `new-vs-returning-split`, customer-segment gate in `../../always-on.md`) is at or above
the new-customer share line is judged on the allowance, not the paid floor:
"judged on the <n>x new-customer allowance (yours): <n>% of its revenue is
first-time". Channel level only; without the first-time read, no channel, and
one line says so.

**Allocations.** An order-type allocation ("30% of Draft Orders to
marketing") sits **beside** the served row, never inside it: one line with the
allocated share by the code tool, "calculated by code" with its inputs (local
surface: "not calculated"). It never changes a served total, ROAS or profit.

**Step cap per period and the spend ceiling.** A period's step cap replaces
the all-year one while in force. The spend ceiling caps the sum of proposed
increases (code tool; `../briefing/SKILL.md`, Optimizing against the
objective); a line held back says so. **Fences:** a never-touch line is on no
action list (named once as fenced, with whose fence); a purpose-tagged line is
judged only on its own measure.

**The objective block, read back.** After the settings block, same reply,
whenever the objective changed or was confirmed (ecommerce only):

```
Your objective for <account> (project <id>):
- goal: <efficiency | growth | new customers | repeat profit | blended> (<yours | generic>)
- all year: blended floor <n>x or none (<yours | generic>); paid floor <n>x (<yours | generic>); step cap <n>% (<yours | generic>)
- <period name>, <month> to <month>< (peak)>: blended floor <n>x; paid floor <n>x; <line> expected <a>x to <b>x; step cap <n>%; spend ceiling $<n> a month (yours)
- new-customer allowance: <n>x on channels at <n>% first-time share or more, or none (<yours | generic>)
- order-type allocations: <"<n>% of <line> to marketing">, or none (<yours | generic>)
- fences: never touch <lines>, or none (<yours | generic>); lines judged on their own measure: the leads or awareness lines above
- ramp band: <n>% (<yours | generic>)
```

**The ramp band.** Under the growth goal in a peak period, a ramped line's
latest complete week is read against the week before
(`../briefing/references/growth-goal.md`, Ramping): inside the band either way
its orders held, above improved, below fell. Each ramping line names it with
whose it is ("latest week orders <n> to <n> (held, within 10%, generic)"); read
back as "ramp band: 15% (yours)"; carried to the page as `ramp_band` in the
data file's settings values.

Period lines in calendar order from January. **The leads or awareness lines
print once,** in the settings block; the fences line only refers to them.

**The peak flag on a saved period (the 1.1.0 migration).** "(peak)" marks
the peak (the proposal road's season item sets it). A period saved before
1.1.1 has no flag: one named "peak" (any case) is read and printed as the peak.
The first session reading a flagless doc says so in one line and offers the
flag through the gate with the next save: "I'm treating your September to
December period as the peak; say so if another one is." With none named
"peak": "None of your periods is marked as your peak; say which one is, if
any."

**Every value its own label.** "(yours)" for the customer's words wherever
it prints, "(generic)" if untouched, "(proposed)" if unconfirmed. The all-year
line labels each value; a period line has one label at its end. B2B has no
objective block: goal, payback and cost-per-opportunity targets sit in its
settings block.

## 2. Setting by saying so

The customer can set any item in plain words: "my target is 3x", "assumption
6 is 3x" (this session's beat 1 number), "Draft Orders are orders". The brain:

1. Maps the words to one item; if they fit two, asks which in one line.
2. Validates. **An invalid value gets one line and changes nothing:** "I
   can't use 300x as your paid return target: it takes a number from 0.1x to
   20x. Your target stays 2.5x (generic)." A line or event the account does
   not serve: one line naming it and the closest served line, asking which.
3. Confirms in the **read-back block**, exactly this shape, every item in
   order (the account's brain only):

   ```
   Your settings for <account> (project <id>):
   - revenue setting: <the revenue setting's name> (set in Attribution)
   - settling horizon: <n> days (<yours | generic>)
   - goal: <efficiency | growth | new customers | repeat profit | blended> (<yours | generic>)
   - paid return target: <n>x (<yours | generic>)
   - line targets: <"<line> target <n>x", or none> (<yours | generic>)
   - verdict minimum spend: $<n> (<yours | generic>)
   - review line: a $<n> loss (<yours | generic>)
   - cut-candidate line: a $<n> loss (<yours | generic>)
   - tracking alert line: <n>% (<yours | generic>)
   - summary channels: <names, or none declared> (<yours | generic>)
   - order-type lines: <"<line> are orders", or none> (<yours | generic>)
   - leads or awareness lines: <"<line> (judge on <setup>)", or none> (<yours | generic>)
   - step cap: <n>% (<yours | generic>)
   - test window: <n days, or the length of the read that fired the test> (<yours | generic>)
   - AI assistant names: <names> (<yours | generic>)
   ```

   **The B2B block**, every item in this order (answers live here, never in
   one audit clause):

   ```
   Your settings for <account> (project <id>):
   - revenue setting: <the revenue setting's name> (set in Attribution)
   - sales cycle: <n> days (yours) | not set
   - goal: <pipeline volume | won revenue | cost per deal | blended> (<yours | generic>)
   - payback target: <n> months (<yours | generic>)
   - cost-per-opportunity target: <$n, or none> (<yours | generic>)
   - verdict minimum spend: $<n> (<yours | generic>)
   - minimum deal count: <n> deals (<yours | generic>)
   - opportunity event: <name> (<yours | generic>)
   - won event: <name> (<yours | generic>)
   - tracking alert line: <n>% (<yours | generic>)
   - summary channels: <names, or none declared> (<yours | generic>)
   - deal-type lines: <"<line> are deals your team enters", or none> (<yours | generic>)
   - leads or awareness lines: <"<line> (judge on <setup>)", or none: every paid line runs for won deals> (<yours | generic>)
   - step cap: <n>% (<yours | generic>)
   - test window: <n days, or the length of the read that fired the test> (<yours | generic>)
   - AI assistant names: <names> (<yours | generic>)
   ```
4. Uses the new values for the rest of the session. **Every audit line that
   cites a setting carries "(yours)" or "(generic)".** **The audit line's
   settings field names the source first,** one of five wordings, then the
   customer's items: "Settings: from this Project; yours: paid return target
   3x (yours), order-type lines Draft Orders (yours)". The five: "from this
   Project", "from the attached file", "from the task prompt", "said in this
   chat", "generic (none saved)"; combined, "from this Project and said in
   this chat", "from the task prompt and this Project".

**A change mid-briefing.** Beat 2 opens with the read-back block, then
"Because of your reply:" names what moved, then sections 4-7 on the new value.

**A change after the plan.** The read-back block, then the plan **re-stated
on the new value**: each touched item with what changed ("The <line> test now
reads against 3x: it was above 2.5x and is below 3x, so it moves from watch to
review."), the untouched ones named unchanged in one line. The updated plan is
offered through the gate, never written unasked.

**Standing instructions are not settings** ("Never use All Revenue"; the
ask-then-write rule in `../../always-on.md`).

## 3. Settings in the scheduled-task prompts

A scheduled task's prompt carries a **settings clause** after the binding,
holding only the items the customer set (generic values are never written):

> For <account> (project <id>); settings: target <n>x; summary channels <channel>,
> <channel>; <order type> are orders; leads lines: <line> (judge on <what the setup
> counts>, Attribution setup <setup id>, <its filter>). Morning check: what is running, what is due,
> anything that needs me, and last complete week against the week before.

The clause's words, one per item set, separated by semicolons: "target <n>x"
(the paid return target, which is the all-year paid floor: one item, one word;
"paid floor" is written only inside a period's part); "<line> target <n>x"
(one per line); "settling horizon <n> days" (B2B: "sales cycle <n> days" or "sales cycle not set");
"goal <efficiency | growth | new customers | repeat profit>" (B2B: "goal
<pipeline volume | won revenue | cost per deal>"; blended, the generic value,
is never written); "verdict minimum spend $<n>"; "review line a $<n> loss";
"cut-candidate line a $<n> loss"; "tracking alert line <n>%"; "summary
channels <names>"; "<line> are orders" (one per line); "leads lines: <line>
(judge on <setup>)" (several joined by commas; the setup as section 1 stores
it, never a bare event name); "step cap <n>%"; "test window <n> days"; "AI
assistant names <names>"; the objective: "blended floor <n>x"; "period <name>
<Mon>-<Mon>: blended floor <n>x, paid floor <n>x, <line> <a>x to <b>x, step
cap <n>%, ceiling $<n> a month" (one per period, its parts joined by commas;
"period <name> <Mon>-<Mon> peak: ..." for the peak); "new-customer allowance
<n>x at <n>%"; "<n>% of <line> to marketing"; "never touch <line>"; B2B:
"minimum deal count <n>", "opportunity event <name>", "won event <name>",
"payback target <n> months", "cost-per-opportunity target $<n>". With no item
set the prompt has no clause and keeps its first form ("For <account> (project
<id>): morning check: ...").

- **On create** (weekly-pacing-review's create-on-yes path), the clause comes
  from this session's settings and the proposal shows it.
- **When a setting changes and tasks may exist.** Right after the read-back
  the brain **lists the existing tasks** whose prompt names this project. Then:
  - **Tasks found:** show each task's name, cadence, time, notification
    setting and prompt now and after, then one question naming the change:
    "Shall I update the morning check and the weekly briefing to use 3x and
    Draft Orders as orders?" That turn only lists ("tasks: listed 2; no
    change"). On the yes, only each prompt's clause is rewritten.
  - **None found:** the ordinary schedule offer.
  - **No scheduling tool in the session:** one line saying so, the new prompt
    and the app's steps ("If you have scheduled checks for this account, here
    is the new prompt to paste into each.").
  - **The closing's schedule line reflects what exists:** after an update,
    "Your morning check and weekly briefing will use these settings from their
    next run."; on a no, "You already have the morning check and the weekly
    briefing; they keep their old settings until you update them."; only with
    no task found, the ordinary offer ("say the word and I will set it up.").
- **One word per item (the migration rule).** "paid floor <n>x" outside a
  period part reads as "target <n>x"; with both, the run uses "target" and
  says "your task prompt names the paid target twice; I used target 2x"
  (proposed, not written). The next clause update drops the other.
- **A scheduled run reads its clause as the settings in force,** unnamed
  items generic, audit "settings: from the task prompt"; bound to a Project
  with a matching block, the clause first, then the block ("settings: from the
  task prompt and this Project"). Binding and clause are all a run takes from
  its prompt (the first-contact gate in `../../always-on.md`).

## 4. Settings across chats: the Claude Project route

**With the Projects tool (`../../state.md`, The Project backend), the
brain writes into the Project itself; the customer adds nothing by hand.**

- **At session start** (the first-contact gate in `../../always-on.md`),
  before the reply before the yes: read `<account-slug>/settings.md` by path;
  only if missing, search the Project for the project id. A doc carrying the
  live project id in its first lines is adopted: "Using your settings for
  <account> (project <id>) from this Project." Another id's doc is never
  applied (section 5). With none: "No saved settings in this Project, so I'm
  using generic starting values." Audit "state: from this Project" (or
  "state: none").
- **The save.** After a read-back: "I can save these settings to this
  Project, so every chat here starts with them. I'll write exactly the block
  above and nothing else; say yes to save." On the yes, one whole-doc write of
  `<account-slug>/settings.md` (read again first), then, the first time:
  "Saved to this Project as <account-slug>/settings.md; every chat here starts
  from it." Later settings batch into the next save.
- **Scheduled tasks bound to the Project** follow section 3 and
  `../../state.md` (Scheduled runs). **How a task gets its Project:** created
  from a chat inside it, fixed then and shown on the task's page (not in the
  edit dialog or the tool's record). Updating an existing task, never assert
  the binding: "The run reads your plan only if this task was created from
  this Project; its page shows which."
- The plan check-in (orientation, A5b) reads `<account-slug>/plan.md` the
  same way.

**Without the tool** (Claude chat outside a Project):

- **The offer.** After a read-back: "I can give you these settings as a
  small file to add to your Claude Project, so every chat there starts with
  them." On a yes, the file is the read-back block as last shown, named
  `<account-slug>-settings-<as-of date><letter>.md` (`../../state.md`, File
  names).
- **At session start**: a block headed "Your settings for <account> (project
  <id>)" in context (attached or pasted) with the live project id is adopted:
  "Using your settings for <account> (project <id>) from the attached file."
  ("from the settings you pasted"); another id, ask first (section 5). None:
  "No saved settings in this chat, so I'm using generic starting values; tell
  me any of yours and I'll use them." **Nothing is searched for.** Where
  Claude Projects exist, the reply before the yes adds: "Start this chat
  inside a Claude Project and I can save your settings and plan there."
- The plan check-in (orientation, A5b) reads an attached plan file.

## 5. One account at a time (multi-account)

Settings and plan are **keyed by project id**, never applied to another
project. A different live account than the block or plan in context: say so
and ask before reading (the first-contact gate in `../../always-on.md`, One
account at a time); yes reads the live account on generic values, no gives the
reconnect steps (orientation, A2). One Claude Project per account.

## 6. The vendor store (the future third backend)

The vendor backend (`../../state.md`) would store this same block unchanged.
