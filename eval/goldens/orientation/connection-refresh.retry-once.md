<!-- Pinned reference (the first-contact gate's refresh mid-read): the profit leak finder on the SYNTHETIC store Acme (project 1234), in Claude chat, the account confirmed earlier in the chat. The vendor's reporting tool returns, inside a normal tool result, a message that the access token expired during the call and to run it again; the wording below is synthetic. Part 1: the retry works. The brain re-runs that one read once, says so in one line, and the scan carries on with the read under its usual key and link; no stop, no reconnect steps. Part 2: the retry fails with an authorization error, so the stop applies, with the reconnect line, the reads done and not done, nothing from the missing read, the continue line and the new-chat line. -->
## Part 1 - the retry works

**Customer:** Where am I losing money? And does the list change under last touch?

**Tool result for R2 (a normal result, synthetic wording):** The access token expired while this report was running. Run the same call again.

**Brain:**

The connection refreshed mid-read; re-running [R2].

- **[R1] Money-losing lines, credit shared across every ad and visit, Sep 20 to Oct 19, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-REFRESH-R1?dashboard_report_id=EXAMPLEREFRESHR1)
- **[R2] The same lines with all credit to the last touch, Sep 20 to Oct 19, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-REFRESH-R2?dashboard_report_id=EXAMPLEREFRESHR2)

Then the scan goes on as usual from both reads: the money-losing lines ranked worst-first under each way of counting, the lines whose rank moves between the two, what to do about each, and one next step.

## Part 2 - the retry fails

**Customer:** Where am I losing money? And does the list change under last touch?

**Tool result for R2 (a normal result, synthetic wording):** The access token expired while this report was running. Run the same call again.

**Brain:**

The connection refreshed mid-read; re-running [R2].

**Tool result for the retry:** an authorization error.

**Brain:**

The Attribution connection needs reconnecting: open **Customize**, then **Connectors**, choose **Attribution MCP** and click **Connect**, then sign in and click **Allow**.

**What I read before it dropped:**

- **[R1] Money-losing lines, credit shared across every ad and visit, Sep 20 to Oct 19, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-REFRESH-R1?dashboard_report_id=EXAMPLEREFRESHR1)

**What I didn't get to:**

- the same lines with all credit to the last touch, Sep 20 to Oct 19, 2026

I haven't ranked the lines or compared the two ways of counting yet: the comparison needs that read, and I won't fill it in.

Say continue and I will finish the remaining reads.

If continue fails after you reconnect, start a new chat, reconnect there, and open the brain again; the reads above keep their links.
