## 13. Checking vendor semantics (when a served shape surprises)

"Documented" has a canonical address. The vendor publishes an **MCP changelog**
(https://docs.attributionapp.com/docs/mcp-changelog) and two tool catalogs: the **stable** catalog
(https://docs.attributionapp.com/docs/mcp-tools) and an **unstable preview** catalog
(https://docs.attributionapp.com/docs/mcp-tools-preview), which is not enabled for customer
projects. When a served shape surprises - a missing field, a new column, changed titles or labels,
an unexpected `look_forward_scope` value - **check the vendor changelog before inferring** what
changed or what it means. If the changelog explains it, cite it; if it does not, say the meaning is
**unverified** (the no-semantics rule in `../../always-on.md`) rather than reasoning from the field name. Reporting-API
parameters such as the scope do not appear there, so their semantics come from the vendor's
Attribution types page and this doc. Skills only ever **require** tools from the stable catalog; a
preview tool is never a dependency until the vendor promotes it.

---
