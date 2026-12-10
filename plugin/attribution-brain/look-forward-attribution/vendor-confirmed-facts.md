## Vendor-confirmed facts

| Fact | Source |
|---|---|
| Cohort report on a backward view produces a hybrid | vendor-confirmed |
| `lookback_window` is not read on forward views (now: an instance of the parameter-pool rule) | vendor-confirmed |
| Forward accrual has no time cap | vendor-confirmed |
| Forward reach stops at the next touch (now: **under Date range scope**) | vendor-confirmed |
| Lookback suppressed on forward views in project context and report headers; `list_project_views` still serves it | [MCP Tools Changelog](https://docs.attributionapp.com/docs/mcp-changelog) |
| Two scopes exist; Lifetime shares every later conversion across the whole journey | [Attribution types](https://docs.attributionapp.com/docs/attribution-types) |
| Backward drops conversions with no in-window visit from All Traffic (Raw Traffic only) | [Attribution types](https://docs.attributionapp.com/docs/attribution-types) |
| Numbers from the two types are not comparable | [Attribution types](https://docs.attributionapp.com/docs/attribution-types) |
| Lookback presets 30 and 90; custom 1 to 365 | [Attribution types](https://docs.attributionapp.com/docs/attribution-types) |
| Traffic options and cutoff semantics as in section 6 | [Traffic options](https://docs.attributionapp.com/docs/traffic-options) |
| A view is a parameter pool; applicability depends on type and report | vendor-confirmed |
| Dashboard ignores aggregation period; Cohort ignores conversion event | vendor-confirmed |
| Lifetime applies across all reports and features, incl. Cohort and traffic options | vendor-confirmed |
| Per-report parameter relevance (section 1 table) | vendor-confirmed |
| Scope values are `date_range` (default) and `lifetime`; anything else is a 400 | vendor-confirmed |
| First-time purchasers runs with the view's attribution type; the "Attribution Type" line is the backend's echo; forward reads like a cohort | vendor-confirmed |
| Header provenance: echo for six tools, MCP-sent for paths, none for lower-level tools | vendor-confirmed |
| Cohort is revenue-only; ignores conversion event and event property filter | vendor-confirmed |

## Seen in the served reports

Not vendor-confirmed: what the reports print, which any read shows.

- Forward dashboard header prints model, event, type and look-forward scope; no lookback line.
- Forward cohort header prints period, model, event, type and look-forward scope; no lookback line.
- The served dashboard report has no Raw Traffic row.
