### How this feeds MMM and experiments (positioning)

Attribution, experiments, and MMM answer different questions and check each
other. Attribution says which touches got credit; experiments (holdouts,
pause-tests; `../../decision-framework.md`, `DF-TEST`) measure causal lift in one
place at one time; an MMM estimates each channel's contribution to **total**
outcomes across time.

- **This export is calibration and reference material for an MMM**, not its
  dependent variable. Per-channel attributed revenue helps set priors and
  sanity-check the model's channel contributions.
- **The model's dependent variable (total weekly outcomes) comes from the
  buyer's system of record** (the order system, the finance ledger, the CRM),
  **not from summing this export's rows.** Attributed rows are credit on one
  view's basis, with Unknown Source as its own row; summing them is neither the
  business's total nor this skill's job, and the skill never does it.

### Covariate slot (not in this export)

An MMM also needs customer-supplied events the attribution data does not
contain: **promotions and discounts, price changes, offline media (TV, radio,
print, out-of-home), seasonality markers, stock-outs, and launches.** This
export does **not** contain them. They will attach later as extra columns
keyed on `week_start` (the same Monday-start weeks, the same timezone), so the
buyer can join their own covariate sheet without re-keying. The brain's own
place for them is the **Covariates** section of the plan ledger
(`../../config-resolution/plan-ledger.md`, Plan and test ledger): dated, buyer-attested
events the buyer can record through the write gate and join by week.
