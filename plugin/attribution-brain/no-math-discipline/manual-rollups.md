## Manual rollups double-count (exclude declared aggregation channels)

A **manual rollup / aggregation channel** re-slices spend already counted under
a real channel; its rows are terminal, so the **no-parent-double-count** check
does **NOT** catch it. Every leaf-walking skill **excludes leaves under the
channels declared in `manual_rollup_channels`** (config) from its **candidate
population, its sums, and its rankings**.

- By **declaration, not auto-detection**. `orientation` **flags** suspected
  rollups (a `Type: manual` channel whose Spend matches another channel's or the
  Total) for the buyer to declare; it **never auto-excludes**.
- Empty / undeclared: proceed, and **note** no rollup is excluded.
- `weekly-pacing-review`'s **topline** reads the server **Total** row (no
  exclusion needed); its **movers** exclude declared rollups.
