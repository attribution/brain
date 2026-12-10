## 8. Worked example B: forward reach under traffic rules (Date range scope)

One visitor: 1/1 Channel 1 touch (cost $1) and Channel 2 touch ($2); 1/2 Channel 1 touch ($1) and Conversion Event 1
(revenue $3); 2/2 Event 2 ($5); 2/15 direct touch ($0); 2/20 Event 2 ($5); 2/28 Channel 3 touch ($1); 3/1 Event 3 ($7).

| # | Range | Conv. event | Traffic rule | Cost | Conv. | Revenue | Why |
|---|---|---|---|---|---|---|---|
| 1 | 1/1 only | Event 1 | All | $3 | 0 | $0 | Conversions happen after the range; recent spend shows no return yet |
| 3 | 1/1 to 1/31 | Event 2 | All | $4 | 1 | $8 | Forward reach stops at the 2/15 direct touch |
| 4 | 1/1 to 1/31 | Event 2 | Exclude Direct | $4 | 2 | $13 | 2/15 direct ignored, reach extends to 2/20 |
| 5 | 1/1 to 1/31 | Event 1 | Exclude after Conv. 1 | $4 | **1** | **$20** | One Event-1 conversion, revenue from all four revenue events |
| 7 | 2/1 to 2/28 | Event 2 | Exclude after Conv. 1 | $1 | 0 | $0 | Later revenue reassigned to the earlier cohort |

Rows **1** (recent spend looks dead but isn't), **5** (different bases), **7** (an empty range can be a rule artifact).
