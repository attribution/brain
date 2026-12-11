## Attributed credit is not causal incrementality (the ranking's limit)

Any ranking or verdict built on attributed `Profit (loss)` inherits
**attribution's limit**: attributed credit is **not** causal incrementality.
The direction of the error depends on the leaf's channel type:

- **Direct-response / last-touch-credited** leaves — attributed revenue tends to
  **OVERstate** causal contribution, so the attributed loss of cutting is a
  **ceiling** (true incremental loss is lower).
- **Upper-funnel / assist** channels — attributed revenue tends to **UNDERstate**
  the loss, because cutting them risks **downstream conversions credited to other
  touches**; there the attributed sum is a **floor**, not a ceiling.

Attribution alone **cannot distinguish genuine waste from an under-attributed
upper-funnel channel** — and those are exactly the channels a `Profit (loss)`
ranking surfaces as top "leaks." Distinguishing them needs an **incrementality
test or a media-mix model the brain does not have**. Both rank-based skills —
**profit-leak-finder** and **budget-reallocation-grounded** — inherit this limit
and surface the ambiguity **once per cut-recommendation set** (not per leaf, to
avoid drowning the output).
