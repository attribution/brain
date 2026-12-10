# B2B Enterprise SLG Brain Config

> A **forkable TEMPLATE**: placeholders for binding fields, loud-marked defaults for methodology (see the end of this
> file; `../../output-formatting.md`). Detected values live in the customer's setup (`../../state.md`), saved after
> their yes; re-detect with `get_project_context` and `list_event_names`. Never commit detected values here.

---

## File format

- format_version:             `1`   <!-- the setup file's format; a local setup file without it is format 0, read as it is and offered for updating through the gate (../../state.md) -->

## Project binding (re-detect at install)

- project_id:                 `<your_project_id>`
- default_view_id:            `<your_default_view_id>`
- look_forward_view_id:       `<your_look_forward_marketer_spend_view_id>`
- primary_conversion_event:   `<your_deal_won_event_name>`
- opportunity_event:          `<your_opportunity_created_event_name>`
- primary_attribution_model:  `<linear | first_touch | last_touch | time_decay | position_based>`
- lookback_window:            `<from default view, e.g. 90 days; backward views only - not applicable on a forward view>`
- currency:                   `<from project, else USD>`

  > NOTE — Binding fields are **placeholders, NOT usable values**. While any is unset, a skill that needs it **stops**
  > and says the brain is not bound, never passing a placeholder to the MCP. Detect with `get_project_context` /
  > `list_project_views` / `list_event_names`.

  > NOTE — `look_forward_view_id` is the **look-forward (Marketer Spend) view** the cohort / payback family requires (`../../cohort-payback-discipline.md`). `break-even-payback-by-channel` runs `get_cohort_report` ONLY on it;
  > unbound, the call stops **before** the direction check. Detect the view whose `attribution_type` is `forward`.

  > NOTE — `opportunity_event` is the **opportunity-created** event `cost-per-opportunity` keys `get_dashboard_report`
  > to; `primary_conversion_event` is the **deal-won** event.

  > NOTE — If `get_project_context` gives no currency, set it; every dollar interpretation assumes it.

---

## Manual rollup channels (project-specific — declare yours)

- manual_rollup_channels:     `[]`   <!-- declare per project; see NOTE -->

  > NOTE — Generic B2B SLG default (none declared), NOT derived from your business. An undeclared rollup
  > double-counts in every skill that sums channels. Orientation flags suspects; a customer's own live in their setup, saved after their yes. An empty list means "none declared" —
  > skills note they are not excluding any rollup.

---

## North star

- primary_metric:             `closed_won_payback`

  > NOTE — Generic B2B SLG default, NOT derived from your business: **closed-won payback / pipeline efficiency — NOT
  > attributed profit after media**. Reference only: read by no skill.

  > NOTE — Contribution margin is **OUT OF SCOPE**: never computed.

---

## Goal

- primary_goal:               `blended`

  > NOTE — Generic B2B SLG default, NOT derived from your business. Values and
  > what each leads are in `../../settings.md`, The B2B goal. It orders the briefing's framing, never the framework's
  > tests and caps.

---

## Methodology (loud-marked defaults)

- sales_cycle_days:           `90`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The settling horizon: drives the three-state maturity
  > label (incomplete → withhold; complete-but-settling → provisional; settled → clean) from
  > `../../no-math-discipline.md`.

- deal_count_materiality_floor: `3`

  > NOTE — Generic B2B SLG default, NOT derived from your business. Below it a per-channel verdict **suppresses or
  > degrades to an observation** (`../../small-n-verdict-suppression.md`). Read by all three closed-won skills.

- payback_target_months:      `12`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The break-even target the served Break-Even is
  > compared against (never recomputed). Read by `break-even-payback-by-channel`.

- cpo_target:                 `<unset>`

  > NOTE — Generic B2B SLG default (unset), NOT derived from your business. Set it to enable `cost-per-opportunity`'s
  > served-`Cost Per Conversion`-vs-target signal (qualitative).

- unknown_source_alert_share: `0.25`

  > NOTE — Generic B2B SLG default, NOT derived from your business. When the **Unknown-Source** row's share of revenue
  > / opportunities exceeds this, the skill forces a **prominent disclosure**. A **disclosure trigger, NEVER a
  > verdict**: disclosed, never redistributed, never ranked as a channel win (the Unknown-Source disclosure rule in `../../always-on.md`). Read by all three skills.

- reporting_cadence:          `quarterly`

  > NOTE — Generic B2B SLG default, NOT derived from your business. Reference only: read by no skill.

- max_spend_shift_per_period: `25%`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The largest share of spend one cut or scale moves
  > per reporting period (DF-STEP), disclosed beside every prescription.

- test_moved_threshold:       `20%`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The default move against baseline that counts
  > (DF-TEST); a per-test threshold in the plan ledger overrides it, disclosed. Computed by the code tool.

- zero_segment_test_spend_floor: `$5,000`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The spend over the read window at which a segment at
  > **zero on every measure** becomes **test-eligible**, never a cut (DF-FLOOR - B2B override;
  > `../../small-n-verdict-suppression.md`, Verdicts vs test-eligibility); below it, a watch item. The briefing states it in its assumptions as a correctable starting value.

- decision_framework:         `../../decision-framework.md`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The framework prescriptions cite ("per DF-TEST"),
  > plus this brain's overrides in `../../brains/b2b-enterprise-slg/decision-framework.md`. To swap it, see
  > `../../decision-framework.md`, "Replacing this framework"; saved to your setup after your yes. Numbers stay here.

---

## Category vocabulary (matched as patterns against the project's real names)

- ai_engines:                 `[ "ChatGPT", "GPT", "OpenAI", "Perplexity", "Gemini", "Bard", "Copilot", "Claude", "Anthropic" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business. The briefing and `ai-referral-tracker` match these
  > **as patterns** (case-insensitive substring) against ACTUAL channel and source names. Reliance is disclosed (the
  > customer-vocabulary rule in `../orientation/SKILL.md`).

- platform_aliases:           (map of platform name → match patterns)
    - Meta:                   `[ "meta", "facebook", "fb" ]`
    - Google:                 `[ "google", "adwords", "gads" ]`
    - TikTok:                 `[ "tiktok" ]`
    - X:                      `[ "twitter", "x ads" ]`
    - LinkedIn:               `[ "linkedin" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business. `platform-vs-attributed-credit-check` resolves a
  > pasted platform to the project's ACTUAL channel by matching these patterns **against the live filter-tree channel
  > names**; on **no** match or **more than one**, it **confirms with the buyer**.


- search_channel_patterns:    `[ "Search", "Google Ads", "Bing", "Microsoft Ads", "SEM", "PPC" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business. `keyword-leak-report` and the briefing's keyword
  > offer match these **as patterns** (case-insensitive substring) against ACTUAL channel and campaign names. On a mixed
  > channel or no match, the skill confirms with you (the no-semantics rule in `../../always-on.md`).

---

## Lookback window — view-derived (NOT a tunable knob)

Read from the saved view, never edited here (`../../cohort-payback-discipline.md`); **inert** on a look-forward view
(`../../look-forward-attribution.md`). Changing the basis means picking a **different view**.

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

  > NOTE — Generic B2B SLG default, NOT derived from your business. A line whose spend moved by more than this share
  > in the last 14 days against the 14 before (code tool, from a served comparison) gets "this looks like it may
  > already have changed; did you act on it?" instead of a prescription written as if untouched.

- keyword_leak_window_days:   `90`

  > NOTE — Generic B2B SLG default, NOT derived from your business. A keyword with no won deals over this window,
  > under your judging rules, is a leak candidate.

- keyword_leak_offer_spend_share: `10%`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The briefing offers the keyword leak report at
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
`> NOTE — Generic B2B SLG default` marker until tuned; a skill using it says so ("flagged per the default 3-deal
materiality floor, which you haven't customized," not "flagged" as objective truth).
