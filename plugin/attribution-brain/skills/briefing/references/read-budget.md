## The read budget

The 10 report calls count **planned** reads. Two kinds of read are outside
the budget and are named in the audit line as now, so the line never reads as
a breach: a **replacement** after a diagnosed mis-scope (the read that ran on
the wrong scope is named, then its replacement: "R1 to R5 re-run on the right
scope after the diagnosis"), and a **continuation** forced by the server's
size cut-off (the second part of a report the server split). The audit line
counts them apart: "10 planned reads; 5 replacements after a diagnosed
mis-scope; 1 continuation the server's size cut-off required", never "12
against a budget of 10".
