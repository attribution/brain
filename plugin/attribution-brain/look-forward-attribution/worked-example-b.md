## 8. Worked example B: forward reach under traffic rules (Date range scope)

A single visitor (cost = ad touches; revenue = conversion events):

| When | Event | Cost / Revenue |
|---|---|---|
| 1/1 8:30 | Channel 1 touch | Cost $1 |
| 1/1 8:32 | Channel 2 touch | Cost $2 |
| 1/2 1:20 | Channel 1 touch | Cost $1 |
| 1/2 1:20 | Conversion Event 1 | Revenue $3 |
| 2/2 | Conversion Event 2 | Revenue $5 |
| 2/15 | Direct touch | Cost $0 |
| 2/20 | Conversion Event 2 | Revenue $5 |
| 2/28 | Channel 3 touch | Cost $1 |
| 3/1 | Conversion Event 3 | Revenue $7 |

| # | Range | Conv. event | Traffic rule | Cost | Conv. | Revenue | Why |
|---|---|---|---|---|---|---|---|
| 1 | 1/1 only | Event 1 | All | $3 | 0 | $0 | Conversions happen after the range; recent spend shows no return yet |
| 2 | 1/1 to 1/2 | Event 1 | All | $4 | 1 | $8 | Event 1 ($3) plus forward accrual to Event 2 ($5); under Date range, stops at the 2/15 direct touch |
| 3 | 1/1 to 1/31 | Event 2 | All | $4 | 1 | $8 | Under Date range, forward reach stops at the 2/15 direct touch |
| 4 | 1/1 to 1/31 | Event 2 | Exclude Direct | $4 | 2 | $13 | 2/15 direct ignored, reach extends to 2/20: +1 conversion, +$5 |
| 5 | 1/1 to 1/31 | Event 1 | Exclude after Conv. 1 | $4 | **1** | **$20** | One Event-1 conversion, but revenue accrues from all four revenue events |
| 6 | 2/1 to 2/28 | Event 2 | All | $1 | 1 | $12 | New cohort (2/15, 2/28); Event 2 ($5) + Event 3 ($7) |
| 7 | 2/1 to 2/28 | Event 2 | Exclude after Conv. 1 | $1 | 0 | $0 | Later revenue reassigned to the earlier cohort; this range shows empty |
| 8 | 1/2 to 2/28 | Event 2 | Exclude after Conv. 2 | $2 | 2 | $20 | 1/1 touches outside the range, so their cost doesn't show |

Rows to internalize: **1** (recent spend looks dead but isn't), **5** (1 conversion, $20 revenue:
different bases), **7** (an empty range can be a rule artifact).

---
