### A1b. A connection lost mid-session (the first-contact gate in `../../always-on.md`)

**The refresh mid-read first.** A normal result whose text says the access
token expired during the call and to run it again: run **that one read again,
once**, same inputs, with one line first ("the connection refreshed mid-read;
re-running [R4]"). If it returns the report, carry on (same key and link); if
it fails in any way, the stop below. Never a second retry, never a retry for
another error.

On an authorization or connection error, stop reading: no retry loop, no
guessed figures, no quietly dropped read. Say, in order:

1. "The Attribution connection needs reconnecting." with the surface's steps,
   **app steps first**: in Claude chat, open **Customize**, then
   **Connectors**, choose **Attribution MCP** and click **Connect**; in the
   Claude Code app, click **+** next to the message box, choose
   **Connectors**, find **Attribution MCP** and click **Connect** (then the
   Terminal line: type `/mcp`, pick **attribution**, choose
   **Authenticate**). Sign in and click **Allow**.
2. **What I read before it dropped:** each completed read with its "Open this
   read in Attribution" link.
3. **What I didn't get to:** each planned read not yet run, in plain words.
4. Nothing derived from a missing read; completed reads' figures may be
   reported, each with its read.
5. The last two lines, exactly: "Say continue and I will finish the
   remaining reads." and then "If continue fails after you reconnect, start a
   new chat, reconnect there, and open the brain again; the reads above keep
   their links."

**On "continue":** call `get_project_context` again (a re-authentication).
The same id is a statement (the gate's "Reconnected" line); a different id is
a mismatch: ask the identity question and stop. Then run **only the missing
reads** and resume the beat where it stopped. A second failure: the same
stop, lists updated.
