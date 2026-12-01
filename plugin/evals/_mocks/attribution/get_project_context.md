## Project: Acme Store (ID: 1234)
- **Timezone:** America/New_York
- **Today (in project timezone):** 2026-10-19

### Account
- **Email:** you@example.com
- **Project owner:** Yes

### Views
- Net Revenue (ID: 5678)
- Default view **(current)** (ID: 5600)

### Current View Settings — Default view (ID: 5600)
- Attribution Model: Linear
- Conversion Event: Order Paid
- Attribution Type: Backward
- Lookback Window: 30 days
- Traffic Option: include_all
- Date Range: Last 30 days
- Revenue Group: All Revenue (ID: -1)

### Attribution Models
- **Linear** (`linear`): Credit is split equally across all touchpoints.
- **First Touch** (`first_touch`): All credit goes to the first touchpoint.

### Revenue Groups
- All Revenue (ID: -1) (every revenue-bearing event)
- Conversion Event (ID: 0) (revenue = conversion event only)

### Filter Tree (Top 2 Levels)
- **Google Ads: Acme** (ID: 100, Type: googleads2)
  - Search - Brand (ID: 101, Type: googleads2)
  - Search - Generic (ID: 102, Type: googleads2)
- **Meta Ads: Acme** (ID: 200, Type: facebook4)
  - Prospecting Broad (ID: 201, Type: facebook4)
- **Direct Traffic** (ID: 300, Type: manual)
- **Unknown Source** (ID: 301, Type: manual)
