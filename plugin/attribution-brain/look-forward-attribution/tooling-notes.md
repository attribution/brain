## 12. Tooling notes (Attribution MCP)

- **Report tools (stable):** `get_dashboard_report`, `get_dashboard_comparison`, `get_cohort_report`,
  `get_first_time_purchasers_report`, `get_paths_report`. Read the cohort report's server-computed break-even age and
  cumulative-revenue matrix verbatim, never recomputed, on a look-forward view only.
- **Per-call overrides:** only model, conversion event and date range (plus each tool's own scoping and period
  options). Type, window, scope, traffic option, cutoff event and revenue group are always view-derived.
- **Served shapes:**
  - `list_project_views` serves the **whole parameter pool** for every view (`attribution_type` `backward` /
    `forward`, `lookback_window`, `look_forward_scope`, `traffic_option`, `cutoff_event`, `aggregation_period`,
    revenue group, event property filter, ...). Apply the section 1 table; never read meaning into a field's presence
    or absence.
  - `look_forward_scope` is a **reporting API** parameter and will not appear in the MCP changelog.
  - `first_purchase_only` and `disregard_existing_users` are served. Never read or build on them.
  - No skill may depend on `get_project_context` omitting the lookback on forward views, or on `list_project_views`
    serving it.
- **Report headers:**
  - Dashboard, comparison, cohort and first-time purchasers (and the preview timeframe and channel performance tools)
    print the reporting API's **echo** of what the report ran with. Quote it verbatim as the ran-with record; never
    narrate or scope a result by an echoed field that does not apply to the report. The comparison prints period A's
    echo only.
  - A forward dashboard header prints
    `Attribution Model: Linear | Conversion Event: <event> | Attribution Type: Forward |
    Look-forward Scope: Date range` (or `Lifetime`), with no lookback line. A forward **cohort** header prints
    `Cohort period: Month | Attribution Model: Linear | Conversion Event: <event> | Attribution Type: Forward |
    Look-forward Scope: Date range` and echoes a conversion event the cohort report does not use. No scope in the
    echo, no scope part.
  - **Not printed** by any header: traffic option, revenue group, cutoff event, timezone, exclusions,
    ignore-unsegmented-parameters, event property filter, company-based attribution, position-based ratios. Read
    these from `list_project_views` and state them when they matter.
  - The period line is echoed only on the cohort report; first-time purchasers prints the period the MCP chose.
  - The **paths** header prints what the MCP sent, including a model the endpoint ignores.
  - Lower-level tools print no settings header.
- **First-time purchasers report** runs with the view's attribution type; read the "Attribution Type: Forward" or
  "Backward" line under its title on every call. Backward, it reads the view's lookback window (API default 30
  days); forward, it reads like a cohort (recent periods keep growing; compare only at equal age). The revenue group is
  its scoping mechanism, not the conversion event.
- **Paths report** counts whole journeys, never fractional credit; its revenue is what the conversion events carry.
  Never mix it with dashboard conversions or revenue, and never explain a paths result by the model or the revenue
  group.
