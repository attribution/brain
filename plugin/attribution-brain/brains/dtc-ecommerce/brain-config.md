# DTC Ecommerce Brain Config

> A **forkable TEMPLATE**: placeholders for project fields, loud-marked defaults for the rest (see the end of this
> file; `../../output-formatting.md`). Detected values live in the customer's setup (`../../state.md`), saved after
> their yes; re-detect with `get_project_context` and `list_event_names`. Never commit detected values here.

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

  > NOTE — `cohort-payback-review` runs `get_cohort_report` ONLY on a **look-forward (Marketer Spend) view**. This
  > placeholder is **NOT a usable value**: while unset, the cohort/payback family stops and says the brain is not bound
  > to a look-forward view. Detect it with `list_project_views` (`attribution_type` is `forward`).

  > NOTE — If `get_project_context` gives no currency, set it; every dollar interpretation assumes it.

---

## Manual rollup channels (project-specific — declare yours)

- manual_rollup_channels:     `[]`   <!-- declare per project; see NOTE -->

  > NOTE — **Project-specific; you MUST declare your aggregation channels here** (exact filter-tree names).
  > **Undeclared rollups silently DOUBLE-COUNT** in every leaf-walking skill; the no-parent-double-count check does
  > NOT catch them. Orientation flags suspects; a customer's own live in their setup, saved after their yes. An empty
  > list means "none declared" — skills note they are not excluding any rollup.

---

## Category vocabulary (matched as patterns against the project's real names)

- ai_engines:                 `[ "ChatGPT", "GPT", "OpenAI", "Perplexity", "Gemini", "Bard", "Copilot", "Claude", "Anthropic" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business. `ai-referral-tracker` matches these **as patterns**
  > (case-insensitive substring) against ACTUAL channel and source names. Reliance is disclosed (the
  > customer-vocabulary rule in `../orientation/SKILL.md`).

- platform_aliases:           (map of platform name → match patterns)
    - Meta:                   `[ "meta", "facebook", "fb" ]`
    - Google:                 `[ "google", "adwords", "gads" ]`
    - TikTok:                 `[ "tiktok" ]`
    - X:                      `[ "twitter", "x ads" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business. `platform-vs-attributed-credit-check` resolves a
  > pasted platform to the project's ACTUAL channel by matching these patterns **against the live filter-tree channel
  > names**; on **no** match or **more than one**, it **confirms with the buyer**.


- search_channel_patterns:    `[ "Search", "Google Ads", "Bing", "Microsoft Ads", "SEM", "PPC" ]`

  > NOTE — Generic DTC defaults, NOT derived from your business. `keyword-leak-report` and the briefing's keyword
  > offer match these **as patterns** (case-insensitive substring) against ACTUAL channel and campaign names. On a mixed
  > channel or no match, the skill confirms with you (the no-semantics rule in `../../always-on.md`).

---

## North star

- primary_metric:             `attributed_profit_after_media_spend_net_of_refunds`

  > NOTE — Generic DTC default, NOT derived from your business. The served gross `Profit (loss)`, **NOT contribution
  > margin**. Reference only: read by no skill.

---

## Decision rules

- materiality_floor:          `$25`

  > NOTE — Generic DTC default, NOT derived from your business. profit-leak-finder highlights leaves above it as
  > "material spend, zero return"; it does NOT gate surfacing.

- kill_loss_threshold:        `-$500 net over the read's date range`

  > NOTE — Generic DTC default, NOT derived from your business. A surfaced leak with Profit (loss) at or below this is
  > LABELED **recommend-cut** Labels, does NOT gate.

- fix_loss_threshold:         `-$100 net over the read's date range`

  > NOTE — Generic DTC default, NOT derived from your business. A leak between this and `kill_loss_threshold` is
  > labeled **review**. Labels, does NOT gate. Less negative than `kill_loss_threshold`, else the skill errors.

- scale_profit_floor:         `$500`

  > NOTE — Generic DTC default, NOT derived from your business. A **context label, NOT a surfacing gate** in winning-creative-amplifier, which ranks paid
  > (Spend > 0) winners by Profit (loss) best-first.

- scale_spend_ceiling:        `$2,000`

  > NOTE — **RETIRED as a surfacing gate.** Pace is governed by `max_spend_shift_per_period`. Generic DTC default, NOT derived from your business.

- scale_min_conversions:      `5`

  > NOTE — Generic DTC default, NOT derived from your business. A **context label, NOT a surfacing gate**.
  >
  > **ROAS is read, never derived:** use the served ROAS column. winning-creative ranks on Profit (loss), then applies
  > **ROAS-vs-target as a filter-and-label on top**; `per_channel_targets` is the single ROAS-target source.

- max_spend_shift_per_period: `25%`

  > NOTE — Generic DTC default, NOT derived from your business. Bounds the aggressive / moderate / hold scenarios in
  > budget-reallocation-grounded.

- test_moved_threshold:       `20%`

  > NOTE - Generic DTC default, NOT derived from your business. The default move against baseline that counts (DF-TEST);
  > a per-test threshold in the plan ledger overrides it, disclosed. Computed by the code tool.

- long_read_test_window_days: `14`
- long_read_days:             `30`

  > NOTE - Generic DTC default, NOT derived from your business. A test fired by a read longer than `long_read_days`
  > runs `long_read_test_window_days` plus the settling horizon, against the same number of days before the pause
  > (DF-TEST). Your own test window replaces it.

- decision_framework:         `../../decision-framework.md`

  > NOTE - Generic DTC default, NOT derived from your business. The framework prescriptions cite ("per DF-TEST"), plus
  > this brain's overrides in `../../brains/dtc-ecommerce/decision-framework.md`. To swap it, see
  > `../../decision-framework.md`, "Replacing this framework"; saved to your setup after your yes. Numbers stay here.

---

## DTC specifics

### Variable costs — OUT OF SCOPE in the MVP (buyer reference only)

> NOTE — OUT OF SCOPE. **No skill applies these fields**; no brain output is margin-aware.

- delivery:                   `true`    # reference only — applied by no skill
- payment_processing:         `3.0%`    # reference only — applied by no skill
- returns_provision:          `5.0%`    # reference only — applied by no skill

### Refund / return revenue adjustment

- refund_return_adjustment:
    - enabled:                `false`
    - window_days:            `null`

  > NOTE — Default disabled; applied by NO shipped skill. Refunds are netted only server-side, in the revenue group.

### Goal

- primary_goal:               `blended`

  > NOTE — Generic default. Values and what each leads are in `../../settings.md`. It orders the briefing's framing,
  > the dashboard's headline boxes and the scheduled-run summary line, never the framework's tests and caps.

### The objective

- objective:
    - blended_floor:          `null`
    - periods:                `[]`   <!-- "<name>, <month> to <month>: blended floor <n>x, paid floor <n>x, <line> expected <a>x to <b>x, step cap <n>%, spend ceiling $<n> a month" -->
    - new_customer_allowance: `null`
    - new_customer_share:     `50%`
    - order_type_allocations: `[]`   <!-- "<n>% of <line> to marketing", a line in order_subtypes -->
    - never_touch_lines:      `[]`
    - ramp_band:              `10%`

  > NOTE — Generic DTC default, NOT derived from your business. What the brain optimizes against; the rules and
  > values are in `../../settings.md`, section 1b.

### Per-channel ROAS targets

- per_channel_targets:
    - blanket_roas:           `2.5`

      > NOTE — Generic DTC default, NOT derived from your business. **ACTIVE** in `profit-leak-finder` (below target
      > surfaces, labeled *review (below ROAS target)*) and `winning-creative-amplifier` (winners **above** target),
      > against **server-served** ROAS. Applies where `overrides` has no entry.

    - overrides:              `{}`

      ```
      # Example shape (uncomment and tune):
      # overrides:
      #   "<channel>":   <n>
      ```

---

## New and repeat customers

`new-vs-returning-split` uses Attribution's first-time purchasers report; no conversion event stands in for the
split.

- first_time_credit_floor:    `1.0`

  > NOTE — Generic DTC default, NOT derived from your business. Below this first-time credit,
  > `new-vs-returning-split` does not read a channel's CAC (New) or First-Time ROAS.

---

## Cadence

- weekly_review_day:          `Monday`
- alert_variance_threshold:   `15%`

  > NOTE — Generic DTC default, NOT derived from your business. Gates what becomes an alert in weekly-pacing-review.

- unknown_source_alert_share: `0.25`

  > NOTE — Generic DTC default, NOT derived from your business. Above this unknown-source share, the tracking
  > disclosure is prominent and fixing tracking leads the next steps (the register rule in `../../always-on.md`);
  > never a verdict. Said to the customer as "25%, a generic starting
  > value".

- conversion_settling_days:   `7`

  > NOTE — Generic DTC default, NOT derived from your business. The conversion lag: weekly-pacing-review labels a
  > complete window younger than this provisional, else settled.

---

## Your business (the customer's own words, saved only through the gate)

Filled in the local setup file only, after the customer has seen the exact entry and said yes
(`../../config-resolution/remembering-is-writing.md`, Remembering is writing); in their words, dated.

- business_goals:             `[]`   <!-- e.g. "hold paid return at <n>x through <period>" -->
- seasonal_plan:              `[]`   <!-- e.g. "<push> <date> - <date>" -->
- standing_instructions:      `[]`   <!-- e.g. "never use All Revenue"; obeyed all session, named in the briefing's assumptions -->
- judging_rules:              `[]`   <!-- e.g. "corporate keywords: leads count too"; the keyword leak report honours them -->
- line_purposes:              `[]`   <!-- "<line>: awareness | lead | revenue | retention, judged on <the measure you name>", in your words; the measure is stored as a setup (what it counts, the Attribution setup's id, its filter), a bare event only when no setup carries it, with its caveat; an awareness or lead line never enters a pause test on a revenue zero -->
- order_subtypes:             `[]`   <!-- customer-confirmed lines that are a kind of order inside the money event (e.g. draft orders); never narrated as missing sales -->

## Offers and checks

- recent_spend_change_share:  `50%`

  > NOTE — Generic DTC default, NOT derived from your business. A line whose spend moved by more than this share in
  > the last 14 days against the 14 before (code tool, from a served comparison) gets "this looks like it may already
  > have changed; did you act on it?" instead of a prescription written as if untouched.

- keyword_leak_window_days:   `90`

  > NOTE — Generic DTC default, NOT derived from your business. A keyword with no orders over this window, under your judging rules, is a leak candidate.

- keyword_leak_offer_spend_share: `10%`

  > NOTE — Generic DTC default, NOT derived from your business. The briefing offers the keyword leak report at
  > search spend of at least this share of paid spend in the study period (code tool).

- handoff_offer_min_items:    `8`   <!-- a list longer than this gets the team hand-off offer -->

---

## Disclaimers

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

---

## How the loud marker works (canonical)

Any field that *shapes a recommendation, verdict, escalation, or interpretation of money* carries a
`> NOTE — Generic DTC default` marker until tuned; a skill using it says so ("flagged per the default -$500 threshold,
which you haven't customized," not "flagged" as objective truth).
