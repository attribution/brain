# Attribution Types, Look-Forward Attribution & Cohort Economics, Explained

How Attribution's two **attribution types** (Lookback Window and Marketer Spend View), the two **look-forward
scopes** (Date range and Lifetime) and the **cohort report** work, and the traps each sets for a reader. Read this
before explaining any forward-view result or anomaly; `../../always-on.md` carries the compact no-semantics rule.

> **Provenance.** The vendor's documentation (Sources) and vendor-confirmed answers (Vendor-confirmed facts).

> **One-line summary.** **Lookback Window** (backward) takes the *conversions* dated in the range and looks back for
> the visits that earned them. **Marketer Spend View** (look-forward) takes the *visits* dated in the range and looks
> forward to the conversions they produced. The **model** then splits credit among the touchpoints let in.

---

Read `../../look-forward-attribution/view-parameter-pool.md` (1. A view is a parameter pool, not a report definition) when you decide which of a view's settings a report reads, or explain a result by a view setting.

## 2. Why two directions exist

- **Backward:** *"What drove the conversions that closed this period?"*
- **Look-forward:** *"For the money I spent this period, what did it eventually generate?"* ROAS and the Cohort
  report are built on it. A backward model **systematically misleads on recent spend** (its revenue hasn't happened
  yet). Look-forward matters most for **long sales cycles (B2B)** and **subscription / repeat-purchase B2C**.

---

Read `../../look-forward-attribution/lookback-window.md` (3. Lookback Window (backward), precisely) when you read or explain a result on a backward (Lookback Window) view.

Read `../../look-forward-attribution/marketer-spend-view.md` (4. Marketer Spend View (look-forward), precisely) when you read or explain a result on a look-forward (Marketer Spend) view.

Read `../../look-forward-attribution/look-forward-scopes.md` (5. The two look-forward scopes) when a forward view's `look_forward_scope` (Date range or Lifetime) decides what a figure means.

Read `../../look-forward-attribution/traffic-options.md` (6. Traffic options and the cutoff event) when a view's traffic options or cutoff event bear on a result.

Read `../../look-forward-attribution/worked-example-a.md` (7. Worked example A: one visitor, four readings (vendor example)) when you need a worked case of one visitor read four ways.

Read `../../look-forward-attribution/worked-example-b.md` (8. Worked example B: forward reach under traffic rules (Date range scope)) when you need a worked case of forward reach under traffic rules.

Read `../../look-forward-attribution/reading-rules.md` (9. Reading rules (the traps, stated as rules)) when you explain any forward-view result or anomaly.

Read `../../look-forward-attribution/cohort-economics.md` (10. Subscription cohort economics (the Cohort report)) when you read or explain the Cohort report.

## 11. Choosing (vendor guidance)

- **Lookback Window** for outcome-anchored questions: what a period sold, reconciling with other tools.
- **Marketer Spend View** to judge spend ("for my spend, what did I get?"): long B2B cycles, subscription and repeat
  purchase, promo evaluation.
- **Date range scope** by default; **Lifetime** when renewals and reorders are a large share of revenue.
- A second saved view can read the same project the other way; type, traffic option and model travel with the view.

---

Read `../../look-forward-attribution/tooling-notes.md` (12. Tooling notes (Attribution MCP)) when you call an Attribution report tool and need its served shape or a known quirk.

Read `../../look-forward-attribution/checking-vendor-semantics.md` (13. Checking vendor semantics (when a served shape surprises)) when a served shape surprises you.

Read `../../look-forward-attribution/vendor-confirmed-facts.md` (Vendor-confirmed facts) when you would assert what a platform parameter means, which needs a vendor confirmation.

## Scope reading

For a forward view only (the parameter-pool rule): read `look_forward_scope` from `list_project_views` for the view
the skill binds; never take it from a header or assume it.

- `date_range` or missing: read as usual.
- `lifetime`: never narrate the rows-vs-collected gap as missing, lost or unattributed revenue (it is credit held by
  visits outside the range); never round fractional conversion counts into "N orders" or "closed N deals"; say that
  conversions dated before the range are excluded.
- Any other value: say the served value is unexpected and its meaning unverified, check the vendor changelog, and
  read with Date range behavior plus that disclosure (sections 5 and 9).

## Still open (do not assert until answered)

1. How a Lifetime-scope report header renders (not yet observed).

## Sources

- [Attribution types](https://docs.attributionapp.com/docs/attribution-types)
- [Traffic options](https://docs.attributionapp.com/docs/traffic-options)
- [Cohort](https://docs.attributionapp.com/docs/cohort)
- [MCP Tools Changelog](https://docs.attributionapp.com/docs/mcp-changelog)
