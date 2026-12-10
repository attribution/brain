# Attribution Types, Look-Forward Attribution & Cohort Economics, Explained

A concrete reference for how Attribution's two **attribution types** work (Lookback Window and
Marketer Spend View), the two **look-forward scopes** of Marketer Spend View (Date range and
Lifetime), how the **cohort report** uses look-forward to show break-even and lifetime value, and
the specific traps each creates for anyone (human or agent) reading the numbers. Built from
Attribution's own documentation and worked examples plus vendor-confirmed engineering answers.
Reusable across projects.

> **Provenance.** Synthesized from the vendor's documentation and worked examples (Sources, below)
> and from facts the vendor confirmed.
>
> - The forward facts are **vendor-confirmed**: the lookback window is not read by forward
>   attribution, and forward accrual has **no time cap**. The next-touch boundary holds **under
>   Date range scope** only (section 5).
> - The UI terminology is the Attribution dashboard's own (section 4).
> - **The lookback figure on forward views.** The vendor's MCP changelog
>   (https://docs.attributionapp.com/docs/mcp-changelog) records that a forward view's lookback
>   figure is suppressed: `get_project_context` and report headers omit it on forward views, but
>   `list_project_views` serves the whole parameter pool for every view, lookback included.
>   Neither presence nor absence means anything (section 1).
> - Kept at the plugin root for the brain. This is the fuller handler behind the no-semantics rule in `../../always-on.md`, which carries the compact form of
>   the parameter-pool rule and the scope facts in the Layer-1 floor. Read this before explaining
>   any forward-view result or anomaly.

> **One-line summary.** An attribution type decides which end of the journey the date range
> anchors on. **Lookback Window** (backward) takes the *conversions* dated in the range and looks
> back a set number of days for the visits that earned them. **Marketer Spend View**
> (look-forward) takes the *visits* dated in the range and looks forward to the conversions they
> went on to produce. The attribution **model** then splits credit among whichever touchpoints the
> type (and the traffic option) let in.

---

Read `../../look-forward-attribution/view-parameter-pool.md` (1. A view is a parameter pool, not a report definition) when you decide which of a view's settings a report reads, or explain a result by a view setting.

## 2. Why two directions exist

- **Backward (Lookback Window).** The range catches **conversions**. For each one, look *back*
  through the window for the touches that earned it. Answers: *"What drove the deals or purchases
  that closed this period?"*
- **Look-forward (Marketer Spend View).** The range catches **touches** (ad clicks, visits). For
  each, look *forward* to the conversions and revenue that followed. Answers: *"For the money I
  spent this period, what did it eventually generate?"* This is why ROAS and the Cohort report are
  built on it.

**On "arbitrariness."** Look-forward does not remove boundary choices; it relocates them. It casts
its net the other way, and that net still has edges (the scope, the traffic option, the date range
you chose). Its real contribution is that its direction matches the question a marketer asks: a
marketer controls **spend**, not conversions. A backward model answers an outcome-anchored question
and therefore **systematically misleads on recent spend**: recent spend looks like a loss because
its revenue hasn't happened yet.

Look-forward matters most for **long sales cycles (B2B)** and **subscription / repeat-purchase
B2C**, where revenue from one acquiring touch accrues over weeks or months.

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

- **Lookback Window** to report what a period sold and where it came from, and to reconcile with
  other tools. Prefer it whenever the question is anchored on outcomes ("what drove the conversions
  that closed this period?").
- **Marketer Spend View** to judge spend: what the ads that ran in a period brought back. Any "for
  my spend, what did I get?" question is literally the look-forward question; the backward report
  will mislead on recent periods. Long B2B cycles, subscription and repeat purchase, and promo
  evaluation (the Cohort report's absolute-revenue view) all belong here.
- **Date range scope** by default; **Lifetime** when renewals and reorders are a large share of
  revenue.
- A second saved view can read the same project the other way; type, traffic option and model all
  travel with the view.

---

Read `../../look-forward-attribution/tooling-notes.md` (12. Tooling notes (Attribution MCP)) when you call an Attribution report tool and need its served shape or a known quirk.

Read `../../look-forward-attribution/checking-vendor-semantics.md` (13. Checking vendor semantics (when a served shape surprises)) when a served shape surprises you.

Read `../../look-forward-attribution/vendor-confirmed-facts.md` (Vendor-confirmed facts) when you would assert what a platform parameter means, which needs a vendor confirmation.

## Scope reading

The one home of the step every skill that binds a view points at, for a forward view only (the parameter-pool
rule): read `look_forward_scope` from `list_project_views` for the view the skill binds; never take it from a header
or assume it.

- `date_range` or missing: read as usual.
- `lifetime`: never narrate the rows-vs-collected gap as missing, lost or unattributed revenue (it is credit held by
  visits outside the range); never round fractional conversion counts into "N orders" or "closed N deals"; say that
  conversions dated before the range are excluded.
- Any other value: say the served value is unexpected and its meaning unverified, check the vendor changelog, and
  read with Date range behavior plus that disclosure (sections 5 and 9).

## Still open (do not assert until answered)

TODO: once a paths header without the attribution model is available in the Attribution MCP, drop the paths caveat in section 12.
TODO: once a DESCRIBE endpoint per report is available in the Attribution MCP, read the section 1 table from it.

1. How a Lifetime-scope report header renders (not yet observed).

## Sources

- [Attribution types](https://docs.attributionapp.com/docs/attribution-types)
- [Traffic options](https://docs.attributionapp.com/docs/traffic-options)
- [Cohort](https://docs.attributionapp.com/docs/cohort)
- [MCP Tools Changelog](https://docs.attributionapp.com/docs/mcp-changelog)
