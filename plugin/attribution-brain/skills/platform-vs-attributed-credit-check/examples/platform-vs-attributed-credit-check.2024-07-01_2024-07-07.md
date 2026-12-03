Analysis: platform vs Attribution credit check (platform: Meta)

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

Audit: get_dashboard_report · "Default view" · linear · Order Paid · 2024-07-01 to 2024-07-07 · why: the same window the platform figures cover

### Side-by-side (mapped channel: Facebook)
| Metric        | Platform (Meta)  | Attribution (shared credit) | Direction        |
| Spend         | $11,500.00       | $11,681.04            | about the same         |
| Revenue       | $45,000.00       | $16,388.33            | Attribution lower      |
| ROAS          | 4.06x            | 1.40x                 | Attribution lower — different denominators, gap expected |
| Conversions   | —                | 75.7                  | (not pasted)           |

### What this means
With credit shared across every ad and visit before each sale, Attribution
credits the Facebook channel with
lower Revenue than the platform self-reports for the window 2024-07-01
to 2024-07-07. Possible explanations include the platform's last-click
count crediting touches Attribution distributes across other channels,
impression-only (no-click) conversions counted by the platform but not by Attribution,
or window-edge timing differences. The ROAS figures reflect this: Meta's
last-click 4.06x and Attribution's served 1.40x are computed on different
denominators, so the gap is expected — the brain shows both served values
with a direction word and never recomputes or equates them.

### Re-run option
This comparison shares credit across every ad and visit before each sale. To
see how the gap changes, ask me to re-run it giving all credit to the last
touch, all to the first touch, more to touches nearer the sale, or most to the
first and last touch.

### Do this now
1. **Don't take Meta's self-reported revenue at face value.**
   *Why: Meta reports $45,000.00 for the window; Attribution credits Facebook
   less under multi-touch. Confidence: high the gap is real, expected from
   different denominators.*
2. **Compare the two ROAS figures as directions, not equals.**
   *Why: platform last-click ROAS and Attribution's multi-touch ROAS use
   different denominators — a gap is expected, not an error.*
3. **Re-run under last-touch before matching them up.**
   *Why: last-touch is closest to how Meta counts, so it shows whether the gap is
   model choice or a tracking issue. Trigger: if it persists, investigate tracking.*

Next: re-run it giving all credit to the last touch, to see whether the gap
closes on Meta's last-click count.
