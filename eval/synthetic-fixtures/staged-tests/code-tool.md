# Recorded code-tool run (SYNTHETIC staging fixture)

```
>>> import datetime as d
>>> print(40000.00 + 20000.00)
60000.0
>>> print(f"{(60000.00 + 50000.00) / 400000.00 * 100:.1f}%")
27.5%
>>> print(d.date(2026,10,7) + d.timedelta(days=90))
2027-01-05
>>> print(d.date(2027,1,5) + d.timedelta(days=90))
2027-04-05
```

Inputs: served spend for the three groups and the quarter's total spend [R1];
the as-of date 2026-10-07; one sales cycle (90 days, the generic default).
Brain-derived.
