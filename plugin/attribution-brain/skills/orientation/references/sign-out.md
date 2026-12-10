**Sign the folder's own connection out too** (Claude Code). Disconnecting in
Settings does not sign out the Attribution connection that comes with this
folder, so the recovery always includes it, in this order, the
app steps first (no browser log-out, the project
binds on the Authorize Claude screen): disconnect in Settings, then
**Connectors**; then type `/mcp`, pick
**attribution**, and choose **Clear authentication**; then start a new session
and connect again (the plugin's own server likewise, under the plugin's name
in `/mcp`). **App steps first, everywhere:** whenever the brain gives both, the
app's steps come first and the Terminal line last, as the Quickstart orders
them (the empty state, a reconnect, a sign-out).
<!-- VERIFY-IN-APP: the /mcp sign-out label in the app (Clear authentication or similar). -->
