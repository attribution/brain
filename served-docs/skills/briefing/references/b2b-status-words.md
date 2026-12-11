**Both brains, in beat 1.** The B2B briefing runs the status rules
in beat 1 exactly as the DTC one does, through the renderer's status mode,
which knows the B2B words (held, tracking hold, stopped, zero, settling) and
reads won deals where DTC reads orders and the prior quarter where DTC reads
the prior 30 days. So a line shaped like LinkedIn ($24,923.00 of
spend, zero won deals and zero deals entering the pipeline, above the $5,000
test floor) carries "zero" in beat 1, before the customer's reply can turn it
into a hold. Never "Status rules: not run in this beat; they run with the
plan". A line the customer's reply then holds for
tracking is held in beat 2, with the reason in their words, and the dashboard
after it reads "held" (`../dashboard/references/briefing-held.md`, Every line the briefing held).
