# Attribution MCP — whoami

## Connection
- **Project ID:** 1234
- **Scopes:** `account:read`, `project:read`, `reports:read`

## Tool entitlement
- **`mcp_tools` claim:** `["stable"]` → whitelist (preset `stable`).

## Tools exposed to this connection
- Project: `get_project_context`, `list_project_views`
- Reports: `get_dashboard_report`, `get_dashboard_comparison`, `get_cohort_report`, `get_paths_report`, `get_first_time_purchasers_report`
- Misc: `whoami`, `logout`, `log_report_issue`
- Brain: `get_brain_windows`, `get_brain_status_words`, `check_brain_page`, `render_brain_page`
