# The capability lines

Every line of the brain's capability map: its id, group, brain, the skill behind it, the ability and its example.
`npm run capability-map` checks this table and draws from it the plugin's `plugin/attribution-brain/capability-map.md`
(the answer to "what can you do", per brain) and the Quickstart's list. Edit this table, then run it. It lives
outside the plugin because nothing at run time reads it: the plugin carries only what it draws.

## Every line

| Id | Group | Brain | Skill | Ability | Example |
|---|---|---|---|---|---|
| morning-check | Running the account | ecommerce | weekly-pacing-review | The morning check: what's running, what's due, and anything that needs you today | "Give me my morning check." |
| briefing | Running the account | both | briefing | A briefing on your marketing: what's working, what isn't, and what to do next | "Brief me on my marketing." |
| weekly-pacing | Running the account | ecommerce | weekly-pacing-review | Weekly pacing: last week against the week before | "How did last week go?" |
| profit-leaks | Finding problems | ecommerce | profit-leak-finder | Money-losing campaigns, ad sets and keywords, worst first | "Where am I losing money?" |
| tracking-health | Finding problems | both | orientation | Tracking health: how much of your revenue has no channel attached, and what to fix first | "How healthy is my tracking?" |
| budget-moves | Deciding | ecommerce | budget-reallocation-grounded | Where to move budget: three cut depths, each with the revenue at stake | "Should I cut Meta?" |
| new-vs-returning | Deciding | ecommerce | new-vs-returning-split | New versus returning customers, channel by channel | "Are we winning new customers or just bringing back old ones?" |
| payback | Deciding | ecommerce | cohort-payback-review | Payback: how long each month's new visitors take to earn back what you spent | "How long until my cohorts pay back?" |
| payback-by-channel | Deciding | b2b | cohort-payback-review | Payback by channel: how long each channel takes to earn back its spend in won deals | "Which channels pay back fastest?" |
| closed-won | Deciding | b2b | closed-won-revenue-attribution | Where your won deals came from, channel by channel | "Which channels drove our won deals?" |
| cost-per-opportunity | Deciding | b2b | closed-won-revenue-attribution | What a sales opportunity costs you, by channel | "What's my cost per opportunity?" |
| model-compare | Deciding | both | pick-attribution-model | Any read again with the credit shared another way, to see whether the answer holds | "What would this look like under first-touch?" |
| dashboard | Reports for others | both | dashboard | A dashboard: one page to run the account from | "Make me a dashboard." |
| settings | Setup | both | orientation | Your settings and your objective, said in plain words: what to grow, by when, at what return, and the lines to leave alone | "Our objective: grow revenue this quarter, at 3x or better." |
| settings-file | Setup | both | orientation | Your settings, saved in this account's Claude Project, so every chat there starts with them | "Save my settings to this Project." |
| plan-file | Setup | both | orientation | Your plan, saved in this account's Claude Project: the tests, the changes, how each came out and when to check them | "Save my plan to this Project." |
| scheduled-briefing | Setup | both | briefing | A weekly briefing, scheduled in the Claude app | "Set up my weekly briefing." |
| scheduled-morning-check | Setup | ecommerce | weekly-pacing-review | A morning check every weekday, scheduled in the Claude app | "Set up my morning check." |
| switch-project | Setup | both | orientation | Switch to another Attribution project | "That's not the account I want." |
