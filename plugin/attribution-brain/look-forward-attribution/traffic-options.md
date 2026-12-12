## 6. Traffic options and the cutoff event

Traffic options decide which visits are in line for credit (mostly direct ones):

- **Include all Traffic** (default). Every visit is a touchpoint.
- **Exclude all Direct Traffic.** Direct visits never take credit.
- **Include all Direct Traffic until Cutoff Event.** Direct counts until the visitor's cutoff event, not after.
- **Exclude all Traffic after Cutoff Event.** Nothing after the cutoff takes credit, direct or not.

**The cutoff event** is one of the project's conversion events, chosen per view, applied per visitor from when they
fire it; it is **not** the conversion the dashboard measures.

Exclude filters, ignore-unsegmented-parameters, company-based attribution and the revenue group also change the
numbers; none is printed in a report header (section 12).
