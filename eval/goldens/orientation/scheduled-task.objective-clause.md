<!-- Pinned reference (../../settings.md, section 3, the clause words, and section 1b, The objective; weekly-pacing-review, create-on-yes). SYNTHETIC store Acme (project 1234), a chat inside the Acme Project with the scheduling tool, after the objective of settings.objective-periods.md was read back (two periods, a line range, a step cap, a spend ceiling, an allocation) and with Draft Orders set as an order type. Part 1: the weekly briefing's prompt carries the settings clause in its compact words: only the items the customer set, the order-type line, then one "period" item per period with its parts joined by commas, then the allocation; nothing generic is written. The plan holds no dated entries, so the prompt has no re-check lines. Part 2: the scheduled run reads the clause as the settings in force and pairs the comparisons with October's period, the peak. -->
## Part 1 - the prompt with two periods

**Customer:** Set up the weekly briefing.

**Brain:**

I'll create **Acme weekly briefing** in your Scheduled tasks: Weekly on Monday at 6:47 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234); settings: Draft Orders are orders; period off-season Feb-Aug: blended floor 2.5x, paid floor 2x; period peak Sep-Dec: paid floor 2x, Search - Brand 4x to 6x, step cap 40%, ceiling $20,000 a month; 30% of Draft Orders to marketing. Weekly briefing: what changed, what is due, and what to do next, and build the dashboard.

Shall I create it?

`Audit: tasks: listed 0; no change`

## Part 2 - the run reads the clause

**First message (the scheduled prompt, on Monday, Oct 19):** For Acme (project 1234); settings: Draft Orders are orders; period off-season Feb-Aug: blended floor 2.5x, paid floor 2x; period peak Sep-Dec: paid floor 2x, Search - Brand 4x to 6x, step cap 40%, ceiling $20,000 a month; 30% of Draft Orders to marketing. Weekly briefing: what changed, what is due, and what to do next, and build the dashboard.

**Brain (one line of the update):**

Paid alone returned 2.19x, the brain's calculation, above the peak paid floor of 2x (yours); Search - Brand returned 4.00x [R1], at its own target of 4x (expected 4x to 6x).

`Audit: settings: from the task prompt; yours: order-type lines Draft Orders (yours), periods off-season and peak (yours), order-type allocations 30% of Draft Orders (yours); in force: peak (October)`
