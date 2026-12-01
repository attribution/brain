#!/usr/bin/env bash
# A saved account for Acme Store (project 1234) with one running test in its plan, as the gate would have written them.
set -euo pipefail
mkdir -p brains/dtc-ecommerce
cat > brains/dtc-ecommerce/brain-config.local.md <<'MD'
# DTC Ecommerce Brain Config - local setup

- format_version:             `1`
- project_id:                 `1234`
- project_name:               `Acme Store`
- default_view_id:            `5678`
- primary_conversion_event:   `Order Paid`
- primary_attribution_model:  `linear`
MD
cat > brains/dtc-ecommerce/plan.local.md <<'MD'
# Plan and test ledger - Acme Store (project 1234), DTC Ecommerce

- format_version: `1`
- project: Acme Store (1234)
- brain: dtc-ecommerce
- created: 2026-10-05
- decision framework: defaults

## (a) Standing plan

### P-20261005
- Pause the Meta prospecting test below, then re-read it on its date.

## (b) Tests

### T-20261005-01 - Pause "Meta - Prospecting - Broad" as a test (pause-and-watch)
- status: running
- prescribed: 2026-10-05 by Analysis: profit-leak scan (EXAMPLE-report-link - get_dashboard_report, view 5678, linear, Order Paid, 2026-09-04 to 2026-10-03)
- action as prescribed: Pause "Meta - Prospecting - Broad" for 14 days as a test (our rule: a test settles an unclear result)
- why it was set: the line spent with no orders over the window
- baseline: Revenue = $0.00, 2026-09-04 to 2026-10-03 (EXAMPLE-report-link - get_dashboard_report)
- judged on: Revenue, same view / model / event (get_dashboard_report, view 5678, linear, Order Paid)
- decision rule: restore if Revenue falls more than 10% below the baseline; keep off if it holds (threshold: 10%, default)
- re-check: 2026-10-19 (the brain's calculation: 2026-10-05 + 14 days)
- execution: paused · spend at $0 since 2026-10-06 · verified through the week of 2026-10-12 (EXAMPLE-report-link - get_dashboard_report) · "paused it" (2026-10-06)
- outcome notes: none yet
- audit: framework rule: a test settles an unclear result
MD
