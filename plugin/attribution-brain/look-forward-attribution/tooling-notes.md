## 12. Tooling notes (Attribution MCP)

- **Report tools (stable):** `get_dashboard_report`, `get_dashboard_comparison`,
  `get_cohort_report`, `get_first_time_purchasers_report`, `get_paths_report`. **Corrected on
  ingest (2026-09-18):** an earlier draft said the cohort report was not MCP-exposed. The **Cohort
  report** and the **First-time purchasers report** **ARE now MCP-exposed**, so an agent reads the
  cohort report's native, server-computed break-even age and cumulative-revenue matrix verbatim,
  never recomputed, on a look-forward view only.
- **Per-call overrides:** only model, conversion event and date range (plus each tool's own scoping
  and period options). Type, window, scope, traffic option, cutoff event and revenue group are
  always view-derived.
  TODO: once per-call type and traffic overrides are available in the Attribution MCP, switch to them.
- **Served shapes worth knowing:**
  - `list_project_views` serves the **whole parameter pool** for every view: `attribution_type`
    (`backward` / `forward`), `lookback_window`, `look_forward_scope`, `traffic_option`,
    `cutoff_event`, `aggregation_period`, revenue group, event property filter, and more. Every
    field is served whether or not a given report and type use it (`look_forward_scope` appears
    on backward views too). Apply the section 1 relevance table; never read meaning into a
    field's presence or absence.
  - `look_forward_scope` is a **reporting API** parameter, not an MCP change, so it will not
    appear in the MCP changelog (vendor-confirmed). Its semantics are as documented here
    and in the vendor's Attribution types page.
  - `first_purchase_only` and `disregard_existing_users` are also served. Never read or build on them.
  - `get_project_context` labels settings the way the dashboard does and omits the lookback figure
    on forward views (changelog). No skill may depend on that omission, or on
    `list_project_views` serving the value: applicability comes from the type and the report.
- **Report headers: where the printed settings come from.**
  - Dashboard, comparison, cohort and first-time purchasers (and the preview timeframe and channel
    performance tools) print settings from the reporting API's **echo**: the values the report
    actually ran with. Quote that line as the ran-with record, verbatim, and never narrate or
    scope a result by a field in it that does not apply to the report (a cohort header can echo a
    conversion event the cohort report ignores). The comparison prints period A's echo only.
  - A live forward Date range dashboard header (2026-10-05) printed exactly
    `Attribution Model: Linear | Conversion Event: <event> | Attribution Type: Forward`: no scope
    line and no lookback line. A live forward Date range **cohort** header (2026-10-05) printed
    exactly `Cohort period: Month | Attribution Model: Linear | Conversion Event: <event> |
    Attribution Type: Forward`: period first, no lookback and no scope line, and it echoes a
    conversion event the cohort report does not use. A Lifetime header has not been observed.
  - **Not printed** by any header, though they change the numbers: traffic option, revenue group,
    cutoff event, timezone, exclusions, ignore-unsegmented-parameters, event property filter,
    company-based attribution, position-based ratios. Read these from `list_project_views` and
    state them when they matter.
  - The period line comes from the echo only on the cohort report; first-time purchasers prints
    the period the MCP chose.
  - The **paths** header prints what the MCP sent, not an echo (the endpoint returns none), and it
    prints an attribution model the endpoint ignores. Never explain a paths result by its model.
  - Lower-level tools print no settings header at all.
- **First-time purchasers report** runs with the saved view's attribution type. The line under its title, "Attribution Type: Forward" or "Backward", is the
  reporting backend's echo of the run: read it on every call. Backward, it reads the view's lookback
  window (API default 30 days); forward, the lookback is inert and the report reads like a cohort:
  each period holds what its visits went on to produce, recent periods keep growing, and periods are
  compared only at equal age. Model, revenue group and traffic option as the view sets them; the
  revenue group is its scoping mechanism, not the conversion event.
- **Paths report** counts whole journeys, never fractional credit, and its revenue is what the
  conversion events carry, ignoring the revenue group. Never mix it with dashboard conversions or
  revenue, and never explain a paths result by the model or the revenue group.

---
