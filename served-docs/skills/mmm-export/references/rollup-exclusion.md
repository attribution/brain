   - **Rollup exclusion.** A server rollup row whose values duplicate its
     constituent channel rows would double-count spend in the model, so it
     never enters the file as a channel:
     - **Declared** in `manual_rollup_channels`: excluded by rule.
     - **Undeclared suspect** (a `Type: manual` top-level row, or a row whose
       Spend looks like other channels' combined): run a **duplication check
       with the code tool** - does the suspect's served Spend equal the sum of
       its constituents' served Spend, week by week? Show the inputs and the
       result, labeled the brain's calculation. A match makes it a proposed exclusion;
       it is **proposed inside the write gate** (step 9), never applied
       silently. Declare-only stays intact: the skill never auto-excludes an
       undeclared row, and on a no the row stays in, flagged.
     - Either way, the exclusion is **disclosed** in the output.
