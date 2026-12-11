Analysis: MMM export

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

This export is attributed credit on one basis - validate it against your own
system of record before modeling on it.

Audit: get_dashboard_report x 2 weeks · "Default view" · backward (chosen by its saved configuration, not its name) · lookback 30d · Include All Traffic · All Revenue · linear · Order Paid · 2026-08-31 to 2026-09-13 · America/New_York · why: credit traced back from each sale dates outcomes by sale date, which matches calendar-week modeling

[Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-MMM-W1?dashboard_report_id=EXAMPLEMMMW1000000000000000000000)
[Open part 2 in Attribution](https://app.attributionapp.com/reports/EXAMPLE-MMM-W2?dashboard_report_id=EXAMPLEMMMW2000000000000000000000)

(Synthetic pinned example: a 2-week request so the golden stays readable; the
default is the 52 most recent complete weeks. Week boundaries are Monday-start
in the project timezone, the brain's calculation from the as-of date
2026-09-15.)

Every row records exactly how it was produced (the audit line above), so your
modeler can reproduce it. Credit here is traced back from each sale, which
dates each sale in the week it happened, matching calendar-week modeling.

Schema (one row per week x channel):

```text
week_start, week_end, timezone, channel, channel_key, spend, revenue,
conversions, conversion_event, attribution_model, view_name, view_direction,
lookback_days, traffic_rule, revenue_group, maturity, source_report_link
```

```csv
week_start,week_end,timezone,channel,channel_key,spend,revenue,conversions,conversion_event,attribution_model,view_name,view_direction,lookback_days,traffic_rule,revenue_group,maturity,source_report_link
2026-08-31,2026-09-06,America/New_York,Google Ads,syn-google-ads,4200.00,12000.00,41.5,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settled,https://app.attributionapp.com/reports/EXAMPLE-MMM-W1?dashboard_report_id=EXAMPLEMMMW1000000000000000000000
2026-08-31,2026-09-06,America/New_York,Facebook,syn-facebook,3100.00,6510.00,25,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settled,https://app.attributionapp.com/reports/EXAMPLE-MMM-W1?dashboard_report_id=EXAMPLEMMMW1000000000000000000000
2026-08-31,2026-09-06,America/New_York,TikTok,syn-tiktok,0.00,0.00,0,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settled,https://app.attributionapp.com/reports/EXAMPLE-MMM-W1?dashboard_report_id=EXAMPLEMMMW1000000000000000000000
2026-08-31,2026-09-06,America/New_York,Unknown Source,syn-unknown-source,0.00,5000.00,18.5,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settled,https://app.attributionapp.com/reports/EXAMPLE-MMM-W1?dashboard_report_id=EXAMPLEMMMW1000000000000000000000
2026-09-07,2026-09-13,America/New_York,Google Ads,syn-google-ads,4350.00,10440.00,37.5,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settling,https://app.attributionapp.com/reports/EXAMPLE-MMM-W2?dashboard_report_id=EXAMPLEMMMW2000000000000000000000
2026-09-07,2026-09-13,America/New_York,Facebook,syn-facebook,2950.00,5750.00,22,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settling,https://app.attributionapp.com/reports/EXAMPLE-MMM-W2?dashboard_report_id=EXAMPLEMMMW2000000000000000000000
2026-09-07,2026-09-13,America/New_York,TikTok,syn-tiktok,0.00,0.00,0,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settling,https://app.attributionapp.com/reports/EXAMPLE-MMM-W2?dashboard_report_id=EXAMPLEMMMW2000000000000000000000
2026-09-07,2026-09-13,America/New_York,Unknown Source,syn-unknown-source,0.00,4300.00,16,Order Paid,linear,Default view,backward,30,Include All Traffic,All Revenue,settling,https://app.attributionapp.com/reports/EXAMPLE-MMM-W2?dashboard_report_id=EXAMPLEMMMW2000000000000000000000
```

Every spend, revenue, and conversions cell is the served value from that week's
report, read verbatim (currency symbol and separators stripped, nothing
rounded); the row's link is the report that served it. Conversions are
fractional: channels share credit for each conversion, so 41.5 means about 41 to
42 conversions' worth of credit. Unknown Source is kept as its own row, and
TikTok's served zero rows are kept (a zero-activity channel is still a channel).
No Total row is exported and no rows are summed into the file.

That is the whole file, exactly as it will be written, in one batch (9 lines,
the header included). Fingerprints, calculated over those exact bytes:
batch 1 `sha256:c9119be0b4ad0ff9d4a96287326c45e19ed29d8616846ed7c23d4423cd0adf4f`; whole file `sha256:83e709ec212e2465732e5daf424d650b77d06a801ab92a7b1f73b8cdc261a790`. After writing, I'll read the
file back and check both.

Copy check (the brain's calculation): each week's channel rows add up to that week's
served totals for spend, revenue and conversions, with "All Paid" left out of
the sum, so every figure was copied as served.

Summary channel left out (proposed, needs your yes): "All Paid" is a manual channel in
your channel list and is not declared as a summary channel in your setup, so I checked
it. The brain's calculation from the served rows: Google Ads 4200.00 +
Facebook 3100.00 = 7300.00 for the week of 2026-08-31, and 4350.00 + 2950.00 =
7300.00 for the week of 2026-09-07, which matches All Paid's served spend both
weeks. It re-counts spend already in those two channels, so a model would see
it twice. I propose leaving it out of the file; if you say no, it stays in and
is flagged. To make this automatic next time, declare it as a summary channel in your
setup.

Maturity: the week ending 2026-09-06 has settled (the brain's calculation: 2026-09-06 +
your 7-day settling horizon, the default you haven't customized, is on or
before 2026-09-15); the week ending 2026-09-13 is still settling (2026-09-13 +
7 days is after the as-of date), so its figures may still firm up.

How this feeds your MMM: this export is calibration and reference material -
per-channel attributed credit for setting priors and sanity-checking channel
contributions. The model's dependent variable (total weekly outcomes) comes
from your system of record, not from summing these rows.

Not in this export: promotions and discounts, price changes, offline media,
seasonality markers. They attach later as extra columns keyed on week_start.

Companion README (written beside the CSV, same yes):

```markdown
# MMM export: 2026-08-31 to 2026-09-13

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

What this is: weekly attributed spend, revenue, and conversions by channel,
from the "Default view" saved view (backward, linear attribution, Order Paid),
for calibrating a media-mix model. Built from Attribution reports; each row
links to the report that served it.

Columns:
- week_start, week_end: the Monday-to-Sunday week, America/New_York time.
- timezone: the project timezone the weeks are cut in.
- channel, channel_key: the channel name, and an ID that survives renames.
- spend, revenue: attributed spend and revenue for that channel that week.
- conversions: attributed conversions; channels share credit, so these can be
  fractional.
- conversion_event, attribution_model: what was counted, and how credit was
  shared.
- view_name, view_direction, lookback_days, traffic_rule, revenue_group: the
  saved-view settings that produced the row.
- maturity: settled, or settling (recent figures may still firm up).
- source_report_link: the Attribution report behind the row.

Do not add these rows up to get total sales. They are attributed credit on
one view's basis; the model's dependent variable (total weekly outcomes) comes
from your system of record.

Not included: promotions and discounts, price changes, offline media,
seasonality. Join them on week_start.

Left out: "All Paid", a rollup that re-counts Google Ads and Facebook spend.

Re-export when the settling weeks have settled, and whenever the view, model,
or conversion event changes.
```

Write these two files in your attribution-brain folder, to
`exports/mmm-export-2026-08-31_2026-09-13.csv` and
`exports/mmm-export-2026-08-31_2026-09-13.README.md`, leaving out "All Paid"?
(yes / no) The files are written only on your yes; exports/ is never
committed.

Next: say yes to write both files, then forward them to whoever runs your mix
model. If no one runs a mix model yet, your action plans and their tests are
your working tool today, and this export builds the history a model will need
later.
