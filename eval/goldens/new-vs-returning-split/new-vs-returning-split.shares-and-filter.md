<!-- Pinned reference (new-vs-returning-split steps 2 and 8): on the SYNTHETIC store Acme (project 1234). Part 1: a share the report serves is quoted and said to be the report's; a share it does not serve (a week's) is the code tool's, its inputs shown, labeled the brain's calculation. Part 2: the session's view filters by a detail on the purchase and the brain did not call the report on it: the no-semantics rule, "unverified", in the audit line and in plain words. Part 3: the server refused the call: the audit line quotes the refusal. The figures are the mock's. -->
## Part 1 - shares, served and calculated

37.5% of purchases and 34.4% of revenue were first-time ones, the report's own shares [R1].

In the week of Sep 15, 38.1% of purchases were first-time ones (the brain's calculation: 32.0 first-time of 84.0 purchases, 32.0 + 52.0, from the report's week rows [R1]).

## Part 2 - a filtered setup the brain did not run

I didn't run the first-time buyers report on "Net Revenue - Gifts only": it filters by a detail on the purchase, and whether that applies to this report isn't confirmed, so I used "Net Revenue" instead.

`Audit: get_first_time_purchasers_report · not run on 5690: whether its filter applies to this report is unverified · ran on "Net Revenue" (5678) instead, the same revenue setting, no event property filter`

## Part 3 - a filtered setup the server refused

Attribution refused the first-time buyers report on "Net Revenue - Gifts only": it filters by a detail on the purchase. I used "Net Revenue" instead.

`Audit: get_first_time_purchasers_report · "Net Revenue - Gifts only" (5690) · refused by the server: "<the server's message, word for word>" · ran on "Net Revenue" (5678) instead`
