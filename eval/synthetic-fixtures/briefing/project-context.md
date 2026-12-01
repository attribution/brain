# Synthetic lens inventory for the briefing golden (authored, no real topology)

Stands in for the project context and views list the briefing reads before its
study (metadata calls, not reports). Invented vocabulary; no customer topology.
As of 2026-10-05 (project timezone America/New_York).

Project: Synthetic B2B Briefing (id <project_id>)

## Views

| View | Id | Direction | Conversion event | Model | Settings that apply to this direction |
|---|---|---|---|---|---|
| Default View (default) | <default_view_id> | backward | Demo Booked (synthetic) | linear | lookback 90 days · Include all Traffic · All Revenue |
| Won Deals - New Business 90d | <won_new_business_90d_view_id> | backward | Won Deal (synthetic) | linear | lookback 90 days · Exclude all Direct Traffic · pipeline = New Business |
| Won Deals - New Business 30d | <won_new_business_30d_view_id> | backward | Won Deal (synthetic) | linear | lookback 30 days · Include all Traffic · pipeline = New Business |
| Won Deals - New Business 180d | <won_new_business_180d_view_id> | backward | Won Deal (synthetic) | linear | lookback 180 days · Exclude all Direct Traffic · pipeline = New Business |
| Pipeline - New Business 90d | <pipeline_new_business_view_id> | backward | Demo Booked (synthetic) | position_based | lookback 90 days · pipeline = New Business |
| Won Deals - Spend Forward | <look_forward_view_id> | forward | Won Deal (synthetic) | linear | Date range scope · Include all Traffic · All Revenue |

## Events

Demo Booked (synthetic), Deal Created (synthetic), Opportunity Stage (synthetic),
Won Deal (synthetic). No order or purchase events.

## Channel list (top level)

Google Ads, LinkedIn Ads, Reddit Ads, Paid Traffic (manual), Partner Referrals,
Organic Search, Webinars, Email, AI Assistants (ChatGPT, Claude, Gemini,
Perplexity), Direct Traffic, Unknown Source.

## Brain binding

Unbound (template placeholders): the study runs on session-scoped choices the
brain states as assumptions. No plan ledger. Config: B2B template defaults.
