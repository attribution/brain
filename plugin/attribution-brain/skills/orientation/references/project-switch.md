Proceed only on confirmation (a yes, or the saved account). **The project
switch.** The project binds on Attribution's **Authorize Claude** screen
(**Project** list, **Approve**), not the browser session: never ask the
customer to log out of Attribution. On a no to the identity question, three
steps:

1. In Claude, open **Customize**, then **Connectors**, choose **Attribution
   MCP**, and click **Disconnect**.
2. Click **Connect**, sign in to Attribution if asked, and on the
   **Authorize Claude** screen pick the project from the **Project** list,
   then **Approve**.
3. Come back and send any message; I'll confirm the new project by name and
   id before reading anything.

In the Claude Code app the steps start from **+** next to the message box,
then **Connectors**; in a Terminal, `/mcp` and re-authenticate. The
re-authentication re-fires this arc: nothing is read before the new yes.
