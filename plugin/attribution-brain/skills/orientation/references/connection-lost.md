### A1b. A connection lost mid-session (the first-contact gate in `../../always-on.md`)

**The refresh mid-read first (the engineering reply of
2026-10-20).** When a report call comes back as a normal result whose text
says the access token expired during the call and to run it again, that is
not a lost connection: run **that one read again, once**, with the same
inputs, and say so in one line before its result ("the connection refreshed
mid-read; re-running [R4]"). If the retry returns the report, carry on as if
nothing happened (the read keeps its key and its link). If the retry fails,
in any way, it is the stop below. Never a second retry, and never a retry
for any other error.

When a report call fails with an authorization or connection error (the
connection expired, was signed out, or stopped answering), stop reading.
Never retry in a loop, never guess the missing figures, never quietly drop a
planned read. Say, in this order:

1. One line: "The Attribution connection needs reconnecting." with the steps
   for the surface in use, **app steps first**: in Claude chat, open
   **Customize**, then **Connectors**, choose **Attribution MCP** and click
   **Connect**; in the Claude Code app, click **+** next to the message box,
   choose **Connectors**, find **Attribution MCP** and click **Connect** (then
   the Terminal line: type `/mcp`, pick **attribution**, choose
   **Authenticate**). Sign in and click **Allow**.
2. **What I read before it dropped:** each completed read by name, with its
   "Open this read in Attribution" link.
3. **What I didn't get to:** each planned read not yet run, in plain words.
4. Nothing derived from a missing read: no figure, no comparison, no verdict
   that needed it. Figures from the completed reads may be reported as they
   are, each with its read.
5. The last two lines, exactly: "Say continue and I will finish the
   remaining reads." and then "If continue fails after you reconnect, start a
   new chat, reconnect there, and open the brain again; the reads above keep
   their links."

**On "continue":** call `get_project_context` again (the reconnect is a
re-authentication, the first-contact gate in `../../always-on.md`). The same id confirmed earlier this
session is a statement ("Reconnected to **Acme (project 1234)**, the account
you confirmed earlier."), not a new question; a different id is a mismatch:
ask the identity question and stop. Then run **only the missing reads** (the
completed ones are not read again) and resume the beat where it stopped: the
section that was waiting on them, then the rest of the beat. If a read fails
again, the same stop, with the lists updated.
