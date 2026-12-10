## 3. Lookback Window (backward), precisely

1. **The range selects the conversions** dated in it.
2. **The window selects the visits:** up to N days before each conversion. Presets 30 and 90, or custom 1 to 365;
   never assume a closed list.
3. **A conversion with no visit inside the window drops out of the modeled data entirely**: not in All Traffic,
   only in **Raw Traffic**. A short window gives credit to touches near the decision and **drops conversions whose
   touches are all older than the window**. The MCP serves no Raw Traffic row, so the buyer checks this in the
   Attribution dashboard.
4. **Periods settle:** a backward period's numbers are final once it ends.

Dilution under Linear (a longer window admits more touchpoints) is a backward-view property only.
