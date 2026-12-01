<!-- Pinned reference (the 1.1.0 migration of the peak flag; ../../settings.md, The peak flag on a saved period; ../dashboard/scripts/render.py, is_peak). SYNTHETIC account Acme (project 1234), a chat inside the Acme Project with the Projects tool. Part 1: the settings doc as 1.1.0 saved it, its period lines without the flag. Part 2: 1.1.1 reads it on Oct 27, 2026: the period named "peak" is read as the peak, the objective read-back prints "(peak)", and the one-line offer of the flag rides with the next save; nothing is written on its own. Part 3: the ramping rule fires on it (goal growth, the customer's own Retargeting ramp, latest week held). Figures are synthetic. -->
## Part 1 - the settings doc as 1.1.0 saved it (acme/settings.md)

```
# Settings for Acme (project 1234)
project_id: 1234
format_version: 2

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- goal: growth (yours)
- paid return target: 2x (yours)

Your objective for Acme (project 1234):
- goal: growth (yours)
- all year: blended floor 2.5x; paid floor 2x; step cap 25% (generic)
- off-season, February to August: blended floor 2.5x; paid floor 2x (yours)
- peak, September to December: paid floor 2x; Search - Brand expected 4x to 6x; step cap 40% (yours)
```

## Part 2 - read by 1.1.1

**Brain (beat 2, the objective read-back):**

Your objective for Acme (project 1234):
- goal: growth (yours)
- all year: blended floor 2.5x (yours); paid floor 2x (yours); step cap 25% (generic)
- off-season, February to August: blended floor 2.5x; paid floor 2x (yours)
- peak, September to December (peak): paid floor 2x; Search - Brand expected 4x to 6x; step cap 40% (yours)
- new-customer allowance: none (generic)
- order-type allocations: none (generic)
- fences: never touch none (generic); lines judged on their own measure: the leads or awareness lines above

I'm treating your September to December period as the peak; say so if another one is.

`Audit: state: from this Project · settings doc format 2, saved before 1.1.1: no period flagged; "peak" (September to December) read as the peak by its name · nothing written; the flag rides with the next save`

## Part 3 - the ramping rule, on the period read as the peak

**Brain (section 5 of beat 2):**

The page's status rules, on your lines:
- Retargeting (Paid Social): ramping, latest week orders 31 to 34 (held, within 10%, generic); eligible for one more step inside the cap

Settings beside this plan: step cap 40% (yours); settling horizon 7 days (generic).

`Audit: status: the page's status rules, run by the renderer · period in force: peak (September to December), read as the peak by its name · ranked by: revenue change (growth)`
