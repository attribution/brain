# Settings in conversation

The customer's settings for one account, set by saying so in any chat, read
back in one fixed block, carried into the scheduled-task prompts, and kept
across chats in the account's Claude Project, which the brain writes itself
when the session has the Projects tool. The settable
things are the briefing's beat 1 assumptions, named and keyed. Keys are
internal (the register rule in `../../always-on.md`): the customer sees the label, never the key.

## 1. The settings list

One line per item: key, label (the words on the surface), generic value,
validation. A value the customer set reads "(yours)"; a value they did not set
reads "(generic)". The generic values are the brain templates' (`brain-config.md`),
and the field each key maps to is named so the folder's setup file and the
block never disagree.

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
| `sales_cycle_days` | sales cycle | 90 days | a whole number of days, 1 to 365 | `sales_cycle_days` |
| `primary_goal` | goal | blended (no measure leads) | one of pipeline volume, won revenue, cost per deal, blended | `primary_goal` |
| `payback_target_months` | payback target | 12 months | a whole number of months, 1 to 60 | `payback_target_months` |
| `cost_per_opportunity_target` | cost-per-opportunity target | none | a dollar amount, $1 to $1,000,000, or none | `cpo_target` |
| `verdict_min_spend` | verdict minimum spend | $5,000 | a dollar amount, $0 to $1,000,000 | `zero_segment_test_spend_floor` |
| `deal_count_floor` | minimum deal count | 3 deals | a whole number, 1 to 50 | `deal_count_materiality_floor` |
| `opportunity_event` | opportunity event | the project's opportunity-created event, as detected | an event this project tracks | `opportunity_event` |
| `won_event` | won event | the project's deal-won event, as detected | an event this project tracks | `primary_conversion_event` |

**The goal (ecommerce).** What matters most right now, one of
five: **efficiency** (return on ad spend leads), **growth** (revenue and
orders lead; the return is a floor, not the verdict), **new customers** (the
cost to win a new customer and the first-time share lead), **repeat profit**
(repeat revenue and payback lead), or **blended**, the generic value. It is asked in beat 1 beside the target ("What
matters most right now: efficiency, growth, new customers, or repeat
profit. I'm using blended, a generic starting value.", a statement like
every beat 1 prompt), read back like every setting, carried in the task
prompt's clause ("goal growth") and in the Project file. Its effect is
bounded to three places: (a) the briefing's working / probably not working
framing names the goal's lead measure first and labels each line by it
(under growth, a line above the return floor, break-even, with its orders
rising is "working" even below its target; under efficiency, the
existing rules); (b) the brain's dashboard: its headline boxes follow it (efficiency:
ROAS first; growth: revenue, then orders; new customers: the cost to win a
new customer, then the first-time share, which needs the first-time read;
repeat profit: repeat revenue, from the first-time read; blended: revenue,
profit, ROAS, ad spend); (c) a scheduled run's summary line leads with the
goal's measure (weekly-pacing-review, The last line). **The decision
framework's tests and caps do not change with the goal**: a zero still
earns a test, the step cap still holds. The new-customer and repeat
measures come only from the first-time read, under `new-vs-returning-split`'s
rules (the customer-segment gate in `../../always-on.md`).

**The B2B goal.** The B2B brain asks the same question in its
own words, beside the payback target in beat 1: "What matters most right now:
pipeline volume, won revenue, or cost per deal. I'm using blended, a generic
starting value." **Pipeline volume** (deals entering the pipeline lead),
**won revenue** (revenue on won deals and the won-deal count lead), **cost
per deal** (the served cost per won deal and per opportunity lead), or
**blended**, the generic value. It is read back like every setting, carried
in the task prompt's clause ("goal won revenue") and in the Project file;
its effect is the briefing's framing only (section 4 names the goal's lead
measure first). The decision framework's tests and caps do not change with
it, and the B2B page does not read it yet. B2B says "your sales cycle"
wherever ecommerce says "settling horizon".

**Goals and targets.** The paid return target and the line
targets are the customer's goals. A line target ("PMax Brand runs at 4x",
"judge Meta Retargeting against 3x") replaces the paid return target for
that line only: the briefing labels a winner and a line under review
against **the line's own target** when one exists, and says whose target it
is ("above its own 4x target (yours)"); every other line reads against the
paid return target. The dashboard draws them as the return-against-target
band, only when they are the customer's (`../dashboard/SKILL.md`). A line target
compares the **served** return with the target, never a re-derived one
(the served-ratio rule in `../../always-on.md`).

**The judging measure is a setup, not an event name.** A leads
or awareness line, and a judging rule that adds a measure for named lines (the
keyword leak report's), is judged on a **setup**: the Attribution setup that
counts the measure, stored and printed as what it counts in the customer's
words, the setup's id, and its filter in their words: "Acme Corporate PMax
(judge on corporate gift forms, Attribution setup 9001, forms on the corporate
gifts page)". The setup's exact name goes in the audit line of every read made
on it ("view: Acme Corporate Form (9001)"). The settings block, the
read-back, the Project's settings doc and the task prompt's clause carry the
setup, and so does every skill that judges the line: the briefing, the
keyword leak report, the hand-off list, the dashboard's status words, the
weekly pacing review and the morning check. **A read that judges the line is
made on the stored setup:** its id as the read's view, no event passed (the
setup's own event and filter count it), scoped to the line; **never the bare
event on the session's view**, which counts that event everywhere on the site
(read that way, keywords with no corporate forms on the filtered setup
show "forms" and are "kept off by your form rule"). Reading the
stored setup is not a basis change: the customer chose it for that line
(the ask-then-write rule in `../../always-on.md`).

- **The customer names only an event** ("judge it on form submissions"): the
  brain finds the setups whose conversion event is that event (the views
  list), names each by what it counts and its filter, and asks which, in one
  line; with one, it names it and asks for the yes. The answer is stored as
  the setup.
- **No setup carries the event:** the bare event is stored with its caveat in
  the setting itself, "Acme Corporate PMax (judge on every Form Submitted on
  the site; no Attribution setup counts only these forms yet)"; the caveat is
  printed wherever the line is judged, and the read-back line adds one
  sentence: "Your Attribution admin can create a setup that counts only these
  forms; when one exists, I'll offer to switch to it." When a later read-back
  finds a setup carrying that event, it offers the switch through the gate,
  naming the setup.
- **A bare event saved before 1.1.1 (the 1.1.0 migration).** A settings doc
  or a task clause from 1.1.0 holds "judge on <event>" (an event name, or
  plain words for one). **On the first read of such a doc or clause in a
  chat**, the brain runs the names-only-an-event path above once: it lists the
  setups that carry the event (the views list), names each by what it counts
  and its filter, and asks which one, in one line (in the first briefing's
  beat 1 close as one of its prompts, a statement like every prompt there:
  "The Attribution setup that should judge <line>: <setup>, or <setup>.";
  or as the closing line of the first analysis that judges the line); on the answer it shows the read-back with the setup and stores it
  through the gate (the Project's settings doc, or the file offer without the
  tool), and then offers the task-clause update for every task whose prompt
  names the project (section 3's update offer, the change rule: show,
  then wait for yes). It asks once per session per line; "not now", or no
  answer, leaves it asked. **Until the customer answers,** the bare event is
  used with its caveat printed wherever the line is judged ("judged on every
  Form Submitted on the site until you pick the setup that counts only these
  forms"). **A scheduled run never asks:** it judges the line on the bare
  event with the caveat, and names the open question under "Anything that
  needs me" and in its audit line ("open: which Attribution setup judges Acme
  Corporate PMax; your next chat will ask"), never in its one-line summary
  and never as a write.

A setting changes a basis the brain chose, so the change is the customer's
(the ask-then-write rule in `../../always-on.md`: a human-chosen basis, attributed as such, "per your
setting"). The revenue setting is the one item that is never changed by
saying so: a different revenue setting is a different view, and a read on a
view whose revenue setting differs is a basis change the brain asks about
first.

## 1b. The objective (ecommerce)

The objective replaces the single target as what the brain optimizes against
(the briefing asks for it, or proposes one, right after the
identity yes: `../briefing/SKILL.md`, The objective). It is the goal plus these
items, each "(yours)" or "(generic)", read back, validated and saved like every
setting. Four of its parts are items of the list above, kept where they are:
the **goal**, the all-year **paid floor** (the paid return target), the **line
targets** (now with an optional range) and the **purpose-tagged lines** (the
leads or awareness lines, each with its judging measure). The rest are new:

| Key | Label | Generic value | Validation | Setup-file field |
|---|---|---|---|---|
| `blended_floor` | blended floor | none (all-channel ROAS is compared with nothing) | a number of times spend, 0.1x to 20x | `objective.blended_floor` |
| `periods` | periods | none (one all-year period on the values above) | a list of "<name>, <month> to <month> (peak, when the customer or the confirmed proposal calls it the peak): blended floor <n>x, paid floor <n>x, <line> expected <a>x to <b>x, step cap <n>%, spend ceiling $<n> a month (or for the period)", each part optional; every return 0.1x to 20x, a range low at or under high, step cap 1% to 100%, the ceiling a dollar amount, and no month in two periods | `objective.periods` |
| `new_customer_allowance` | new-customer allowance | none | a number of times spend, 0.1x to 20x, at or under the paid floor in force | `objective.new_customer_allowance` |
| `new_customer_share` | new-customer share line | 50% | a percentage, 1% to 100% | `objective.new_customer_share` |
| `order_type_allocations` | order-type allocations | none | a list of "<n>% of <line> to marketing", the line one of the order-type lines, 0% to 100% | `objective.order_type_allocations` |
| `never_touch_lines` | never-touch lines | none | a list of lines this account's tree serves | `objective.never_touch_lines` |
| `ramp_band` | ramp band | 10% | a percentage, 1% to 100% | `objective.ramp_band` |

**The pairing rule.** Every output that compares a return with a target
uses the matching pair, never another:

- **all-channel ROAS** (served) against the **blended floor** of the period in
  force (else the all-year blended floor; with none, against nothing);
- **the return on paid alone** (the paid rows' revenue over their spend, the
  brain's calculation, as the dashboard's "Return on paid alone") against the
  **paid floor** of the period in force (else the paid return target);
- **a line** (served ROAS) against **its own target** when one exists (a
  range's low end; the high end printed beside it as "(expected 4x to 6x)",
  context only, never a verdict), else the period's paid floor, else the paid
  return target.

The period in force is the one whose months hold the window's end. A setting
said with a period ("paid 2x floor in the off-season") lands in that period
only; one said without a period lands in the all-year values.

**The allowance.** A channel whose first-time share of revenue (the
first-time purchasers read's served share, `new-vs-returning-split`'s rules,
the customer-segment gate in `../../always-on.md`) is at or above the new-customer share line (50%, generic
until set) is judged against the new-customer allowance instead of the paid
floor, and says so ("judged on the 1.5x new-customer allowance (yours): 64.2%
of its revenue is first-time"). Channel level only, never pushed down to its
campaigns. Without the first-time read in the session, no channel gets the
allowance, and the line says so once.

**Allocations.** An order-type allocation ("30% of Draft Orders to
marketing") is a disclosed calculation **beside** the served figure, never
inside it: the served row stays as served, and one line under it gives the
allocated share by the code tool, labeled the brain's calculation with its
inputs ("30% of Draft Orders' $12,400.00 is $3,720.00, the brain's
calculation"); on a local surface, "not calculated". It never changes a
served total, ROAS or profit.

**Step cap per period and the spend ceiling.** A period's step cap replaces
the all-year step cap while it is in force. The spend ceiling bounds the
increase list (`../briefing/SKILL.md`, Optimizing against the objective): the sum of
proposed increases (code tool) stops at it, and a line held back by it says
so. **Fences:** a never-touch line is never on any action list (it is named
once as fenced, with whose fence it is); a purpose-tagged line is judged only
on its own measure (unchanged).

**The objective block, read back.** After the settings block, in the same
reply, whenever the objective changed or was confirmed, in this fixed shape,
the ecommerce brain only:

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

**The ramp band.** Under the growth goal in a peak period, a line the
customer ramped is read on its latest complete week against the week before
(`../briefing/references/growth-goal.md`, Ramping): inside the band either way its orders held,
above it they improved, below it they fell. The renderer applies it and every
ramping line names it with whose it is ("latest week orders 25.2 to 27.2
(held, within 10%, generic)"). Set by saying so ("call it held within 15%"),
read back as "ramp band: 15% (yours)", validated like the other percentages
(1% to 100%), and carried to the page in the data file's settings values
(`ramp_band`).

One period line per period, in calendar order from January; none when no
period is set. **The leads or awareness lines print once:** in
the settings block, with their setups; the fences line refers to them ("lines
judged on their own measure: the leads or awareness lines above") and never
repeats them, in the reply and in the Project's settings doc alike.

**The peak flag on a saved period (the 1.1.0 migration).** A period
is the peak when it carries the flag (the read-back's "(peak)"; the proposal
road's season item sets it on the period it proposes). A period line saved
before 1.1.1 carries no flag: one whose name is "peak" (any case) is read as
the peak, and the read-back prints "(peak)". On the first session that reads
a flagless doc (its period lines all without "(peak)"), the brain says so in
one line and offers the flag through the gate with the next save, never a
write of its own: "I'm treating your September to December period as the
peak; say so if another one is." With no period named "peak", none is the
peak, and the line is "None of your periods is marked as your peak; say which
one is, if any." A yes, or the next save, writes "(peak)" on that period line.

**Every value its own label.** Any objective item whose value
came from the customer's words is "(yours)" everywhere it is printed: the
settings block, the objective block, beat 2's prose, the audit line and the
Project's settings doc. Only an item the customer did not touch is
"(generic)", and a proposal not yet confirmed is "(proposed)". The all-year
line carries one label per value, since its three values can come from
different places (never "all year: blended floor 2.5x; paid
floor 2x; step cap 25% (generic)" when the floors are the customer's
own). A period line carries one
label at its end: every value on it is the customer's (or every one
proposed). Floors the customer sets once, without a period, are the all-year
values and read "(yours)" on the all-year line and wherever a period line
repeats them. The B2B brain has no objective block: its objective question maps onto its own items (goal, payback target,
cost-per-opportunity target), read back in its settings block.

## 2. Setting by saying so

At any point in a chat the customer can set any item in plain words: "my
target is 3x", "assumption 6 is 3x" (the number in this session's beat 1
list), "Draft Orders are orders", "PMax Corporate runs for leads, judge it on
form submissions", "my tracking alert line is 15%". The brain:

1. Maps the words to one item (by label, by assumption number, or by the
   shape of the sentence). When the words fit two items, it names both and
   asks which, in one line.
2. Validates the value against the item's rule. **An invalid value gets one
   line and changes nothing:** "I can't use 300x as your paid return target:
   it takes a number from 0.1x to 20x. Your target stays 2.5x (generic)." A
   line or event the account does not serve is invalid the same way ("I don't
   see a line called PMax Corproate in this account; the closest is PMax
   Corporate. Did you mean that one?").
3. Confirms in the **read-back block**, exactly this shape, every item listed,
   yours or generic, in the list's order (the account's brain only):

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

   **The B2B block** carries its own items, in this order,
   every one listed, yours or generic, the same way (a customer's answers are recorded in
   this block, never in one audit clause):

   ```
   Your settings for <account> (project <id>):
   - revenue setting: <the revenue setting's name> (set in Attribution)
   - sales cycle: <n> days (<yours | generic>)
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
4. Uses the new values for the rest of the session: every later read,
   verdict, label, test date and plan uses them, and **every audit line that
   cites a setting carries "(yours)" or "(generic)"** ("paid return target 3x
   (yours)"; "tracking alert line 25% (generic)").
   **The audit line's settings field names the source first.**
   Each output's audit line carries one settings field, its source in one of
   five fixed wordings, then the items that are the customer's: "Settings:
   from this Project; yours: paid return target 3x (yours), order-type lines
   Draft Orders (yours)". The five: "from this Project", "from the attached
   file", "from the task prompt", "said in this chat", "generic (none
   saved)". Settings said in this chat on top of a Project's block read
   "from this Project and said in this chat"; a scheduled run with a clause
   and a Project block, "from the task prompt and this Project" (section 3).

**A change mid-briefing.** At beat 1's pause a setting is a reply like any
other: beat 2 opens with the read-back block, then "Because of your reply:"
names what the change moved, then sections 4-7 on the new value. The block
is not a question; beat 2's one question stays section 7's heading.

**A change after the plan.** The read-back block, then the plan **re-stated
on the new value**: every item the change touches is shown again with what
changed ("The Meta prospecting test now reads against 3x: it was above 2.5x
and is below 3x, so it moves from watch to review."), every item it doesn't
touch is named as unchanged in one line. Nothing is written: the updated
plan is offered through the gate, saved to the Project's plan doc with the
Projects tool, or as a file to keep without it.

**Standing instructions are not settings.** "Never use All Revenue" is a
standing instruction (the ask-then-write rule in `../../always-on.md`): obeyed all session and offered for
keeping. It is not one of the items and never appears in the block.

## 3. Settings in the scheduled-task prompts

A scheduled task's prompt carries a **settings clause** after the binding,
holding only the items the customer set (generic values are never written):

> For Acme (project 1234); settings: target 3x; summary channels All Google,
> Paid Traffic; Draft Orders are orders; leads lines: Acme Corporate PMax -
> SA (judge on corporate gift forms, Attribution setup 9001, forms on the
> corporate gifts page). Morning check: what is running, what is due,
> anything that needs me, and last complete week against the week before.

The clause's words, one per item set, separated by semicolons: "target <n>x"
(the paid return target, which is the all-year paid floor: one item, one word;
"paid floor" is written only inside a period's part);
"<line> target <n>x" (one per line);
"settling horizon <n> days" (B2B: "sales cycle <n> days"); "goal <efficiency |
growth | new customers | repeat profit>" (B2B: "goal <pipeline volume | won
revenue | cost per deal>"; blended, the generic value, is never written); "verdict minimum spend $<n>"; "review line a
$<n> loss"; "cut-candidate line a $<n> loss"; "tracking alert line <n>%";
"summary channels <names>"; "<line> are orders" (one per line); "leads lines:
<line> (judge on <setup>)" (several joined by commas; the setup as section 1
stores it, never a bare event name); "step cap <n>%";
"test window <n> days"; "AI assistant names <names>"; the objective:
"blended floor <n>x"; "period <name> <Mon>-<Mon>: blended floor <n>x, paid
floor <n>x, <line> <a>x to <b>x, step cap <n>%, ceiling $<n> a month" (one
per period, its parts joined by commas; "period <name> <Mon>-<Mon> peak: ..."
for the peak); "new-customer allowance <n>x at
<n>%"; "<n>% of <line> to marketing"; "never touch <line>"; B2B: "minimum deal count
<n>", "opportunity event <name>", "won event <name>", "payback target <n>
months", "cost-per-opportunity target $<n>". With no item set the
prompt has no clause and keeps its first form ("For <account> (project
<id>): morning check: ...").

- **On create** (the create-on-yes path, weekly-pacing-review), the brain
  writes the clause from this session's settings, and the one-line proposal
  shows the prompt with it.
- **When a setting changes and tasks may exist.** Right after the read-back, before anything else is said
  about schedules, the brain **lists the existing tasks** the same way the
  create path does (the scheduling tool's list, every task whose
  prompt names this project, by its name). Then:
  - **Tasks found:** show, then wait for yes (the ask-then-write rule in `../../always-on.md`):
    each task's name, cadence, time and notification setting with its
    prompt now and after, then one question naming the change: "Shall I
    update the morning check and the weekly briefing to use 3x and Draft
    Orders as orders?" Listing them changes nothing; the turn that offers
    calls the listing tool only, and its audit line says so ("tasks: listed
    2; no change"). It updates them on a yes to that change (the change rule:
    never an existing task changed without naming the change), each
    prompt's clause rewritten with the new values and nothing else in the
    prompt touched.
  - **None found:** no update line; the schedule offer stays the ordinary
    one.
  - **No scheduling tool in the session:** it cannot list them, so it says
    so in one line and gives the new prompt text and the app's steps to edit
    each task ("If you have scheduled checks for this account, here is the
    new prompt to paste into each.").
  - **The closing's schedule line reflects what exists**, never the offer to
    set up a task that already exists: after an update, "Your morning check
    and weekly briefing will use these settings from their next run."; when
    they say no, "You already have the morning check and the weekly briefing;
    they keep their old settings until you update them."; only with no task
    found, the ordinary offer ("say the word and I will set it up.").
- **One word per item (the migration rule).**
  The all-year paid floor is the paid return target, written "target <n>x".
  A 1.1.0 prompt that carries "paid floor <n>x" outside a period part is read
  as "target <n>x"; one that carries both reads the "target" value and its
  run says so in one line ("your task prompt names the paid target twice;
  I used target 2x"), proposed, not written. The next settings change that
  updates the task's clause (section 3's update offer, shown before and
  after) writes the one word, "target <n>x", and drops the other.
- **A scheduled run reads its clause as the settings in force,** items not
  named in it at their generic value, and says so in its audit line:
  "settings: from the task prompt". A task bound to a Claude Project that
  also carries a matching settings block takes the clause first and the
  block for anything the clause doesn't name ("settings: from the task prompt
  and this Project"). The binding and the settings clause are the two things a
  scheduled run takes from its prompt (the first-contact gate in `../../always-on.md`).

## 4. Settings across chats: the Claude Project route

**With the Projects tool (`../../state.md`, The Project backend), the
brain writes into the Project itself; the customer adds nothing by hand.**

- **At session start** (the first-contact gate in `../../always-on.md`), before the reply before the yes:
  read `<account-slug>/settings.md` by path, and only when that path is
  missing, search the Project for the project id. A doc whose first lines
  carry the live project id is adopted, and the reply before the yes says
  "Using your settings for <account> (project <id>) from this Project." A doc
  for another id is never applied (section 5). With no doc: "No saved
  settings in this Project, so I'm using generic starting values." The first
  read's audit line says "state: from this Project" (or "state: none" when
  neither doc was found).
- **The save.** After a read-back (section 2), one statement: "I can save
  these settings to this Project, so every chat here starts with them. I'll
  write exactly the block above and nothing else; say yes to save." On the
  yes, one whole-doc write of `<account-slug>/settings.md` (read again first),
  then, the first time in the session: "Saved to this Project as
  acme/settings.md; every chat here starts from it." Settings said again
  later in the session are batched into the next save, never one write per
  setting.
- **Scheduled tasks bound to the Project** take their settings as section 3
  says, and their re-checks as `../../state.md` says (Scheduled runs). **How a
  task gets its Project:** create the task
  from a chat inside the account's Project; its Project is fixed at creation
  and shown on the task's page (the edit dialog has no Project field, and the
  scheduling tool's record carries none). A task the brain creates from a
  Project chat inherits the Project, so its preview may say the run reads the
  plan. When the brain updates an existing task's prompt it never asserts the
  binding: "The run reads your plan only if this task was created from this
  Project; its page shows which."
- The plan check-in (orientation, A5b) reads `<account-slug>/plan.md` the
  same way.

**Without the tool** (Claude chat outside a Project), the route without the Project backend
stands, and the customer carries the block themselves:

- **The offer.** After a read-back in chat, one line: "I can give you these
  settings as a small file to add to your Claude Project, so every chat there
  starts with them." On a yes the file is the read-back block exactly as last
  shown (that block is its preview), named `<account-slug>-settings-<as-of
  date><letter>.md` (`../../state.md`, File names:
  `acme-settings-2026-10-08a.md`; the block inside carries the project id). The plan file is the other document the customer keeps.
- **At session start**: a block headed "Your settings for <account> (project
  <id>)" already in the context, from an attached file or a paste, whose
  project id matches the live connection is adopted: "Using your settings for
  <account> (project <id>) from the attached file." ("from the settings you
  pasted"). If the id does not match, the brain says so and asks before
  reading (section 5). With no block: "No saved settings in this chat, so I'm
  using generic starting values; tell me any of yours and I'll use them."
  **Nothing is searched for:** the block is read only from what the context
  already carries. On a surface that has Claude Projects, the reply before
  the yes adds: "Start this chat inside a Claude Project and I can save your
  settings and plan there."
- The plan check-in (orientation, A5b) reads an attached plan file.

## 5. One account at a time (multi-account)

The settings block and the plan are **keyed by project id** and never applied
to another project. When the live connection reads a different account than
a block or plan in context, the brain says so and asks before reading, never
switching silently:

> Your settings in this chat are for **Acme (project 1234)**, but Attribution
> is connected as **Beta Goods (project 5678)**. I won't use them for Beta
> Goods.

That line opens the reply in place of the connection line; the reply still
ends on the question: "Is Beta Goods (project 5678) the account you
want to analyze? Say yes and I'll study your marketing and give you one
briefing."

On a yes it reads the live account on the generic values (and the plan for
the other account is not checked); on a no, the reconnect steps (orientation,
A2). For people with several accounts: one Claude Project per account, each
with its own settings file, plan file and scheduled tasks.

## 6. The vendor store (the future third backend)

The state interface's vendor backend (`../../state.md`) reads and writes this same block as the
setup document's content: the block stays the one format, and this route is
replaced without a change to what the customer sees except that saving
works (`../../state.md`).
