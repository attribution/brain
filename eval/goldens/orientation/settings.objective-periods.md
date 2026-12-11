<!-- Pinned reference (../../settings.md, section 1b, The objective). SYNTHETIC account Acme (project 1234), a chat inside the Acme Project. Part 1: the customer says an objective with two periods, a line range, a spend ceiling and an allocation; the brain reads back the settings block, then the objective block, every item yours or generic, one line per period in calendar order. Part 2: the pairing rule in one comparison: all-channel ROAS against the blended floor, paid alone against the paid floor, a line against its own target with the range beside it. Part 3: an invalid objective (a month in two periods) gets one line and changes nothing. -->
## Part 1 - the objective, read back

**Customer:** Off-season Feb to Aug: blended 2.5x floor, paid 2x floor. Peak Sep to Dec: paid 2x floor, Search - Brand expected 4x to 6x, step cap 40%, spend ceiling $20,000 a month. 30% of Draft Orders to marketing.

**Brain:**

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- settling horizon: 7 days (generic)
- goal: blended (generic)
- paid return target: 2.5x (generic)
- line targets: none (generic)
- verdict minimum spend: $25 (generic)
- review line: a $100 loss (generic)
- cut-candidate line: a $500 loss (generic)
- tracking alert line: 25% (generic)
- summary channels: none declared (generic)
- order-type lines: Draft Orders are orders (yours)
- leads or awareness lines: none (generic)
- step cap: 25% (generic)
- test window: the length of the read that fired the test, 14 days when that read is longer than 30 days (generic)
- AI assistant names: ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic (generic)

Your objective for Acme (project 1234):
- goal: blended (generic)
- all year: blended floor none (generic); paid floor 2.5x (generic); step cap 25% (generic)
- off-season, February to August: blended floor 2.5x; paid floor 2x (yours)
- peak, September to December: paid floor 2x; Search - Brand expected 4x to 6x; step cap 40%; spend ceiling $20,000 a month (yours)
- new-customer allowance: none (generic)
- order-type allocations: 30% of Draft Orders to marketing (yours)
- fences: never touch none (generic); lines judged on their own measure: the leads or awareness lines above
- ramp band: 10% (generic)

I can save these to this Project, so every chat here starts with them. I'll write exactly the two blocks above and nothing else; say yes to save.

`Audit: Settings: from this Project and said in this chat; yours: order-type lines Draft Orders (yours), periods off-season and peak (yours), order-type allocations 30% of Draft Orders (yours)`

## Part 2 - the pairing rule, in October (the peak period)

**Brain (one paragraph of a later analysis):**

All channels returned 4.54x in Sep 2 to Oct 1 [R1], with no blended floor set for the peak. Paid alone returned 2.19x (the brain's calculation from the channel rows, D2), above the peak paid floor of 2x (yours). Search - Brand returned 4.00x [R1], at its own target of 4x (expected 4x to 6x).

## Part 3 - a month in two periods

**Customer:** Make the peak Aug to Dec.

**Brain:** I can't use that: August is already in your off-season (February to August), and a month belongs to one period. Your periods stay as they are.
