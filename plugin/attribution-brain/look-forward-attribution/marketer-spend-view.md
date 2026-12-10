## 4. Marketer Spend View (look-forward), precisely

1. **The range selects the touches.** Their costs sum to the cohort's **Cost** (*touch-date-windowed*; can differ
   from the platform's calendar spend).
2. **Look forward.** **There is no time cap** on forward accrual.
3. **The scope decides where forward reach ends** (section 5): **Date range**, at the next visit after the range
   (subject to the traffic option); **Lifetime**, no visit takes over.
4. **Conversions dated before the range are never counted**; those dated **after** it are, if an in-range visit
   earned them.
5. **Periods keep growing.** Compare periods only after equal elapsed time, or use the Cohort report.
6. **Report four independent quantities:** Cost, Touches, Conversions, Revenue, each on its own basis (section 9).

**The lookback window does not apply to forward attribution** (the parameter-pool rule, section 1): a stored day
count is inert on a forward view. Never explain a forward-view result by its lookback value, or by its presence or
absence.

### Terminology (the vendor's UI)

- **"Lookback Window" is the NAME of the backward attribution type**; **"Marketer Spend View"** is the forward type.
- **The day-count control is nested inside the Lookback Window option** (presets 30 and 90, custom 1 to 365). **No
  day-count control appears when Marketer Spend View is selected.**
- **The dashboard chrome renders backward views as "Lookback Window (N days)"**, forward views as "Marketer Spend
  View (Date range)".
