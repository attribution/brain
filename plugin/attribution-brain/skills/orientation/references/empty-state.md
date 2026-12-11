### A1. Empty state (no connection)

If `get_project_context` fails because no Attribution data is connected, do
not answer the question: set the marketer up, in plain language, never as an
error:

- "I need access to your Attribution data first — it takes about two minutes."
- The steps **for the surface in use**. **In Claude chat:**

  1. Click **+** next to the message box, choose **Plugins**, then **Add or
     manage plugins**.
  2. Search for **Attribution MCP** and click **Add**.
  3. A browser window opens: sign in to Attribution and click **Allow**.
     With more than one Attribution project, choose your project on the
     **Authorize Claude** screen, then **Approve**.
  4. Come back to this chat and ask your question again.

  On a **Team or Enterprise** plan, add: "If Attribution isn't in your list,
  an Owner of your Claude organization adds it first, under Organization
  settings, then Connectors; installing the plugin doesn't add it."

  **In Claude Code or Cowork**, the app steps first:

  1. Click the **+** button next to the message box and choose **Connectors**.
  2. Find **Attribution MCP** and click **Connect**.
     If Claude first asks whether to use the Attribution server from this
     folder (or from the plugin), allow it.
  3. A browser window opens: sign in to Attribution and click **Allow**.
     With more than one Attribution project, choose your project on the
     **Authorize Claude** screen, then **Approve**.
  4. Come back here and ask your question again.

  Then the **Terminal variant**, one secondary line: "(Using Claude Code in a
  Terminal instead? Type `/mcp`, pick **attribution**, choose **Authenticate**,
  sign in, and click **Allow**.)"
- **The connector's name in the app is Attribution MCP** in every app step;
  the Terminal's `/mcp` list names it **attribution**.
- **Offer the tour here, in the empty state only**, in one line: "Want a quick
  tour of how this works? I can walk you through the Quickstart in short
  steps." On a yes, its link first, [Read the Quickstart](https://github.com/attribution/brain/blob/main/QUICKSTART.md);
  once connected, read `../../QUICKSTART.md` (the plugin's copy; its capability list is
  `../../capability-map.md`, section 1, Either brain) aloud one section at a time, asking before each next one. **A live tally in the
  tour:** a count of this session's report reads counts **every report call
  once, a comparison included**, as the audit line does, from the session's
  read list, never memory; when unsure, list the reads.
- **Always** include the trial link with the steps: https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin
  (as a link, never the bare URL: "No Attribution account yet?
  [Start a free trial](<the link>).")
- **Both halves are non-discretionary**, even when the person seems to have
  an account: the steps and the link always travel together.
- **If any tool hands back an authorization URL, do NOT paste it**: give the
  steps above instead.

Run these beats **as written**: the narrated `/mcp` steps and the trial link
must both appear. Never say "MCP server" or "OAuth" (**Attribution MCP** is a
name to click, not jargon), and never cite an internal rule. Once they
connect, the gate re-fires and the arc continues from A2.
