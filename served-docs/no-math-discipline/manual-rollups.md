## Manual rollups double-count (exclude declared aggregation channels)

A **manual rollup / aggregation channel** re-slices spend already counted under
a real channel — e.g. an "all paid" or "all <platform>" bucket whose Spend
equals a real channel's Spend or the server Total. Its rows are **terminal**, so
the **no-parent-double-count** check does **NOT** catch the overlap (that check
guards parent↔child nesting; this is **cross-channel** re-slicing — the rollup
and the real channel are both top-level terminal leaves).

Every leaf-walking skill must therefore **exclude leaves under the channels
declared in `manual_rollup_channels`** (config) from its **candidate population,
its sums, and its rankings**. Summing or ranking a rollup leaf alongside the real
channel it re-slices double-counts the same dollars.

- The exclusion is by **declaration, not auto-detection**: the MCP flags
  `Type: manual` but does not definitively mark a spend-re-slicer (benign
  $0-spend organic buckets are also `manual`). `orientation` **flags** suspected
  rollups (a `Type: manual` channel whose Spend matches another channel's or the
  Total) for the buyer to declare; it **never auto-excludes** an undeclared node.
- If `manual_rollup_channels` is empty / undeclared, the skill proceeds but
  **notes** it is not excluding any rollup — so undeclared overlap is visible,
  not silent.
- `weekly-pacing-review`'s **topline** reads the server-computed **Total** row
  (authoritative — the server does not double-count), so no exclusion is needed
  there; its **movers** walk top-level channels and must exclude declared rollups.

All tree-walking skills inherit this.
