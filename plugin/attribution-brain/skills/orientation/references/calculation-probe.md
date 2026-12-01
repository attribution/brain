### A3b. Calculation runtime probe (the no-math rule in `../../always-on.md`)

**In the cloud container only.** On a local surface there is no
probe: the brain calls no interpreter and runs no script, the audit line
carries "calculator: none (local surface)", and every derived figure is "not
calculated" (the surface, above). In the cloud container, once per session,
after A2's yes (or the saved-account statement) and before the first
calculation, find the code tool with **one** Bash call that tries the
runtimes in order, python3 first, and prints the first that answers:

```
python3 -c 'print("python3")' 2>/dev/null || perl -e 'print "perl\n"' 2>/dev/null || node -e 'console.log("node")' 2>/dev/null || echo none
```

**The PDF tool.** In the same probe, when python3 answered, run
the renderer's PDF check, `python3 ../dashboard/scripts/render.py --pdf-probe`,
run at its composed absolute path
(it writes nothing, installs nothing and fetches nothing). It prints the first
PDF tool the container already has (a headless Chromium or Chrome on the
PATH, then the WeasyPrint library; never wkhtmltopdf) or `pdf: print from the browser (no fit tool in this session)`. Record
it for the session; the first read's audit line carries it ("pdf:
google-chrome" or "pdf: print from the browser (no fit tool in this session)"), and a page asked for as a PDF uses it
(`../dashboard/references/pdf.md`). With no python3 there is no renderer, so "pdf: print from the browser (no fit tool in this session)". A
scheduled run makes no pages and skips this check.

**A scheduled run** probes each runtime on its own, so its audit
line can say which ones the scheduled container carries, not just the first
that answered:

```
python3 -c pass 2>/dev/null && echo "python3 found" || echo "python3 not found"; perl -e 1 2>/dev/null && echo "perl found" || echo "perl not found"; node -e 0 2>/dev/null && echo "node found" || echo "node not found"
```

It uses the first found in the cloud order (python3, then perl, then node),
and its audit line names
what was found and why that one: "calculations: perl (scheduled run: python3
not found, perl found; perl, the first that answered)" or "calculations:
python3 (scheduled run: python3 found, perl found; python3, first in the
cloud order)". This is how the record learns whether the scheduled container
has python3 (the page renderer needs it; a read-only run does not).

Write every calculation this session in the runtime it printed, and name it in
the briefing's audit note ("calculations: perl"). Never narrate the probe on
the surface. A runtime that later fails mid-session is probed again, never
replaced by your own arithmetic.

**When it prints `none`:** the session has no code tool. Every derived figure
(a share, a sum, a date, a change, an against-target result) is written as
"not calculated: no calculation tool in this session", and the briefing's
assumptions carry one line: "This session has no calculation tool I can use,
so a few figures below say 'not calculated'." There is no install step: the
brain never asks the customer to install anything on their computer. Served figures, links and the plan still ship. Never fill a gap from
your own head (the no-math rule in `../../always-on.md`).
