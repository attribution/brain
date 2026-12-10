   > ⚠ DEPENDENCY — most likely silent-break point.
   > The dashboard response is markdown-only. Leaf vs parent status is
   > inferred from the `└─` indent glyphs and depth: a row is a
   > **terminal leaf** if no row immediately below it has a greater
   > indent depth. If Attribution changes the indent character or
   > rendering, this detection silently mislabels parents as leaves (or
   > vice versa). Future hardening: cross-reference `get_filter_tree`
   > (JSON) to confirm leaf status by topology; deferred (the extra call
   > doubles latency for marginal steady-state robustness).
