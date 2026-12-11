## 6. Traffic options and the cutoff event

Traffic options decide which visits are in line for credit at all, and the visits they decide about
are mostly direct ones. Direct visits dilute: one ad click followed by three direct returns gives
the ad a quarter of the credit under Linear. Some direct traffic is real intent; some is untracked
referral traffic (email, apps, PDFs arriving without a referrer). Tagging links is the first fix;
the traffic option is the second.

- **Include all Traffic** (default). Every visit is a touchpoint. Suits e-commerce, where a direct
  return is a real buying decision.
- **Exclude all Direct Traffic.** Direct visits never take credit. Suits daily-use products and
  businesses with a large repeat base, and is a useful temporary lens for anyone: the dashboard
  with direct returns removed.
- **Include all Direct Traffic until Cutoff Event.** Direct counts until the visitor's cutoff event,
  not after. The common SaaS / lead-gen / subscription choice (cutoff = sign-up, lead, trial start).
- **Exclude all Traffic after Cutoff Event.** Nothing after the cutoff takes credit, direct or not,
  including your own retargeting. Fits a trial or subscription where acquisition is complete at the
  cutoff.

**The cutoff event** is one of the project's conversion events, chosen per view, applied per
visitor from the moment that visitor fires it. It is **not** the conversion the dashboard measures:
a view can count purchases while cutting off at sign-ups, which is the usual arrangement.

Related project-level settings also reshape what appears: exclude filters (drop non-marketing
channels like transactional email from receiving credit), ignore-unsegmented-parameters,
company-based attribution (roll user data up to the account), and the revenue group. Any of these
changes the numbers; none is printed in a report header (section 12).

---
