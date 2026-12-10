# DTC Ecommerce Brain Config

> This file is a **forkable TEMPLATE**. Placeholders for project-specific
> fields. Defaults for the rest. Every default that *shapes a
> recommendation, verdict, escalation, or interpretation of money* carries
> a loud `> NOTE — Generic DTC default` marker per the loud-defaults rule — when
> a skill uses a still-marked value, it discloses the reliance in its
> output (see `../../output-formatting.md`).
>
> Detected values for the connected project live in the customer's setup
> (the folder's setup file or the Project's settings doc, `../../state.md`),
> written by the brain after the customer's yes. Re-detect for your project
> with `get_project_context` and `list_event_names` at install time
> (the models come back with the project context). Never commit detected values
> to the public template — project IDs, view IDs, and event names are
> customer-specific topology.

---

## File format

- format_version:             `1`   <!-- the setup file's format; a local setup file without it is format 0, read as it is and offered for updating through the gate (../../state.md) -->

## Project binding (re-detect at install)

- project_id:                 `<your_project_id>`
- default_view_id:            `<your_default_view_id>`
- primary_conversion_event:   `<your_primary_event_name>`
- primary_attribution_model:  `<linear | first_touch | last_touch | time_decay | position_based>`
- lookback_window:            `<from default view, e.g. 30 days; backward views only - not applicable on a forward view>`
- currency:                   `<from project, else USD>`
- look_forward_view_id:       `<your_look_forward_marketer_spend_view_id>`

  > NOTE — Binding field for the cohort / payback family. `cohort-payback-review` runs `get_cohort_report` ONLY on a
  > **look-forward (Marketer Spend) view** — on a backward view the report is
  > a wrong hybrid, so the skill refuses. This placeholder is **NOT a usable
  > value**: while it is unset, the cohort/payback family stops and says the
  > brain is not bound to a look-forward view — an
  > independent layer from the refuse-on-backward direction check. Detect your
  > look-forward view's ID with `list_project_views` (the view whose
  > `attribution_type` is `forward`); the brain saves it to the customer's
  > setup after their yes, never here.

  > NOTE — Currency may not be detectable from `get_project_context`. If
  > absent, set explicitly. Every dollar interpretation in the brain
  > assumes this value. Carries the loud marker because it shapes the
  > interpretation of money.

---

## Manual rollup channels (project-specific — declare yours)

- manual_rollup_channels:     `[]`   <!-- declare per project; see NOTE -->

  > NOTE — **Project-specific; you MUST declare your aggregation channels
  > here.** A manual rollup / aggregation channel re-slices spend already
  > counted under a real channel (e.g. an "all paid" or "all <platform>"
  > bucket whose Spend equals a real channel's Spend or the server Total).
  > **Undeclared rollups silently DOUBLE-COUNT** in every leaf-walking skill
  > (profit-leak-finder, budget-reallocation-grounded,
  > winning-creative-amplifier, ai-referral-tracker, and
  > weekly-pacing-review's movers): the no-parent-double-count check does NOT
  > catch this, because the rollup and the real channel are BOTH terminal
  > leaves at the top level (cross-channel overlap, not parent/child). The MCP
  > flags `Type: manual` but does NOT definitively mark a spend-re-slicer;
  > orientation flags suspects, but YOU declare the actual rollup channel
  > names here (exact strings as they appear in the filter tree). A
  > customer's own (their summary channels) live in their setup, saved after
  > their yes; an empty list here means "none declared" — skills note they are not excluding any rollup.

---

## Category vocabulary (matched as patterns against the project's real names)

- ai_engines:                 `[ "ChatGPT", "GPT", "OpenAI", "Perplexity", "Gemini", "Bard", "Copilot", "Claude", "Anthropic" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business. The
  > AI-referral **engine list** `ai-referral-tracker` matches **as patterns**
  > (case-insensitive substring) against the project's ACTUAL channel and
  > source names in the filter tree — NOT an exact match on a literal "AI
  > Referral" parent. So an AI subtree named "AI Sources" / "LLM Traffic" is
  > still found, and a sub-source like `chatgpt.com` or `utm_source=perplexity`
  > matches. **Extend** this list with any engine you track. Skills disclose
  > reliance on the default list (the customer-vocabulary rule in `../orientation/SKILL.md`).

- platform_aliases:           (map of platform name → match patterns)
    - Meta:                   `[ "meta", "facebook", "fb" ]`
    - Google:                 `[ "google", "adwords", "gads" ]`
    - TikTok:                 `[ "tiktok" ]`
    - X:                      `[ "twitter", "x ads" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business.
  > `platform-vs-attributed-credit-check` resolves a pasted platform (e.g.
  > "Meta") to the project's ACTUAL channel name by matching these patterns
  > **against the live filter-tree channel names** — NOT a hardcoded alias. On
  > the demo the "Meta" patterns match a channel literally named "Facebook";
  > on a real project they match "Meta Ads: <brand> - <currency>". If the
  > patterns match **no** channel or **more than one**, the skill **confirms
  > with the buyer** against the real channel list instead of guessing.
  > **Extend** the map for any platform you run (Pinterest, Snapchat, etc.).


- search_channel_patterns:    `[ "Search", "Google Ads", "Bing", "Microsoft Ads", "SEM", "PPC" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business.
  > `keyword-leak-report` and the briefing's keyword offer find your search
  > channels by matching these **as patterns** (case-insensitive substring)
  > against the project's ACTUAL channel and campaign names. A match is a
  > candidate, not a fact: when a channel mixes search with other campaign
  > types, or nothing matches, the skill confirms with you against the real
  > channel list (the no-semantics rule in `../../always-on.md`). **Extend** it with your own names.

---

## North star

- primary_metric:             `attributed_profit_after_media_spend_net_of_refunds`

  > NOTE — This is what the brain actually measures: the MCP's
  > server-computed `Profit (loss)` column = Revenue − Spend (gross),
  > with refund netting handled inside the revenue group. It is **NOT
  > contribution margin** — the brain does not net delivery /
  > payment-processing / returns-provision costs (not in the returned
  > data; computing them would violate no-math).
  > Generic DTC default, NOT derived from your business. Reference only:
  > read by no skill. Other North Stars a buyer may record: revenue, new
  > customers, aMER.

---

## Decision rules

- materiality_floor:          `$25`

  > NOTE — Generic DTC default, NOT derived from your business. A LOW
  > materiality floor: profit-leak-finder uses it to flag which leaves are
  > big enough to highlight as "material spend, zero return." It does NOT
  > gate which leaves surface — every negative-profit leaf surfaces by rank, so a mis-scaled floor cannot hide a leak. Tune to the
  > smallest ad-unit spend you'd bother acting on.

- kill_loss_threshold:        `-$500 net over the read's date range`

  > NOTE — Generic DTC default, NOT derived from your business. An
  > ACTION-LABEL threshold: in profit-leak-finder a surfaced leak with
  > Profit (loss) at or below this is LABELED **recommend-cut**. Measured
  > over the read's date range: the lookback window is not a measurement
  > period and does not apply on a forward view. It labels,
  > it does NOT gate — every negative leaf surfaces by rank regardless. The default is large and may label nothing on a small-leaf
  > account (the leaks still surface); tune to YOUR account's leaf scale.

- fix_loss_threshold:         `-$100 net over the read's date range`

  > NOTE — Generic DTC default, NOT derived from your business. An
  > ACTION-LABEL boundary: a surfaced leak between this and
  > `kill_loss_threshold` is labeled **review** rather than recommend-cut.
  > Like `kill_loss_threshold`, it labels but does NOT gate surfacing. Must
  > be less negative than `kill_loss_threshold`; the skill surfaces an
  > error if it isn't. Tune to your scale.

- scale_profit_floor:         `$500`

  > NOTE — Generic DTC default, NOT derived from your business. A
  > loud-marked **context label, NOT a surfacing gate**: winning-creative-
  > amplifier surfaces paid (Spend > 0) winners ranked by Profit (loss)
  > best-first regardless of this value, and uses it only to flag which
  > winners are more compelling (higher per-leaf profit). Tune to your
  > sense of a "strong" winner.

- scale_spend_ceiling:        `$2,000`

  > NOTE — **RETIRED as a surfacing gate.** A "low spend = room to
  > scale" gate causes the inversion — it surfaces $0 unbuyable motions
  > and excludes genuinely-scaled paid winners. winning-creative-amplifier
  > does not gate on this; scaling pace is governed by
  > `max_spend_shift_per_period`. Kept only as an optional pace reference.
  > Generic DTC default, NOT derived from your business.

- scale_min_conversions:      `5`

  > NOTE — Generic DTC default, NOT derived from your business. A
  > loud-marked **context label, NOT a surfacing gate**: a winner is more
  > trustworthy with more conversions (signal over noise), but the value
  > does not decide which leaves surface (rank-based). Tune to
  > the conversions floor that distinguishes signal from noise for you.
  >
  > **ROAS is read, never derived:** `get_dashboard_report` serves ROAS
  > today; computing `Revenue / Spend` in the skill would violate
  > no-math, so read the served column, never re-derive it.
  > winning-creative ranks on the returned Profit (loss) column, then applies
  > **ROAS-vs-target as a filter-and-label on top** (see `per_channel_targets`
  > below), not as a rank replacement. The former `scale_roas_threshold` is
  > **retired** — `per_channel_targets` is the single ROAS-target source of
  > truth.

- max_spend_shift_per_period: `25%`

  > NOTE — Generic DTC default, NOT derived from your business. Tune to
  > your risk tolerance. Bounds aggressiveness of the aggressive /
  > moderate / hold scenarios in budget-reallocation-grounded.

- test_moved_threshold:       `20%`

  > NOTE - Generic DTC default, NOT derived from your business. How far an
  > experiment's adjudicating metric must fall below (or rise above) its
  > recorded baseline before the test counts as having moved it (the decision
  > framework's pre-committed decision rule, DF-TEST). Each test records its own
  > threshold when it is written to the plan ledger; this supplies the
  > default, and a per-test override is disclosed in the entry. The change is
  > computed by the code tool, never by hand. Tune to how much noise your
  > outcomes carry.

- long_read_test_window_days: `14`
- long_read_days:             `30`

  > NOTE - Generic DTC default, NOT derived from your business. A
  > test fired by a read longer than `long_read_days` (the keyword leak
  > report's long window) runs `long_read_test_window_days` plus the settling
  > horizon, against the same number of days before the pause (DF-TEST). Your
  > own test window, when you set one, replaces it.

- decision_framework:         `../../decision-framework.md`

  > NOTE - Generic DTC default, NOT derived from your business. The decision
  > framework every prescription cites by section ID ("per DF-TEST"): the
  > generic core in `../../decision-framework.md` plus this brain's overrides in
  > `../../brains/dtc-ecommerce/decision-framework.md`. While this still carries the
  > marker, outputs disclose that their prescriptions rest on the generic
  > framework. To use your own, ask Claude to check your framework file
  > against the four swap requirements and to use it; the brain saves the
  > choice to your setup after your yes. Maintainers can also run
  > `npm run validate-framework` (source repository only). The contract is in
  > `../../decision-framework.md`, "Replacing this framework". The framework's
  > numbers stay in this file.

---

## DTC specifics

### Variable costs — OUT OF SCOPE in the MVP (buyer reference only)

> NOTE — OUT OF SCOPE. **No skill applies these fields.** The brain
> operates on the MCP's gross `Profit (loss)` column (Revenue − Spend);
> it does NOT compute contribution margin, because delivery /
> payment-processing / returns-provision costs are not in the returned
> data and deriving them would violate no-math.
> The values below are kept for your own reference and for a future
> version that nets such costs — they shape no recommendation, verdict,
> or number the brain produces today. Do not read any brain output as
> margin-aware; it is gross attributed profit after media spend.

- delivery:                   `true`    # reference only — applied by no skill
- payment_processing:         `3.0%`    # reference only — applied by no skill
- returns_provision:          `5.0%`    # reference only — applied by no skill

### Refund / return revenue adjustment

- refund_return_adjustment:
    - enabled:                `false`
    - window_days:            `null`

  > NOTE — Default disabled, and applied by NO shipped skill in the MVP.
  > Refund netting today happens only inside the view's revenue group
  > (server-side), not via this field. Kept for a future skill that nets
  > returns out of attributed revenue explicitly; until one ships, this
  > toggle shapes nothing the brain produces.

### Goal

- primary_goal:               `blended`

  > NOTE — Generic default. One of efficiency (return on ad spend leads),
  > growth (revenue and orders lead; return is a floor, not the verdict),
  > new customers (the cost to win a new customer and the first-time share
  > lead), repeat profit (repeat revenue and payback lead), or blended (no
  > measure leads). It orders the briefing's working / not working framing,
  > the dashboard's headline boxes and the scheduled-run summary line
  > (`../../settings.md`); the decision framework's tests and caps do not
  > change with it.

### The objective

- objective:
    - blended_floor:          `null`
    - periods:                `[]`   <!-- "<name>, <month> to <month>: blended floor <n>x, paid floor <n>x, <line> expected <a>x to <b>x, step cap <n>%, spend ceiling $<n> a month" -->
    - new_customer_allowance: `null`
    - new_customer_share:     `50%`
    - order_type_allocations: `[]`   <!-- "<n>% of <line> to marketing", a line in order_subtypes -->
    - never_touch_lines:      `[]`
    - ramp_band:              `10%`

  > NOTE — Generic DTC default, NOT derived from your business. The
  > objective is what the brain optimizes against (`../../settings.md`,
  > section 1b): all-channel ROAS is compared with the blended floor, the
  > return on paid alone with the paid floor (`blanket_roas` below, or a
  > period's own), a line with its own target. With none of these set, the
  > blended floor is none and every period is the all-year one. The
  > new-customer share line (50%) is the first-time share at which a channel
  > is judged on the new-customer allowance, when one is set. The briefing
  > asks for the objective after the identity yes, or proposes one from your
  > data; a statement it cannot map is kept in your words, in prose only.
  > The ramp band (10%) is the band a ramped line's latest week of orders is
  > read in, under the growth goal in a peak period: inside it they held.

### Per-channel ROAS targets

- per_channel_targets:
    - blanket_roas:           `2.5`

      > NOTE — Generic DTC default, NOT derived from your business.
      > **ACTIVE:** `profit-leak-finder` reads this as its second Stage-1
      > surfacing signal (a leaf whose served ROAS is below its resolved
      > target surfaces even when profitable, labeled *review (below ROAS
      > target)*), and `winning-creative-amplifier` reads it as a
      > filter-and-label over its profit-best-first rank (surfacing paid
      > winners **above** target). Both compare the **server-served** ROAS
      > against this target — a comparison of two known values — and **never
      > recompute** ROAS. Because it shapes what surfaces
      > and how leaves are labeled, skills **disclose reliance** on this
      > default until you tune it. Per-channel ROAS targets
      > are a deep opinion (prospecting vs retargeting, paid social vs search,
      > brand vs non-brand). Override per channel in the `overrides` map below
      > — the blanket value applies only where no override exists.

    - overrides:              `{}`

      ```
      # Example shape (uncomment and tune):
      # overrides:
      #   "Google":      4.0
      #   "Facebook":    2.8
      #   "AI Referral": 1.5
      ```

---

## New and repeat customers

New-vs-returning questions are answered by `new-vs-returning-split`, on
Attribution's first-time purchasers report: the report decides first-time
status itself (a visitor's first event carrying revenue in the view's revenue
group), so this brain carries no `new_customer_event` or `all_orders_event`
field, and no conversion event stands in for the split.

- first_time_credit_floor:    `1.0`

  > NOTE — Generic DTC default, NOT derived from your business. The least
  > first-time conversion credit a channel needs before
  > `new-vs-returning-split` reads its CAC (New) or First-Time ROAS. Those
  > are server-computed off **fractional** credit, so a sliver of credit
  > yields an absurd cost per new customer (an arithmetic artifact, not a
  > finding). Below the floor the channel's two ratios are not
  > read; its first-time revenue and conversions still are. Tune it to the
  > smallest count you would act on.

---

## Cadence

- weekly_review_day:          `Monday`
- alert_variance_threshold:   `15%`

  > NOTE — Generic DTC default, NOT derived from your business. Tune to
  > the variance you'd actually escalate. Gates what becomes an alert in
  > weekly-pacing-review.

- unknown_source_alert_share: `0.25`

  > NOTE — Generic DTC default, NOT derived from your business (the
  > same generic value as the B2B brain, so both brains state one line).
  > When the share of the primary event's conversions with no channel
  > attached exceeds this, the tracking disclosure is prominent and fixing
  > tracking leads the next steps (the register rule in `../../always-on.md`). A disclosure trigger,
  > never a verdict. Said to the customer as "25%, a generic starting value".

- conversion_settling_days:   `7`

  > NOTE — Generic DTC default, NOT derived from your business. Tune to
  > your conversion lag — how long after a period closes its attributed
  > conversions and revenue keep firming up. This is the **forward**
  > conversion-settling assumption, distinct from the attribution
  > `lookback_window` (the **backward** credit horizon). weekly-pacing-
  > review uses it to label a recent week's delta provisional vs settled
  > (a complete window younger than this is shown but flagged provisional;
  > at or beyond it, the delta is settled).

---

## Your business (the customer's own words, saved only through the gate)

Filled in the local setup file, never here, and only after the customer has
seen the exact entry and said yes (`../../config-resolution/remembering-is-writing.md`, Remembering is
writing). Each entry is in the customer's words, dated. Empty by default.

- business_goals:             `[]`   <!-- e.g. "hold paid return at 3x through Q4" -->
- seasonal_plan:              `[]`   <!-- e.g. "holiday push Nov 15 - Dec 20" -->
- standing_instructions:      `[]`   <!-- e.g. "never use All Revenue"; obeyed all session, named in the briefing's assumptions -->
- judging_rules:              `[]`   <!-- e.g. "corporate keywords: leads count too"; the keyword leak report honours them -->
- line_purposes:              `[]`   <!-- "<line>: awareness | lead | revenue | retention, judged on <the measure you name>", in your words; the measure is stored as a setup (what it counts, the Attribution setup's id, its filter), a bare event only when no setup carries it, with its caveat; an awareness or lead line never enters a pause test on a revenue zero -->
- order_subtypes:             `[]`   <!-- customer-confirmed lines that are a kind of order inside the money event (e.g. draft orders); never narrated as missing sales -->

## Offers and checks

- recent_spend_change_share:  `50%`

  > NOTE — Generic DTC default, NOT derived from your business. A line
  > whose spend moved by more than this share in the last 14 days against the
  > 14 before (code tool, from a served comparison) gets "this looks like it
  > may already have changed; did you act on it?" instead of a prescription
  > written as if untouched.

- keyword_leak_window_days:   `90`

  > NOTE — Generic DTC default, NOT derived from your business. The long
  > window the keyword leak report reads: a keyword with no orders over this
  > window, under your judging rules, is a leak candidate.

- keyword_leak_offer_spend_share: `10%`

  > NOTE — Generic DTC default, NOT derived from your business. The briefing
  > offers the keyword leak report when search spend is at least this share of
  > paid spend in the study period (code tool).

- handoff_offer_min_items:    `8`   <!-- a list longer than this gets the team hand-off offer -->

---

## Disclaimers

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

---

## How the loud marker works (canonical)

Per the loud-defaults rule: any field above with a `> NOTE — Generic DTC default`
marker is a placeholder the brain has not been tuned to your business.
Skills that use such a field surface that reliance in their output
("flagged per the default -$500 threshold, which you haven't customized,"
not "flagged" as objective truth). The principle — *any field that shapes
a recommendation, verdict, escalation, or interpretation of money* — is
the test; the field list here is illustrative. Future fields that meet
the principle inherit the marker.
