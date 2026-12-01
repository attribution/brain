#!/usr/bin/env bash
# A saved account for Acme Store (project 1234), as the setup file the gate would have written.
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
