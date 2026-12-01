<!-- Pinned reference (../orientation/SKILL.md A6b; ../pick-conversion-event/SKILL.md step 0): on the SYNTHETIC store Acme (project 1234), a Claude chat, the account confirmed. The customer names an event that is not in the project's event list (Order Paid, Draft Order Created, Draft Order Completed, Checkout Started). The brain matches the name before any read: no exact match, so one line asking which they mean, the closest names numbered, and no read on a guessed name. Part 2: the answer by number; the read runs on that event, named in its audit line. -->
## Part 1 - no exact match

**Customer:** How much revenue came from draft orders last month?

**Brain:**

I don't see an event called draft orders. Did you mean 1 Draft Order Created or 2 Draft Order Completed?

## Part 2 - the answer

**Customer:** 2.

**Brain (the read's head):**

- **[R1] Revenue on Draft Order Completed, Sep 1 to Sep 30, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-NE-R1?dashboard_report_id=EXAMPLENER10000000000000000000000)
  `Audit: get_dashboard_report · "Net Revenue" (5678) · backward · lookback 30 days · linear · Draft Order Completed, the event you chose · 2026-09-01 to 2026-09-30`
