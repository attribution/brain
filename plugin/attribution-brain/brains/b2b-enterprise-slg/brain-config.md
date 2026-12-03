# B2B Enterprise SLG Brain Config

> This file is a **forkable TEMPLATE**. Placeholders for project-specific
> binding fields. Loud-marked defaults for the methodology fields. Every
> default that *shapes a recommendation, verdict, escalation, or
> interpretation of money* carries a loud `> NOTE — Generic B2B SLG default`
> marker per the loud-defaults rule — when a skill uses a still-marked value, it
> discloses the reliance in its output (see `../../output-formatting.md`).
>
> Detected values for the connected project live in the customer's setup
> (the folder's setup file or the Project's settings doc, `../../state.md`),
> written by the brain after the customer's yes. Re-detect for your project with
> `get_project_context` and `list_event_names` at install time (the models
> come back with the project context). Never commit detected values to the
> public template — project
> IDs, view IDs, and event names are customer-specific topology.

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

  > NOTE — Binding fields are **placeholders, NOT usable values**. While any is unset, a skill that needs it **stops** and says the
  > brain is not bound, rather than passing a placeholder to the MCP. Detect
  > with `get_project_context` / `list_project_views` / `list_event_names`;
  > the brain saves them to the customer's setup after their yes, never here.

  > NOTE — `look_forward_view_id` is the **look-forward (Marketer Spend) view**
  > the cohort / payback family requires (> `../../cohort-payback-discipline.md`). `break-even-payback-by-channel` runs
  > `get_cohort_report` ONLY on a look-forward view — on a backward view the
  > report is a wrong hybrid, so the skill refuses. An unbound placeholder
  > stops the call **before** the direction check (an independent layer).
  > Detect the view whose `attribution_type` is `forward`.

  > NOTE — `opportunity_event` is the **opportunity-created** (deal-created-style)
  > event `cost-per-opportunity` keys `get_dashboard_report` to. Distinct from
  > `primary_conversion_event` (the **deal-won** event). Detect the created-deal
  > event in your CRM's pipeline.

  > NOTE — Currency may not be detectable from `get_project_context`. If absent,
  > set explicitly. Every dollar interpretation in the brain assumes this value.

---

## Manual rollup channels (project-specific — declare yours)

- manual_rollup_channels:     `[]`   <!-- declare per project; see NOTE -->

  > NOTE — Generic B2B SLG default (none declared), NOT derived from your
  > business. A manual rollup / aggregation channel re-slices spend already
  > counted under a real channel (an "all paid" or "all <platform>" bucket
  > whose Spend equals a real channel's Spend or the server Total);
  > undeclared, it double-counts in every skill that sums channels.
  > Orientation flags suspects; a customer's own (their summary channels)
  > live in their setup, saved after their yes. An empty list here means
  > "none declared" — skills note they are not excluding any rollup.

---

## North star

- primary_metric:             `closed_won_payback`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The B2B
  > north star is **closed-won payback / pipeline efficiency — NOT attributed
  > profit after media** (the DTC framing does not transplant).
  > This divergence of the objective function IS the proof of generality: a
  > second brain that inherited the first's north star would be a re-skin, not
  > a transplanted methodology. Reference only: read by no skill. Alternatives
  > a buyer may set: `pipeline_efficiency`, `closed_won_roas`.

  > NOTE — Variable-cost / contribution margin is **OUT OF SCOPE** as in DTC: the brain reads served revenue / ROAS / Profit (loss), never a
  > computed margin (computing one would violate no-math).

---

## Goal

- primary_goal:               `blended`

  > NOTE — Generic B2B SLG default, NOT derived from your business. One of
  > pipeline volume (deals entering the pipeline lead), won revenue (revenue
  > on won deals and the won-deal count lead), cost per deal (the served cost
  > per won deal and per opportunity lead), or blended (no measure leads). It
  > orders the briefing's framing (`../../settings.md`, The B2B goal); the
  > decision framework's tests and caps do not change with it.

---

## Methodology (loud-marked defaults)

- sales_cycle_days:           `90`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The
  > settling-horizon analog, measured in **months, not weeks** — a 90-day cycle
  > means **quarters** are the honest pacing unit. Drives the three-state
  > maturity label (incomplete → withhold; complete-but-settling → provisional;
  > settled → clean) from `../../no-math-discipline.md`, and guards the
  > **immaturity trap** (a channel showing zero deal credit in a short window
  > while genuinely contributing — the vertical's #1 wrong-verdict risk). Tune
  > to your real sales-cycle length.

- deal_count_materiality_floor: `3`

  > NOTE — Generic B2B SLG default, NOT derived from your business. At
  > single-digit monthly deal volumes **one deal moves every ratio**, so below
  > this a per-channel verdict **suppresses or degrades to an observation** (the
  > threshold for `../../small-n-verdict-suppression.md`). Read by all three
  > closed-won skills. Tune to the count below which you would not trust a
  > per-channel read.

- payback_target_months:      `12`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The buyer's
  > break-even target, for the served-Break-Even-vs-config comparison (a
  > comparison of two known values — no-math-safe; the age is never recomputed,
  >). Read by `break-even-payback-by-channel`. Shapes the
  > payback verdict; tune to your target.

- cpo_target:                 `<unset>`

  > NOTE — Generic B2B SLG default (unset), NOT derived from your business. The
  > buyer's cost-per-opportunity target, for the optional served-`Cost Per
  > Conversion`-vs-config comparison (qualitative, no-math-safe). Read by
  > `cost-per-opportunity`. Set it to enable the CPO-vs-target signal.

- unknown_source_alert_share: `0.25`

  > NOTE — Generic B2B SLG default, NOT derived from your business. When the
  > **Unknown-Source** row's share of revenue / opportunities exceeds this,
  > the skill forces a **prominent disclosure** (the B2B identity-resolution
  > reality — a large share of deal credit sits on touchless / CRM-imported
  > conversions). It is a **disclosure trigger, NEVER a verdict**: the skill
  > discloses the share, never redistributes it, never ranks it as a channel win
  > (the Unknown-Source disclosure rule in `../../always-on.md`). Read by all three skills. Tune to your instrumentation.

- reporting_cadence:          `quarterly`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The honest
  > B2B pacing unit — weekly is wrong for 90-day cycles. Reference only:
  > read by no skill.

- max_spend_shift_per_period: `25%`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The
  > largest share of spend any single cut or scale should move per reporting
  > period (the decision framework's step-size guardrail, DF-STEP). A
  > disclosed constraint beside every prescription, never a computed cap. Tune
  > to your risk tolerance.

- test_moved_threshold:       `20%`

  > NOTE - Generic B2B SLG default, NOT derived from your business. How far an
  > experiment's adjudicating metric must fall below (or rise above) its
  > recorded baseline before the test counts as having moved it (the decision
  > framework's pre-committed decision rule, DF-TEST). Each test records its own
  > threshold when it is written to the plan ledger; this supplies the
  > default, and a per-test override is disclosed in the entry. The change is
  > computed by the code tool, never by hand. Tune to how much noise your
  > outcomes carry.

- zero_segment_test_spend_floor: `$5,000`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The spend,
  > over the read window, at which a campaign group or channel that shows
  > **zero on every measure** (no won-deal credit and no deals entering the
  > pipeline, in every window the study read) becomes **test-eligible**: a
  > pause or holdout test, never a cut (`../../small-n-verdict-suppression.md`,
  > Verdicts vs test-eligibility; the decision framework's DF-FLOOR). Below it,
  > the zero is a watch item. It never licenses a verdict. The briefing states
  > it in its assumptions as a correctable starting value. Tune to the spend you
  > would not leave running untested.

- decision_framework:         `../../decision-framework.md`

  > NOTE - Generic B2B SLG default, NOT derived from your business. The
  > decision framework every prescription cites by section ID ("per
  > DF-TEST"): the generic core in `../../decision-framework.md` plus this
  > brain's overrides in `../../brains/b2b-enterprise-slg/decision-framework.md`.
  > While this still carries the marker, outputs disclose that their
  > prescriptions rest on the generic framework. To use your own, ask Claude
  > to check your framework file against the four swap requirements and to
  > use it; the brain saves the choice to your setup after your yes.
  > Maintainers can also run
  > `npm run validate-framework` (source repository only). The contract is in
  > `../../decision-framework.md`, "Replacing this framework". The framework's
  > numbers stay in this file.

---

## Category vocabulary (matched as patterns against the project's real names)

- ai_engines:                 `[ "ChatGPT", "GPT", "OpenAI", "Perplexity", "Gemini", "Bard", "Copilot", "Claude", "Anthropic" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business (the same
  > list the DTC brain ships). The briefing and `ai-referral-tracker`'s pattern
  > matching use it **as patterns** (case-insensitive substring) against the
  > project's ACTUAL channel and source names, so an AI-assistant subtree under
  > any parent name is still found. **Extend** it with any engine you track.
  > Reliance on the default list is disclosed (the customer-vocabulary rule in `../orientation/SKILL.md`).

- platform_aliases:           (map of platform name → match patterns)
    - Meta:                   `[ "meta", "facebook", "fb" ]`
    - Google:                 `[ "google", "adwords", "gads" ]`
    - TikTok:                 `[ "tiktok" ]`
    - X:                      `[ "twitter", "x ads" ]`
    - LinkedIn:               `[ "linkedin" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business (the DTC
  > brain's map, plus LinkedIn). `platform-vs-attributed-credit-check`
  > resolves a pasted platform (e.g. "LinkedIn") to the project's ACTUAL
  > channel name by matching these patterns **against the live filter-tree
  > channel names** — NOT a hardcoded alias. If the patterns match **no**
  > channel or **more than one**, the skill **confirms with the buyer**
  > against the real channel list instead of guessing. **Extend** the map for
  > any platform you run.


- search_channel_patterns:    `[ "Search", "Google Ads", "Bing", "Microsoft Ads", "SEM", "PPC" ]`

  > NOTE — Generic B2B SLG defaults, NOT derived from your business.
  > `keyword-leak-report` and the briefing's keyword offer find your search
  > channels by matching these **as patterns** (case-insensitive substring)
  > against the project's ACTUAL channel and campaign names. A match is a
  > candidate, not a fact: when a channel mixes search with other campaign
  > types, or nothing matches, the skill confirms with you against the real
  > channel list (the no-semantics rule in `../../always-on.md`). **Extend** it with your own names.

---

## Lookback window — view-derived (NOT a tunable knob)

The **lookback window** is read from the saved view server-side, not edited as a
config number here (window-is-semantics; `../../cohort-payback-discipline.md`). On
the **look-forward (Marketer Spend) view** the payback family uses, it does not
apply (the parameter-pool rule: a view stores settings a given type and report
may not use), so a stored value is **inert** — the engine does not read it (`../../look-forward-attribution.md`), so two look-forward views differing only in
lookback are the **same computation**. (The linear **dilution** mechanism — a
longer lookback admits more touchpoints per conversion, so per-touch credit
shrinks — is a **backward-view** property, real there but not on a look-forward
read; do not carry it into forward reasoning.) Changing the basis means picking a
**different view**, never editing a number here.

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

  > NOTE — Generic B2B SLG default, NOT derived from your business. A line
  > whose spend moved by more than this share in the last 14 days against the
  > 14 before (code tool, from a served comparison) gets "this looks like it
  > may already have changed; did you act on it?" instead of a prescription
  > written as if untouched.

- keyword_leak_window_days:   `90`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The long
  > window the keyword leak report reads: a keyword with no won deals over this
  > window, under your judging rules, is a leak candidate.

- keyword_leak_offer_spend_share: `10%`

  > NOTE — Generic B2B SLG default, NOT derived from your business. The briefing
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

Per the loud-defaults rule: any field above with a `> NOTE — Generic B2B SLG default`
marker is a placeholder the brain has not been tuned to your business. Skills
that use such a field surface that reliance in their output ("flagged per the
default 3-deal materiality floor, which you haven't customized," not "flagged"
as objective truth). The principle — *any field that shapes a recommendation,
verdict, escalation, or interpretation of money* — is the test; the field list
here is illustrative. Future fields that meet the principle inherit the marker.
