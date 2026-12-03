// `claude plugin validate --strict` on the marketplace and the plugin folder, with one tolerated warning: a Claude
// Code release that does not yet know `privacyPolicyUrl` calls it an unknown field it ignores at load time. The
// Claude directory refuses a plugin without that field, so it stays, and only that warning is let through. A target
// that fails without --strict has an error and fails; one that fails only with --strict passes only when every
// warning it lists is that one. Reads the text report, which every CLI release prints (older ones have no --json).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const TOLERATED = /(^|→ |\s)privacyPolicyUrl: Unknown field 'privacyPolicyUrl'/;

/** The items under the report's "Found N warning(s)" or "error(s)" headings; the plugin-directory warnings and the
 * advice never change the verdict, so their items are left out. Items start with ❯ or > (it differs by release). */
export function strictItems(report: string): string[] {
  const items: string[] = [];
  let counted = false;
  for (const raw of report.split("\n")) {
    const l = raw.trim();
    if (/^\S*\s*Found \d+ /.test(l)) counted = !/directory/i.test(l);
    else if (/^\S*\s*(Advice|These plugin directory checks|The directory also)/i.test(l)) counted = false;
    else if (counted && /^[❯>]\s/.test(l)) items.push(l);
  }
  return items;
}

export function onlyTolerated(report: string): boolean {
  const items = strictItems(report);
  return items.length > 0 && items.every((l) => TOLERATED.test(l));
}

function validate(target: string, strict: boolean, cwd?: string): { ok: boolean; out: string; error?: Error } {
  const r = spawnSync("claude", ["plugin", "validate", ...(strict ? ["--strict"] : []), target], { encoding: "utf8", cwd });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`, error: r.error };
}

/** One target's verdict, the tolerance included: the one validation every caller (this script, the release gate, the
 * Part C report) runs. `error` is set when the CLI could not be started. */
export function validateTarget(target: string, cwd?: string): { ok: boolean; tolerated: boolean; out: string; error?: Error } {
  const strict = validate(target, true, cwd);
  if (strict.ok || strict.error) return { ok: strict.ok, tolerated: false, out: strict.out, error: strict.error };
  const tolerated = validate(target, false, cwd).ok && onlyTolerated(strict.out);
  return { ok: tolerated, tolerated, out: strict.out };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(spawnSync("claude", ["--version"], { encoding: "utf8" }).stdout.trim());
  let failed = false;
  for (const target of [".", "plugin/attribution-brain"]) {
    const v = validateTarget(target);
    if (v.ok) console.log(`passed: ${target}${v.tolerated ? " (tolerated: privacyPolicyUrl unknown to this Claude Code)" : ""}`);
    else { console.log(`FAILED: ${target}\n${v.out}`); failed = true; }
  }
  if (failed) process.exit(1);
}
