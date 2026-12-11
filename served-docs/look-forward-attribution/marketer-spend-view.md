## 4. Marketer Spend View (look-forward), precisely

1. **The range selects the touches.** Every touch timestamped in the range forms the cohort. Their
   costs sum to the cohort's **Cost** (so Cost is *touch-date-windowed*, and can differ from the
   ad platform's calendar spend for the same month).
2. **Look forward.** From each touch, accrue the conversions and revenue that follow. **There is no
   time cap** on forward accrual (vendor-confirmed). No elapsed-time window ends
   forward credit.
3. **The scope decides where forward reach ends** (section 5): under **Date range** scope at the
   next visit after the range (subject to the traffic option); under **Lifetime** scope no visit
   takes over.
4. **Conversions dated before the range are never counted**: a visit never collects a purchase
   that happened before it. Conversions dated **after** the range are counted in, if an in-range
   visit earned them.
5. **Periods keep growing.** A January visit can collect a March purchase, so last month's revenue
   rises for as long as its customers keep buying. Compare periods only after equal elapsed time,
   or use the Cohort report, which lines periods up by age.
6. **Report four independent quantities:** Cost, Touches, Conversions, Revenue, each on its own
   basis (the source of the ratio traps in section 9).

**The lookback window does not apply to forward attribution** (vendor-confirmed). This
is one instance of the parameter-pool rule (section 1): a forward view can still store a day count,
and `list_project_views` serves it, because the view is a pool; Marketer Spend View simply doesn't
draw on it, so on a forward view the stored value is inert. `get_project_context` and report
headers omit it on forward views (changelog). Never explain a forward-view result
by its lookback value, and never treat the value's presence or absence as meaningful.

### Terminology (the vendor's UI)

The names above are the vendor's own UI names (vendor-confirmed):

- **"Lookback Window" is the NAME of the backward attribution type**, and **"Marketer Spend View"
  is the name of the forward type**. In the view editor they are the two attribution-type options.
- **The day-count control is nested inside the Lookback Window option.** It belongs to the
  backward type: presets 30 and 90, or a custom value 1 to 365
  ([Attribution types](https://docs.attributionapp.com/docs/attribution-types)). **No day-count control appears in the view editor when Marketer Spend View is
  selected.**
- **The dashboard chrome renders backward views as "Lookback Window (N days)"**, and forward views
  as, e.g., "Marketer Spend View (Date range)".

---
