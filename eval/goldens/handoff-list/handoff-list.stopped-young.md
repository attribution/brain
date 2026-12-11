<!-- Pinned reference (../handoff-list/SKILL.md, step 1): the hand-off list from keyword-leak-report.stopped-and-young.dtc.md, SYNTHETIC store Acme (project 1234), Claude chat. The two pause-test keywords go first (test lines, never cut); the report's two age sections travel as their own sections, after the test lines: Already stopped (confirm it was intended) and Too young to judge (watching). The CSV carries them as rows with the sections "already stopped" and "watch". Figures are synthetic. -->
**Customer:** Make a list for the search team.

**Brain:**

**6 keywords for the search team** (Jul 28 to Oct 25, 2026, the 90 days of the keyword leak report [R1, R2, R3])

In the pause test proposed today (kept on every list until the test is decided):

1. **corporate gift boxes** (Google Ads, Search - Corporate): $1,180.00 spent, no orders and no corporate gift forms. In the pause test proposed today: can it be paused on Oct 27?
2. **bulk gift baskets** (Google Ads, Search - Corporate): $940.00 spent, no orders and no corporate gift forms. In the pause test proposed today: can it be paused on Oct 27?

Already stopped: confirm it was intended

3. **wholesale holiday gift sets** (Google Ads, Search - Generic): $610.00 spent from Jul 28 to Sep 10, none since. This stopped spending on its own before Sep 11: was that intended?
4. **custom logo gift box** (Google Ads, Search - Generic): $380.00 spent from Jul 28 to Sep 10, none since. This stopped spending on its own before Sep 11: was that intended?

Too young to judge: watching

First spend inside the last 45 days:
5. **advent calendar gift box** (Google Ads, Search - Advent): first spent inside the last 45 days, $290.00, no orders yet. Nothing to do yet; we re-read it when it has a full 90 days.

Under a line you ramped:
6. **advent calendar for adults** (Google Ads, Search - Seasonal): under Search - Seasonal, which you ramped on Oct 12; $240.00, no orders yet. Nothing to do yet; we re-read it once the campaign has a full week after the ramp.

Here are both files: acme-handoff-search-team-2026-10-26a.md and acme-handoff-search-team-2026-10-26a.csv.

```csv
item,channel,campaign,period,spend,result,change,question,read,link,section
corporate gift boxes,Google Ads,Search - Corporate,2026-07-28 to 2026-10-25,$1180.00,0 orders; 0 corporate gift forms,,In the pause test proposed today: can it be paused on Oct 27?,R1 R2,https://app.attributionapp.com/reports/EXAMPLE-KA-R1?dashboard_report_id=EXAMPLEKAR1,test
bulk gift baskets,Google Ads,Search - Corporate,2026-07-28 to 2026-10-25,$940.00,0 orders; 0 corporate gift forms,,In the pause test proposed today: can it be paused on Oct 27?,R1 R2,https://app.attributionapp.com/reports/EXAMPLE-KA-R1?dashboard_report_id=EXAMPLEKAR1,test
wholesale holiday gift sets,Google Ads,Search - Generic,2026-07-28 to 2026-09-10,$610.00,0 orders,$0.00 from 2026-09-11 to 2026-10-25,This stopped spending on its own before Sep 11: was that intended?,R1 R3,https://app.attributionapp.com/reports/EXAMPLE-KA-R3?comparison_report_id=EXAMPLEKAR3,already stopped
custom logo gift box,Google Ads,Search - Generic,2026-07-28 to 2026-09-10,$380.00,0 orders,$0.00 from 2026-09-11 to 2026-10-25,This stopped spending on its own before Sep 11: was that intended?,R1 R3,https://app.attributionapp.com/reports/EXAMPLE-KA-R3?comparison_report_id=EXAMPLEKAR3,already stopped
advent calendar gift box,Google Ads,Search - Advent,2026-09-11 to 2026-10-25,$290.00,0 orders,first spent inside the last 45 days,Nothing to do yet; we re-read it when it has a full 90 days.,R1 R3,https://app.attributionapp.com/reports/EXAMPLE-KA-R3?comparison_report_id=EXAMPLEKAR3,watch
advent calendar for adults,Google Ads,Search - Seasonal,2026-07-28 to 2026-10-25,$240.00,0 orders,under Search - Seasonal (you ramped it on Oct 12),Nothing to do yet; we re-read it once the campaign has a full week after the ramp.,R1,https://app.attributionapp.com/reports/EXAMPLE-KA-R1?dashboard_report_id=EXAMPLEKAR1,watch
```

`Audit: hand-off list · from [R1, R2, R3] of the keyword leak report · 2 in the pause test (first, never cut); 2 already stopped and 2 too young, each in its own section; no other keyword had no results`
