/**
 * The plugin zip, for Claude chat's upload (Customize, then Plugins, then Upload plugin) and the chat cold-start run
 * (docs/acceptance/coldstart-chat.md). The committed plugin folder is the source, so the zip is that folder as HEAD
 * holds it: `git archive` of plugin/attribution-brain/, so an uncommitted or untracked file (a .DS_Store, a scratch edit) can
 * never ship. plugin.json sits at .claude-plugin/plugin.json at the zip's root. Output goes to dist/plugin/ (gitignored)
 * with a .sha256 beside it.
 *
 *   npm run plugin-zip                  # from HEAD; refuses a plugin folder with uncommitted changes
 *   npm run plugin-zip -- --allow-dirty # the same archive of HEAD, without the check
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PLUGIN_NAME, PLUGIN_REL, REPO_ROOT, packageVersion } from "./plugin-paths.js";

export const ZIP_DIR = path.join(REPO_ROOT, "dist", "plugin");

function git(args: string[]): string {
  return execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" }).trim();
}

/** Archive HEAD's plugin folder into dist/plugin/, returning the zip's path and checksum. */
export function zipPlugin(): { zip: string; sha: string } {
  const commit = git(["rev-parse", "--short", "HEAD"]);
  const name = `${PLUGIN_NAME}-${packageVersion()}-${commit}.zip`;
  const zip = path.join(ZIP_DIR, name);
  mkdirSync(ZIP_DIR, { recursive: true });
  if (existsSync(zip)) rmSync(zip);
  execFileSync("git", ["archive", "--format=zip", "-o", zip, `HEAD:${PLUGIN_REL}`], { cwd: REPO_ROOT });
  const sha = createHash("sha256").update(readFileSync(zip)).digest("hex");
  writeFileSync(`${zip}.sha256`, `${sha}  ${name}\n`);
  return { zip, sha };
}

function main() {
  const dirty = git(["status", "--porcelain", "--", PLUGIN_REL]);
  if (dirty && !process.argv.includes("--allow-dirty")) {
    console.error(`refusing to zip: ${PLUGIN_REL} has uncommitted changes (commit first; the zip is HEAD's folder)`);
    process.exit(1);
  }
  const { zip, sha } = zipPlugin();
  console.log(`wrote ${path.relative(REPO_ROOT, zip)} (sha256 ${sha})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
