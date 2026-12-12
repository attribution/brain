### A3b. Calculation runtime probe (the no-math rule in `../../always-on.md`)

**In the cloud container only** (a local surface has no probe: "calculator:
none (local surface)", every derived figure "not calculated"). Once per
session, after A2's yes (or the saved-account statement) and before the first
calculation, **one** Bash call prints the first runtime that answers:

```
python3 -c 'print("python3")' 2>/dev/null || perl -e 'print "perl\n"' 2>/dev/null || node -e 'console.log("node")' 2>/dev/null || echo none
```

**A scheduled run** probes each runtime on its own:

```
python3 -c pass 2>/dev/null && echo "python3 found" || echo "python3 not found"; perl -e 1 2>/dev/null && echo "perl found" || echo "perl not found"; node -e 0 2>/dev/null && echo "node found" || echo "node not found"
```

It uses the first found (python3, perl, node), and its audit line says what
was found and why: "calculations: perl (scheduled run: python3 not found, perl
found; perl, the first that answered)" or "calculations: python3 (scheduled
run: python3 found, perl found; python3, first in the cloud order)".

Write every calculation in that runtime and name it in the audit note
("calculations: perl"); never narrate the probe. A runtime failing later is
probed again, never replaced by your own arithmetic.

**When it prints `none`:** every derived figure is "not calculated: no
calculation tool in this session", and the assumptions carry: "This session
has no calculation tool I can use, so a few figures below say 'not
calculated'." Never ask the customer to install anything. Served figures,
links and the plan still ship.
