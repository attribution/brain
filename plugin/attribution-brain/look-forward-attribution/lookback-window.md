## 3. Lookback Window (backward), precisely

1. **The range selects the conversions.** Every conversion dated in the range is in.
2. **The window selects the visits.** Visits up to N days before each conversion may take credit.
   Offered: presets of 30 and 90 days, or any custom length from 1 to 365. Never assume a closed
   list of values: existing views carry other custom values (180, say).
3. **A conversion with no visit inside the window drops out of the modeled data entirely.** It is
   not counted in All Traffic at all; it appears only in **Raw Traffic** (Attribution types doc,
   2026-10-04; backward views only). A window shorter than a typical journey therefore does two
   things: it gives all credit to the touches near the decision, and it **drops conversions whose
   touches are all older than the window**. A window longer than the journey changes little. The
   MCP's dashboard report serves no Raw Traffic row, so this is checked
   by the buyer in the Attribution dashboard, not by a tool call.
4. **Periods settle.** A conversion is counted in the period it happened, so a backward period's
   numbers are final once the period ends. This makes it the type for reporting what a period sold
   and for reconciling with tools that also count by conversion date.

Guidance from the vendor: match the window to how long customers take to decide.

The lookback's familiar **dilution** under Linear (a longer backward window admits more
touchpoints, so per-touch credit shrinks) is a backward-view property only.

---
