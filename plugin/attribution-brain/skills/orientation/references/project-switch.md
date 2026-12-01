Proceed only on confirmation (a yes, or the saved account). **The project
switch.** The project binds on Attribution's **Authorize Claude**
screen, which has a **Project** list ("Select a project") and an **Approve**
button; nothing in the Attribution browser session matters, so the brain
never asks the customer to log out of Attribution in the browser. On a no
("That's not the account I want", or any no to the identity question), the
reply is three steps, in plain language:

1. In Claude, open **Customize**, then **Connectors**, choose **Attribution
   MCP**, and click **Disconnect**.
2. Click **Connect**, sign in to Attribution if asked, and on the
   **Authorize Claude** screen pick the project from the **Project** list,
   then **Approve**.
3. Come back and send any message; I'll confirm the new project by name and
   id before reading anything.

In the Claude Code app the same steps start from the **+** button next to the
message box, then **Connectors**; in a Terminal, run `/mcp` and
re-authenticate, choosing the project on the same screen. The
re-authentication re-fires this arc, so identity is re-confirmed: the next
reply names the new project and its id and asks again, and nothing is read
before the yes (golden `project-switch.md`).
<!-- VERIFY-IN-APP: the Customize, Connectors, Disconnect path and labels in the app. --> (The project name and id shown here are the customer's own data,
not a redaction concern.)
