#!/usr/bin/env bash
# A saved B2B account for Acme (project 1234), as the setup file the gate would have written.
set -euo pipefail
mkdir -p brains/b2b-enterprise-slg
cat > brains/b2b-enterprise-slg/brain-config.local.md <<'MD'
# B2B Enterprise SLG Brain Config - local setup

- format_version:             `1`
- project_id:                 `1234`
- project_name:               `Acme Store`
- default_view_id:            `5678`
- primary_conversion_event:   `Deal Won`
- opportunity_event:          `Opportunity Created`
- primary_attribution_model:  `linear`
MD
