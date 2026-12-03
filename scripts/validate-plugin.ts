// `claude plugin validate --strict` on the marketplace and the plugin folder, with one tolerated warning: a Claude
// Code release that does not yet know `privacyPolicyUrl` calls it an unknown field it ignores at load time. The
// Claude directory refuses a plugin without that field, so it stays, and only that warning is let through; any other
// warning or error still fails. The plugin-directory advice (`directory`) never changes the verdict, as in the CLI.
import { execFileSync } from "node:child_process";

type Issue = { path?: string; message?: string };
const TOLERATED = (w: Issue) => /privacyPolicyUrl/.test(`${w.path ?? ""} ${w.message ?? ""}`) && /Unknown field/i.test(w.message ?? "");

function issues(node: unknown, key: "errors" | "warnings", out: Issue[] = []): Issue[] {
  if (Array.isArray(node)) node.forEach((n) => issues(n, key, out));
  else if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      if (k === "directory" || k === "advice") continue;
      if (k === key && Array.isArray(v)) out.push(...(v as Issue[]));
      else issues(v, key, out);
    }
  }
  return out;
}

console.log(execFileSync("claude", ["--version"], { encoding: "utf8" }).trim());
let failed = false;
for (const target of [".", "plugin/attribution-brain"]) {
  let raw: string;
  try {
    raw = execFileSync("claude", ["plugin", "validate", "--strict", "--json", target], { encoding: "utf8" });
  } catch (e) {
    raw = String((e as { stdout?: string }).stdout ?? "");
  }
  const result = JSON.parse(raw) as { success: boolean };
  const errors = issues(result, "errors");
  const warnings = issues(result, "warnings");
  const blocking = [...errors, ...warnings.filter((w) => !TOLERATED(w))];
  const ok = result.success || (errors.length === 0 && blocking.length === 0);
  console.log(`${ok ? "passed" : "FAILED"}: ${target}${warnings.some(TOLERATED) ? " (tolerated: privacyPolicyUrl unknown to this Claude Code)" : ""}`);
  for (const i of blocking) console.log(`  ${i.path ?? ""}: ${i.message ?? ""}`);
  if (!ok) failed = true;
}
if (failed) {
  console.log("Run `claude plugin validate --strict <target>` for the full report.");
  process.exit(1);
}
